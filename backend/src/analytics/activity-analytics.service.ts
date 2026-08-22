import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type Period = '7d' | '30d' | '90d' | 'all';

function periodToDays(p: Period): number {
  return p === '7d' ? 7 : p === '30d' ? 30 : p === '90d' ? 90 : 365;
}

function periodRange(p: Period): {
  start: Date;
  end: Date;
  previousStart: Date;
} {
  const days = periodToDays(p);
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);
  const previousStart = new Date(start);
  previousStart.setDate(previousStart.getDate() - days);
  return { start, end, previousStart };
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export interface ActivityOverview {
  period: Period;
  kpis: {
    dau: number;
    wau: number;
    mau: number;
    /** DAU/MAU ratio, 0–1. */
    stickiness: number;
    pageViews: { current: number; previous: number };
    uniqueUsers: { current: number; previous: number };
    interactions: { current: number; previous: number };
    sessions: { current: number; previous: number };
    avgSessionDurationMs: number;
    avgPagesPerSession: number;
  };
  series: {
    pageViewsByDay: Array<{ day: string; views: number; users: number }>;
  };
  topPages: Array<{ path: string; views: number; uniqueUsers: number }>;
  topPagesByTime: Array<{
    path: string;
    totalMs: number;
    avgMs: number;
    views: number;
  }>;
  topInteractions: Array<{ name: string; count: number; uniqueUsers: number }>;
}

/**
 * Read-only aggregations over ActivityEvent for the admin "User Analytics"
 * dashboard. Time-on-page semantics: the client emits page_leave deltas of
 * *visible* time (possibly several per view), so all duration math is
 * SUM(durationMs) with page_view counts as the denominator.
 */
@Injectable()
export class ActivityAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async overview(period: Period = '30d'): Promise<ActivityOverview> {
    const { start, previousStart } = periodRange(period);

    const [
      engagementRows,
      countRows,
      sessionRows,
      previousSessionRows,
      seriesRows,
      topPageRows,
      timePerPathRows,
      interactionRows,
    ] = await Promise.all([
      // DAU / WAU / MAU on fixed 1/7/30-day windows, independent of period.
      this.prisma.$queryRaw<
        Array<{ dau: bigint; wau: bigint; mau: bigint }>
      >`
        SELECT
          COUNT(DISTINCT "userId") FILTER (WHERE "createdAt" >= NOW() - INTERVAL '1 day')  AS dau,
          COUNT(DISTINCT "userId") FILTER (WHERE "createdAt" >= NOW() - INTERVAL '7 days') AS wau,
          COUNT(DISTINCT "userId") AS mau
        FROM "ActivityEvent"
        WHERE "createdAt" >= NOW() - INTERVAL '30 days'
      `,
      // Current vs previous window in one scan.
      this.prisma.$queryRaw<
        Array<{
          views_cur: bigint;
          views_prev: bigint;
          users_cur: bigint;
          users_prev: bigint;
          interactions_cur: bigint;
          interactions_prev: bigint;
        }>
      >`
        SELECT
          COUNT(*) FILTER (WHERE "eventType" = 'page_view' AND "createdAt" >= ${start})   AS views_cur,
          COUNT(*) FILTER (WHERE "eventType" = 'page_view' AND "createdAt" < ${start})    AS views_prev,
          COUNT(DISTINCT "userId") FILTER (WHERE "createdAt" >= ${start})                 AS users_cur,
          COUNT(DISTINCT "userId") FILTER (WHERE "createdAt" < ${start})                  AS users_prev,
          COUNT(*) FILTER (WHERE "eventType" = 'interaction' AND "createdAt" >= ${start}) AS interactions_cur,
          COUNT(*) FILTER (WHERE "eventType" = 'interaction' AND "createdAt" < ${start})  AS interactions_prev
        FROM "ActivityEvent"
        WHERE "createdAt" >= ${previousStart}
      `,
      // Session stats: duration = max-min per client session; pages per session.
      this.prisma.$queryRaw<
        Array<{ sessions: bigint; avg_duration_ms: number; avg_pages: number }>
      >`
        SELECT
          COUNT(*)::bigint AS sessions,
          COALESCE(AVG(dur_ms), 0)::float8 AS avg_duration_ms,
          COALESCE(AVG(pv), 0)::float8 AS avg_pages
        FROM (
          SELECT "sessionId",
                 EXTRACT(EPOCH FROM MAX("createdAt") - MIN("createdAt")) * 1000 AS dur_ms,
                 COUNT(*) FILTER (WHERE "eventType" = 'page_view') AS pv
          FROM "ActivityEvent"
          WHERE "createdAt" >= ${start}
          GROUP BY "sessionId"
        ) s
      `,
      this.prisma.$queryRaw<Array<{ sessions: bigint }>>`
        SELECT COUNT(DISTINCT "sessionId")::bigint AS sessions
        FROM "ActivityEvent"
        WHERE "createdAt" >= ${previousStart} AND "createdAt" < ${start}
      `,
      // Daily page views + unique users.
      this.prisma.$queryRaw<
        Array<{ day: Date; views: bigint; users: bigint }>
      >`
        SELECT date_trunc('day', "createdAt") AS day,
               COUNT(*)::bigint AS views,
               COUNT(DISTINCT "userId")::bigint AS users
        FROM "ActivityEvent"
        WHERE "eventType" = 'page_view' AND "createdAt" >= ${start}
        GROUP BY 1
        ORDER BY 1
      `,
      // Most viewed pages.
      this.prisma.$queryRaw<
        Array<{ path: string; views: bigint; unique_users: bigint }>
      >`
        SELECT path,
               COUNT(*)::bigint AS views,
               COUNT(DISTINCT "userId")::bigint AS unique_users
        FROM "ActivityEvent"
        WHERE "eventType" = 'page_view' AND "createdAt" >= ${start}
        GROUP BY path
        ORDER BY views DESC
        LIMIT 15
      `,
      // Pages ranked by total visible time, with view counts for honest averages.
      this.prisma.$queryRaw<
        Array<{ path: string; total_ms: bigint; views: bigint }>
      >`
        SELECT l.path, l.total_ms, COALESCE(v.views, 0)::bigint AS views
        FROM (
          SELECT path, SUM("durationMs")::bigint AS total_ms
          FROM "ActivityEvent"
          WHERE "eventType" = 'page_leave' AND "durationMs" IS NOT NULL
            AND "createdAt" >= ${start}
          GROUP BY path
        ) l
        LEFT JOIN (
          SELECT path, COUNT(*)::bigint AS views
          FROM "ActivityEvent"
          WHERE "eventType" = 'page_view' AND "createdAt" >= ${start}
          GROUP BY path
        ) v ON v.path = l.path
        ORDER BY l.total_ms DESC
        LIMIT 15
      `,
      // Top interactions by count + reach.
      this.prisma.$queryRaw<
        Array<{ name: string; count: bigint; unique_users: bigint }>
      >`
        SELECT name,
               COUNT(*)::bigint AS count,
               COUNT(DISTINCT "userId")::bigint AS unique_users
        FROM "ActivityEvent"
        WHERE "eventType" = 'interaction' AND name IS NOT NULL
          AND "createdAt" >= ${start}
        GROUP BY name
        ORDER BY count DESC
        LIMIT 15
      `,
    ]);

    const engagement = engagementRows[0];
    const counts = countRows[0];
    const sessions = sessionRows[0];
    const dau = Number(engagement?.dau ?? 0);
    const mau = Number(engagement?.mau ?? 0);

    return {
      period,
      kpis: {
        dau,
        wau: Number(engagement?.wau ?? 0),
        mau,
        stickiness: mau > 0 ? dau / mau : 0,
        pageViews: {
          current: Number(counts?.views_cur ?? 0),
          previous: Number(counts?.views_prev ?? 0),
        },
        uniqueUsers: {
          current: Number(counts?.users_cur ?? 0),
          previous: Number(counts?.users_prev ?? 0),
        },
        interactions: {
          current: Number(counts?.interactions_cur ?? 0),
          previous: Number(counts?.interactions_prev ?? 0),
        },
        sessions: {
          current: Number(sessions?.sessions ?? 0),
          previous: Number(previousSessionRows[0]?.sessions ?? 0),
        },
        avgSessionDurationMs: Math.round(Number(sessions?.avg_duration_ms ?? 0)),
        avgPagesPerSession:
          Math.round(Number(sessions?.avg_pages ?? 0) * 10) / 10,
      },
      series: {
        pageViewsByDay: this.fillMissingDays(
          seriesRows.map((r) => ({
            day: dayKey(r.day),
            views: Number(r.views),
            users: Number(r.users),
          })),
          start,
        ),
      },
      topPages: topPageRows.map((r) => ({
        path: r.path,
        views: Number(r.views),
        uniqueUsers: Number(r.unique_users),
      })),
      topPagesByTime: timePerPathRows.map((r) => {
        const totalMs = Number(r.total_ms);
        const views = Number(r.views);
        return {
          path: r.path,
          totalMs,
          views,
          avgMs: Math.round(totalMs / Math.max(views, 1)),
        };
      }),
      topInteractions: interactionRows.map((r) => ({
        name: r.name,
        count: Number(r.count),
        uniqueUsers: Number(r.unique_users),
      })),
    };
  }

  /** Cursor-paginated recent-events feed with the acting user attached. */
  async feed(params: { limit?: number; cursor?: string }) {
    const limit = Math.min(Math.max(params.limit ?? 20, 1), 100);
    const rows = await this.prisma.activityEvent.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      ...(params.cursor && { cursor: { id: params.cursor }, skip: 1 }),
      select: {
        id: true,
        eventType: true,
        path: true,
        name: true,
        durationMs: true,
        createdAt: true,
        user: { select: { id: true, email: true, name: true } },
      },
    });

    const hasMore = rows.length > limit;
    const items = hasMore ? rows.slice(0, limit) : rows;
    return {
      items,
      nextCursor: hasMore ? items[items.length - 1].id : null,
    };
  }

  /** Zero-fill days without traffic so charts don't skip gaps. */
  private fillMissingDays(
    rows: Array<{ day: string; views: number; users: number }>,
    start: Date,
  ): Array<{ day: string; views: number; users: number }> {
    const byDay = new Map(rows.map((r) => [r.day, r]));
    const out: Array<{ day: string; views: number; users: number }> = [];
    const cursor = new Date(start);
    const totalDays =
      Math.ceil((Date.now() - start.getTime()) / 86_400_000) + 1;
    for (let i = 0; i < totalDays; i++) {
      const key = dayKey(cursor);
      out.push(byDay.get(key) ?? { day: key, views: 0, users: 0 });
      cursor.setDate(cursor.getDate() + 1);
    }
    return out;
  }
}
