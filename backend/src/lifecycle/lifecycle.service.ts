import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { toZonedTime } from 'date-fns-tz';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { FeatureFlagService } from '../feature-flag/feature-flag.service';
import {
  cohortWhere,
  daysBetween,
  DORMANT_COHORTS,
  DormantCohort,
  LIFECYCLE_FLAG,
  LIFECYCLE_WINDOWS,
} from './dormant-cohorts';

const candidateSelect = {
  id: true,
  email: true,
  name: true,
  timezone: true,
  createdAt: true,
  lastLoginAt: true,
  signupSource: true,
  learningRemindersEnabled: true,
  emailUnsubscribeToken: true,
  activationCheckinSentAt: true,
  winbackCheckinSentAt: true,
  subscription: { select: { planSlug: true, status: true } },
  _count: { select: { sessions: true } },
  sessions: {
    select: { createdAt: true },
    orderBy: { createdAt: 'desc' },
    take: 1,
  },
  repAttempts: {
    select: { createdAt: true },
    orderBy: { createdAt: 'desc' },
    take: 1,
  },
} satisfies Prisma.UserSelect;

type Candidate = Prisma.UserGetPayload<{ select: typeof candidateSelect }>;

export interface DormantRow {
  id: string;
  email: string;
  name: string;
  signedUpAt: Date;
  lastLoginAt: Date | null;
  lastActivityAt: Date | null;
  daysSinceActivity: number;
  sessions: number;
  plan: string;
  signupSource: string | null;
  remindersEnabled: boolean;
  checkinSentAt: Date | null;
}

export interface CheckinRunSummary {
  candidates: number;
  sent: number;
  notLocalHour: number;
  alreadyClaimed: number;
  failed: number;
}

function lastActivityAt(u: Candidate): Date | null {
  const dates = [
    u.lastLoginAt,
    u.sessions[0]?.createdAt,
    u.repAttempts[0]?.createdAt,
  ].filter((d): d is Date => d instanceof Date);
  if (dates.length === 0) return null;
  return new Date(Math.max(...dates.map((d) => d.getTime())));
}

function csvCell(v: unknown): string {
  if (v === null || v === undefined) return '';
  const s = v instanceof Date ? v.toISOString() : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * Founder check-in emails for dormant users ("you signed up but never started"
 * / "you used it, then went quiet"). One email per user per cohort, ever:
 * the User stamp is claimed with an atomic updateMany BEFORE the send, so two
 * instances or two ticks can never double-send, and a failed send is logged
 * rather than retried (a duplicate founder email costs more than a missed one).
 */
@Injectable()
export class LifecycleService {
  private readonly logger = new Logger(LifecycleService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly flags: FeatureFlagService,
  ) {}

  isEnabled(): boolean {
    return this.flags.isExplicitlyEnabled(LIFECYCLE_FLAG);
  }

  async stats(now: Date = new Date()) {
    const count = (where: Prisma.UserWhereInput) =>
      this.prisma.user.count({ where });
    const [
      neverInCohort,
      neverEligible,
      neverSent,
      quietInCohort,
      quietEligible,
      quietSent,
    ] = await Promise.all([
      count(cohortWhere('never-activated', now, { forSending: false })),
      count(cohortWhere('never-activated', now, { forSending: true })),
      count({ activationCheckinSentAt: { not: null } }),
      count(cohortWhere('went-quiet', now, { forSending: false })),
      count(cohortWhere('went-quiet', now, { forSending: true })),
      count({ winbackCheckinSentAt: { not: null } }),
    ]);
    return {
      enabled: this.isEnabled(),
      flag: LIFECYCLE_FLAG,
      windows: LIFECYCLE_WINDOWS,
      cohorts: {
        'never-activated': {
          inCohort: neverInCohort,
          eligibleToSend: neverEligible,
          sentTotal: neverSent,
        },
        'went-quiet': {
          inCohort: quietInCohort,
          eligibleToSend: quietEligible,
          sentTotal: quietSent,
        },
      },
    };
  }

  /** Everyone currently in the cohort (sent or not), newest signup first. */
  async listCohort(
    cohort: DormantCohort,
    now: Date = new Date(),
    limit = 5000,
  ): Promise<DormantRow[]> {
    const users = await this.prisma.user.findMany({
      where: cohortWhere(cohort, now, { forSending: false }),
      select: candidateSelect,
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    return users.map((u) => {
      const last = lastActivityAt(u);
      return {
        id: u.id,
        email: u.email,
        name: u.name,
        signedUpAt: u.createdAt,
        lastLoginAt: u.lastLoginAt,
        lastActivityAt: last,
        daysSinceActivity: daysBetween(last ?? u.createdAt, now),
        sessions: u._count.sessions,
        plan: u.subscription?.planSlug ?? 'free',
        signupSource: u.signupSource,
        remindersEnabled: u.learningRemindersEnabled,
        checkinSentAt:
          cohort === 'never-activated'
            ? u.activationCheckinSentAt
            : u.winbackCheckinSentAt,
      };
    });
  }

  async exportCsv(cohort: DormantCohort, now: Date = new Date()) {
    const rows = await this.listCohort(cohort, now);
    const header = [
      'email',
      'name',
      'signedUpAt',
      'lastLoginAt',
      'lastActivityAt',
      'daysSinceActivity',
      'sessions',
      'plan',
      'signupSource',
      'remindersEnabled',
      'checkinSentAt',
    ];
    const lines = rows.map((r) =>
      [
        r.email,
        r.name,
        r.signedUpAt,
        r.lastLoginAt,
        r.lastActivityAt,
        r.daysSinceActivity,
        r.sessions,
        r.plan,
        r.signupSource,
        r.remindersEnabled,
        r.checkinSentAt,
      ]
        .map(csvCell)
        .join(','),
    );
    return [header.join(','), ...lines].join('\n') + '\n';
  }

  /**
   * One cron tick. For each cohort: fetch eligible users, keep those whose
   * local clock reads LIFECYCLE_WINDOWS.sendLocalHour, claim the stamp, send.
   */
  async runCheckins(
    now: Date = new Date(),
  ): Promise<Record<DormantCohort, CheckinRunSummary>> {
    const out = {} as Record<DormantCohort, CheckinRunSummary>;
    for (const cohort of DORMANT_COHORTS) {
      const summary: CheckinRunSummary = {
        candidates: 0,
        sent: 0,
        notLocalHour: 0,
        alreadyClaimed: 0,
        failed: 0,
      };
      const candidates = await this.prisma.user.findMany({
        where: cohortWhere(cohort, now, { forSending: true }),
        select: candidateSelect,
        orderBy: { createdAt: 'asc' },
        take: LIFECYCLE_WINDOWS.batchLimit,
      });
      summary.candidates = candidates.length;

      for (const u of candidates) {
        if (this.localHour(now, u.timezone) !== LIFECYCLE_WINDOWS.sendLocalHour) {
          summary.notLocalHour++;
          continue;
        }
        const claimed = await this.claim(cohort, u.id, now);
        if (!claimed) {
          summary.alreadyClaimed++;
          continue;
        }
        try {
          await this.sendFor(cohort, u, now);
          summary.sent++;
        } catch (err) {
          summary.failed++;
          this.logger.warn(
            `Founder check-in (${cohort}) failed for user=${u.id}: ${String(err)}`,
          );
        }
      }
      out[cohort] = summary;
      if (summary.candidates > 0) {
        this.logger.log(
          `Founder check-ins [${cohort}]: sent=${summary.sent} candidates=${summary.candidates} ` +
            `notLocalHour=${summary.notLocalHour} alreadyClaimed=${summary.alreadyClaimed} failed=${summary.failed}`,
        );
      }
    }
    return out;
  }

  /** Send the cohort's email to an admin's own inbox (does not stamp anything). */
  async sendPreviewTo(adminUserId: string, cohort: DormantCohort) {
    const admin = await this.prisma.user.findUnique({
      where: { id: adminUserId },
      select: { email: true, name: true, emailUnsubscribeToken: true },
    });
    if (!admin) throw new NotFoundException('User not found');
    if (cohort === 'never-activated') {
      await this.mail.sendActivationCheckinEmail({
        to: admin.email,
        name: admin.name,
        unsubscribeToken: admin.emailUnsubscribeToken,
        daysSinceSignup: LIFECYCLE_WINDOWS.activation.minDays,
      });
    } else {
      await this.mail.sendWinbackCheckinEmail({
        to: admin.email,
        name: admin.name,
        unsubscribeToken: admin.emailUnsubscribeToken,
        daysQuiet: LIFECYCLE_WINDOWS.quiet.minDays,
        sessionCount: 3,
      });
    }
    return { cohort, sentTo: admin.email };
  }

  /** Atomic "send at most once": true only for the instance that flipped null → now. */
  private async claim(
    cohort: DormantCohort,
    userId: string,
    now: Date,
  ): Promise<boolean> {
    const res =
      cohort === 'never-activated'
        ? await this.prisma.user.updateMany({
            where: { id: userId, activationCheckinSentAt: null },
            data: { activationCheckinSentAt: now },
          })
        : await this.prisma.user.updateMany({
            where: { id: userId, winbackCheckinSentAt: null },
            data: { winbackCheckinSentAt: now },
          });
    return res.count === 1;
  }

  private async sendFor(
    cohort: DormantCohort,
    u: Candidate,
    now: Date,
  ): Promise<void> {
    if (cohort === 'never-activated') {
      await this.mail.sendActivationCheckinEmail({
        to: u.email,
        name: u.name,
        unsubscribeToken: u.emailUnsubscribeToken,
        daysSinceSignup: daysBetween(u.createdAt, now),
      });
      return;
    }
    await this.mail.sendWinbackCheckinEmail({
      to: u.email,
      name: u.name,
      unsubscribeToken: u.emailUnsubscribeToken,
      daysQuiet: daysBetween(lastActivityAt(u) ?? u.createdAt, now),
      sessionCount: u._count.sessions,
    });
  }

  private localHour(now: Date, timezone: string): number {
    try {
      const h = toZonedTime(now, timezone).getHours();
      return Number.isFinite(h) ? h : now.getUTCHours();
    } catch {
      return now.getUTCHours();
    }
  }
}
