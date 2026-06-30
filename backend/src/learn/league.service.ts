import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LeagueTier, Prisma } from '@prisma/client';

const TIERS: LeagueTier[] = [
  'BRONZE',
  'SILVER',
  'GOLD',
  'PLATINUM',
  'DIAMOND',
];
const COHORT_CAP = 30;
const PROMOTE_TOP = 7;
const DEMOTE_BOTTOM = 5;

/** Monday 00:00 UTC of the week containing `now`. */
function weekStartUTC(now = new Date()): Date {
  const d = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const daysSinceMonday = (d.getUTCDay() + 6) % 7; // Sun→6, Mon→0…
  d.setUTCDate(d.getUTCDate() - daysSinceMonday);
  return d;
}

/**
 * Weekly skill-banded leagues. Membership is formed LAZILY — a user joins a
 * cohort the first time they earn XP in a week (no heavy Monday batch job).
 * The Monday cron only FINALIZES the prior week (ranks → promote/demote), which
 * determines each user's tier for the new week.
 */
@Injectable()
export class LeagueService {
  private readonly logger = new Logger(LeagueService.name);

  constructor(private readonly prisma: PrismaService) {}

  private promote(tier: LeagueTier): LeagueTier {
    return TIERS[Math.min(TIERS.indexOf(tier) + 1, TIERS.length - 1)];
  }
  private demote(tier: LeagueTier): LeagueTier {
    return TIERS[Math.max(TIERS.indexOf(tier) - 1, 0)];
  }

  /** The tier a user carries into the new week, from their last finalized result. */
  private async carriedTier(userId: string): Promise<LeagueTier> {
    const last = await this.prisma.leagueMembership.findFirst({
      where: { userId, league: { status: 'FINALIZED' } },
      orderBy: { league: { weekStart: 'desc' } },
      include: { league: true },
    });
    if (!last) return 'BRONZE';
    if (last.result === 'PROMOTED') return this.promote(last.league.tier);
    if (last.result === 'DEMOTED') return this.demote(last.league.tier);
    return last.league.tier;
  }

  /** Find-or-create the user's membership for the current week. */
  async ensureMembership(userId: string) {
    const weekStart = weekStartUTC();
    const existing = await this.prisma.leagueMembership.findFirst({
      where: { userId, league: { weekStart } },
      include: { league: true },
    });
    if (existing) return existing;

    const tier = await this.carriedTier(userId);
    const cohorts = await this.prisma.league.findMany({
      where: { tier, weekStart, status: 'ACTIVE' },
      include: { _count: { select: { members: true } } },
      orderBy: { cohortIndex: 'asc' },
    });
    let league: { id: string } | null | undefined = cohorts.find(
      (c) => c._count.members < COHORT_CAP,
    );
    if (!league) {
      const nextIndex = cohorts.length
        ? Math.max(...cohorts.map((c) => c.cohortIndex)) + 1
        : 0;
      try {
        league = await this.prisma.league.create({
          data: { tier, weekStart, cohortIndex: nextIndex },
        });
      } catch {
        // Concurrent create of the same cohort — fetch it.
        league = await this.prisma.league.findFirst({
          where: { tier, weekStart, cohortIndex: nextIndex },
        });
      }
    }
    if (!league) return null;

    try {
      return await this.prisma.leagueMembership.create({
        data: { leagueId: league.id, userId },
        include: { league: true },
      });
    } catch {
      // Race: membership created concurrently — return the existing one.
      return this.prisma.leagueMembership.findFirst({
        where: { userId, league: { weekStart } },
        include: { league: true },
      });
    }
  }

  /** Add weekly XP for a user (lazily joining a cohort). Respects opt-out. */
  async incrementWeeklyXp(userId: string, xp: number): Promise<void> {
    if (xp <= 0) return;
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { leaguesEnabled: true },
    });
    if (!user?.leaguesEnabled) return;
    const membership = await this.ensureMembership(userId);
    if (!membership) return;
    await this.prisma.leagueMembership.update({
      where: { id: membership.id },
      data: { weeklyXp: { increment: xp } },
    });
  }

  /** The user's current cohort standings + promotion/demotion cutlines. */
  async getMyLeague(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { leaguesEnabled: true },
    });
    if (!user?.leaguesEnabled) return { enabled: false };

    const membership = await this.ensureMembership(userId);
    if (!membership) return { enabled: true, league: null };

    const members = await this.prisma.leagueMembership.findMany({
      where: { leagueId: membership.leagueId },
      orderBy: [{ weeklyXp: 'desc' }, { joinedAt: 'asc' }],
      include: { user: { select: { id: true, name: true } } },
    });

    const ranked = members.map((m, i) => ({
      rank: i + 1,
      userId: m.userId,
      name: m.user?.name || 'Learner',
      weeklyXp: m.weeklyXp,
      isMe: m.userId === userId,
    }));

    return {
      enabled: true,
      league: {
        tier: membership.league.tier,
        weekStart: membership.league.weekStart,
        size: ranked.length,
        promoteCutoff: PROMOTE_TOP,
        demoteCutoff: Math.max(0, ranked.length - DEMOTE_BOTTOM),
        myRank: ranked.find((r) => r.isMe)?.rank ?? null,
        members: ranked,
      },
    };
  }

  async setLeaguesEnabled(userId: string, enabled: boolean): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { leaguesEnabled: enabled },
    });
  }

  /** Monday cron: rank + promote/demote every ACTIVE league from a prior week. */
  async finalizeWeeklyLeagues(): Promise<number> {
    const thisWeek = weekStartUTC();
    const stale = await this.prisma.league.findMany({
      where: { status: 'ACTIVE', weekStart: { lt: thisWeek } },
      include: {
        members: { orderBy: [{ weeklyXp: 'desc' }, { joinedAt: 'asc' }] },
      },
    });

    let finalized = 0;
    for (const league of stale) {
      const n = league.members.length;
      const ops: Prisma.PrismaPromise<unknown>[] = league.members.map(
        (m, i) => {
          const rank = i + 1;
          const result =
            rank <= PROMOTE_TOP
              ? 'PROMOTED'
              : rank > n - DEMOTE_BOTTOM
                ? 'DEMOTED'
                : 'HELD';
          return this.prisma.leagueMembership.update({
            where: { id: m.id },
            data: { rank, result },
          });
        },
      );
      ops.push(
        this.prisma.league.update({
          where: { id: league.id },
          data: { status: 'FINALIZED' },
        }),
      );
      await this.prisma.$transaction(ops);
      finalized += 1;
    }
    if (finalized > 0) this.logger.log(`Finalized ${finalized} league(s).`);
    return finalized;
  }
}
