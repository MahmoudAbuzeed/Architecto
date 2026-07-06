import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService, CRON_LOCK } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { LearnScheduleStatus, SessionMode } from '@prisma/client';
import { toZonedTime } from 'date-fns-tz';
import { getChallengeForTopic } from '../learn/design-challenges.config';

interface ReminderPayload {
  reviews: { topicSlug: string; title: string }[];
  scheduled: { topicSlug: string; title: string; estimatedMinutes: number }[];
  streak: number;
}

@Injectable()
export class LearnReminderCronService {
  private readonly logger = new Logger(LearnReminderCronService.name);

  constructor(
    private prisma: PrismaService,
    private mail: MailService,
  ) {}

  /**
   * Runs every hour. For each user whose local hour (in their timezone) equals their
   * reminderHour, aggregates due reviews + today's scheduled topics and sends a single
   * reminder email. Skipped if the user has already received a reminder in the last 20h.
   * Also flips past PENDING schedule rows to MISSED.
   */
  @Cron(CronExpression.EVERY_HOUR)
  async sendDailyReminders(): Promise<void> {
    if (process.env.CRON_ENABLED === 'false') return;
    // Advisory lock: run on exactly one instance so users don't get duplicate
    // reminder emails when the backend is horizontally scaled.
    await this.prisma.withAdvisoryLock(
      CRON_LOCK.NAMESPACE,
      CRON_LOCK.REMINDER_DAILY,
      () => this.runDailyReminders(),
    );
  }

  private async runDailyReminders(): Promise<void> {
    const now = new Date();
    this.logger.log(`Learning-reminder cron tick @ ${now.toISOString()}`);

    const candidates = await this.prisma.user.findMany({
      where: {
        learningRemindersEnabled: true,
        isBanned: false,
        isEmailVerified: true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        timezone: true,
        reminderHour: true,
        lastReminderSentAt: true,
        emailUnsubscribeToken: true,
      },
    });

    const TWENTY_HOURS_MS = 20 * 60 * 60 * 1000;
    let sent = 0;
    let skipped = 0;
    let errors = 0;

    for (const user of candidates) {
      try {
        const localHour = this.localHour(now, user.timezone);
        if (localHour === null || localHour !== user.reminderHour) {
          skipped++;
          continue;
        }
        if (
          user.lastReminderSentAt &&
          now.getTime() - user.lastReminderSentAt.getTime() < TWENTY_HOURS_MS
        ) {
          skipped++;
          continue;
        }

        const payload = await this.buildPayload(user.id, user.timezone, now);
        if (payload.reviews.length === 0 && payload.scheduled.length === 0) {
          skipped++;
          continue;
        }

        await this.mail.sendLearningReminderEmail({
          to: user.email,
          name: user.name,
          unsubscribeToken: user.emailUnsubscribeToken,
          payload,
        });

        await this.prisma.user.update({
          where: { id: user.id },
          data: { lastReminderSentAt: now },
        });
        sent++;
      } catch (err) {
        errors++;
        this.logger.warn(`Reminder failed for user=${user.id}: ${String(err)}`);
      }
    }

    // Mark past PENDING schedule rows as MISSED (once per tick is enough; idempotent).
    const startOfTodayUtc = new Date(now);
    startOfTodayUtc.setUTCHours(0, 0, 0, 0);
    const missed = await this.prisma.learnSchedule.updateMany({
      where: {
        status: LearnScheduleStatus.PENDING,
        scheduledFor: { lt: startOfTodayUtc },
      },
      data: { status: LearnScheduleStatus.MISSED },
    });

    this.logger.log(
      `Reminders sent=${sent} skipped=${skipped} errors=${errors} missedMarked=${missed.count}`,
    );
  }

  /**
   * One-time "your challenge is waiting" nudge — the Learn → Design funnel's
   * biggest leak is users who complete a topic but never feel the
   * differentiator (build + get graded). Runs hourly; targets users who:
   *   - completed a topic 24h–7d ago (TopicMastery row),
   *   - never started ANY challenge-seeded design session,
   *   - haven't been nudged before (challengeNudgeSentAt null),
   *   - have reminders enabled + verified email.
   * Sends at most one such email per user, ever.
   */
  @Cron(CronExpression.EVERY_HOUR)
  async sendChallengeNudges(): Promise<void> {
    if (process.env.CRON_ENABLED === 'false') return;
    // Advisory lock: one-nudge-per-user-ever must not double-send across instances.
    await this.prisma.withAdvisoryLock(
      CRON_LOCK.NAMESPACE,
      CRON_LOCK.REMINDER_CHALLENGE_NUDGE,
      () => this.runChallengeNudges(),
    );
  }

  private async runChallengeNudges(): Promise<void> {
    const now = new Date();
    const newestEligible = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const oldestEligible = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const masteries = await this.prisma.topicMastery.findMany({
      where: {
        createdAt: { gte: oldestEligible, lte: newestEligible },
        user: {
          challengeNudgeSentAt: null,
          learningRemindersEnabled: true,
          isBanned: false,
          isEmailVerified: true,
          sessions: {
            none: { mode: SessionMode.DESIGN, topicSlug: { not: null } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      select: {
        userId: true,
        topicSlug: true,
        user: {
          select: { email: true, name: true, emailUnsubscribeToken: true },
        },
      },
      take: 200,
    });

    // One nudge per user: keep their most recent completed topic.
    const byUser = new Map<string, (typeof masteries)[number]>();
    for (const m of masteries) {
      if (!byUser.has(m.userId)) byUser.set(m.userId, m);
    }

    let sent = 0;
    for (const m of byUser.values()) {
      try {
        const challenge = getChallengeForTopic(m.topicSlug);
        if (!challenge) continue; // topic has no matched challenge — skip

        const topic = await this.prisma.learnTopic.findUnique({
          where: { slug: m.topicSlug },
          select: { title: true },
        });

        await this.mail.sendChallengeNudgeEmail({
          to: m.user.email,
          name: m.user.name,
          unsubscribeToken: m.user.emailUnsubscribeToken,
          payload: {
            topicTitle: topic?.title ?? m.topicSlug,
            challengeTitle: challenge.title,
            rubricCount: challenge.rubric.length,
          },
        });

        // Stamp BEFORE counting success of anything downstream — this email
        // must never be sent twice.
        await this.prisma.user.update({
          where: { id: m.userId },
          data: { challengeNudgeSentAt: now },
        });
        sent++;
      } catch (err) {
        this.logger.warn(
          `Challenge nudge failed for user=${m.userId}: ${String(err)}`,
        );
      }
    }

    if (sent > 0 || byUser.size > 0) {
      this.logger.log(
        `Challenge nudges: ${sent} sent of ${byUser.size} candidates`,
      );
    }
  }

  private localHour(nowUtc: Date, timezone: string): number | null {
    try {
      const zoned = toZonedTime(nowUtc, timezone);
      return zoned.getHours();
    } catch {
      return null;
    }
  }

  private async buildPayload(
    userId: string,
    timezone: string,
    nowUtc: Date,
  ): Promise<ReminderPayload> {
    // Compute the user's local "end of today" and convert back to a UTC instant for queries.
    const zonedNow = toZonedTime(nowUtc, timezone);
    const localEndOfDay = new Date(zonedNow);
    localEndOfDay.setHours(23, 59, 59, 999);
    const offsetMs = zonedNow.getTime() - nowUtc.getTime();
    const endOfDayUtc = new Date(localEndOfDay.getTime() - offsetMs);

    const localStartOfDay = new Date(zonedNow);
    localStartOfDay.setHours(0, 0, 0, 0);
    const startOfDayUtc = new Date(localStartOfDay.getTime() - offsetMs);

    // Reviews due by end-of-local-today
    const masteries = await this.prisma.topicMastery.findMany({
      where: {
        userId,
        nextReviewAt: { lte: endOfDayUtc },
      },
      select: { topicSlug: true },
      take: 25,
    });

    const scheduled = await this.prisma.learnSchedule.findMany({
      where: {
        userId,
        status: LearnScheduleStatus.PENDING,
        scheduledFor: { gte: startOfDayUtc, lte: endOfDayUtc },
      },
      select: { topicSlug: true },
      take: 25,
    });

    const slugs = Array.from(
      new Set([
        ...masteries.map((m) => m.topicSlug),
        ...scheduled.map((s) => s.topicSlug),
      ]),
    );
    const topics = slugs.length
      ? await this.prisma.learnTopic.findMany({
          where: { slug: { in: slugs } },
          select: { slug: true, title: true, estimatedMinutes: true },
        })
      : [];
    const topicMap = new Map(topics.map((t) => [t.slug, t]));

    const streak = await this.prisma.learnerProfile.aggregate({
      where: { userId },
      _max: { currentStreak: true },
    });

    return {
      reviews: masteries
        .map((m) => ({
          topicSlug: m.topicSlug,
          title: topicMap.get(m.topicSlug)?.title ?? m.topicSlug,
        }))
        .filter((r) => topicMap.has(r.topicSlug)),
      scheduled: scheduled
        .map((s) => ({
          topicSlug: s.topicSlug,
          title: topicMap.get(s.topicSlug)?.title ?? s.topicSlug,
          estimatedMinutes: topicMap.get(s.topicSlug)?.estimatedMinutes ?? 30,
        }))
        .filter((s) => topicMap.has(s.topicSlug)),
      streak: streak._max.currentStreak ?? 0,
    };
  }
}
