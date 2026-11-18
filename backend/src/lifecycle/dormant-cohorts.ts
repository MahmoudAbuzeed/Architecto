import { Prisma } from '@prisma/client';

/**
 * Dormant-user cohorts for the founder check-in emails.
 *
 * "Activated" = created at least one DesignSession (design / learn / walkthrough /
 * interview all create one) OR one RepAttempt (daily reps). Everything else a
 * fresh account can do (browse, open settings) does not count.
 *
 *   never-activated  signed up ≥ activation.minDays ago, never activated
 *   went-quiet       activated, nothing in the last quiet.minDays days,
 *                    but something within quiet.maxDays (no resurrecting ghosts)
 *
 * Single source of truth: the admin users list (forSending=false: everyone in
 * the cohort, sent or not, no upper age bound) and the cron (forSending=true:
 * opted-in, unsent, inside the max window) both come through cohortWhere().
 * deploy/sql/dormant-users.sql mirrors this for direct prod reads.
 */
export type DormantCohort = 'never-activated' | 'went-quiet';

export const DORMANT_COHORTS: readonly DormantCohort[] = [
  'never-activated',
  'went-quiet',
];

export function isDormantCohort(v: unknown): v is DormantCohort {
  return (
    typeof v === 'string' && (DORMANT_COHORTS as readonly string[]).includes(v)
  );
}

/** Fail-closed kill-switch (FeatureFlagService.isExplicitlyEnabled). */
export const LIFECYCLE_FLAG = 'lifecycle_checkins';

export const LIFECYCLE_WINDOWS = {
  activation: { minDays: 3, maxDays: 30 },
  quiet: { minDays: 14, maxDays: 90 },
  /** Local hour (user.timezone, default UTC) at which check-ins go out. */
  sendLocalHour: 10,
  /** Max candidates examined per cohort per cron tick. */
  batchLimit: 200,
  /**
   * Max send attempts per cohort per cron tick. Nearly every account sits on
   * the default UTC timezone, so without this the whole backlog would leave in
   * one tick and could exhaust the mail provider's daily quota that OTP and
   * password-reset mail share. The rest goes out on the following days.
   */
  sendsPerTick: 20,
} as const;

const DAY_MS = 86_400_000;

export function daysAgo(now: Date, days: number): Date {
  return new Date(now.getTime() - days * DAY_MS);
}

export function daysBetween(from: Date, to: Date): number {
  return Math.max(0, Math.floor((to.getTime() - from.getTime()) / DAY_MS));
}

const BASE: Prisma.UserWhereInput = {
  isEmailVerified: true,
  isBanned: false,
  isAdmin: false,
};

export function cohortWhere(
  cohort: DormantCohort,
  now: Date,
  opts: { forSending: boolean },
): Prisma.UserWhereInput {
  if (cohort === 'never-activated') {
    const { minDays, maxDays } = LIFECYCLE_WINDOWS.activation;
    const createdAt: Prisma.DateTimeFilter = { lte: daysAgo(now, minDays) };
    if (opts.forSending) createdAt.gte = daysAgo(now, maxDays);
    const where: Prisma.UserWhereInput = {
      ...BASE,
      createdAt,
      sessions: { none: {} },
      repAttempts: { none: {} },
    };
    if (opts.forSending) {
      where.learningRemindersEnabled = true;
      where.activationCheckinSentAt = null;
    }
    return where;
  }

  const { minDays, maxDays } = LIFECYCLE_WINDOWS.quiet;
  const quietSince = daysAgo(now, minDays);
  const quietUntil = daysAgo(now, maxDays);
  const and: Prisma.UserWhereInput[] = [
    // activated at some point
    { OR: [{ sessions: { some: {} } }, { repAttempts: { some: {} } }] },
    // …and nothing in the last `minDays`
    { OR: [{ lastLoginAt: null }, { lastLoginAt: { lt: quietSince } }] },
    { sessions: { none: { createdAt: { gte: quietSince } } } },
    { repAttempts: { none: { createdAt: { gte: quietSince } } } },
  ];
  if (opts.forSending) {
    // …but something within `maxDays`, so we don't email accounts that have
    // been dead for a year the day the flag is flipped on.
    and.push({
      OR: [
        { lastLoginAt: { gte: quietUntil } },
        { sessions: { some: { createdAt: { gte: quietUntil } } } },
        { repAttempts: { some: { createdAt: { gte: quietUntil } } } },
      ],
    });
  }
  const where: Prisma.UserWhereInput = {
    ...BASE,
    createdAt: { lte: quietSince },
    AND: and,
  };
  if (opts.forSending) {
    where.learningRemindersEnabled = true;
    where.winbackCheckinSentAt = null;
  }
  return where;
}
