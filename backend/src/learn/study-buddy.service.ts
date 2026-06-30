import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';

/** Monday 00:00 UTC of the week containing `now`. */
function weekStartUTC(now = new Date()): Date {
  const d = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d;
}

const dayStr = (d: Date | null | undefined) =>
  d ? d.toISOString().split('T')[0] : undefined;

const COOP_ACHIEVEMENT_SLUG = 'coop-quest-1';

/**
 * Study-buddy: a lightweight peer accountability layer (the best-evidenced
 * retention lever Architecto lacked). Two learners link via an invite link; a
 * shared streak ticks when BOTH act on the same day; a cooperative weekly quest
 * grants a shared badge. Nudges are positive-only and rate-limited.
 */
@Injectable()
export class StudyBuddyService {
  private readonly logger = new Logger(StudyBuddyService.name);

  constructor(private readonly prisma: PrismaService) {}

  /** Create a pending invite with a shareable link (invite-by-link cold start). */
  async sendInvite(userId: string) {
    const inviteCode = randomUUID();
    const conn = await this.prisma.userConnection.create({
      data: { requesterId: userId, inviteCode, status: 'PENDING' },
    });
    const base = process.env.FRONTEND_URL || '';
    return {
      connectionId: conn.id,
      inviteCode,
      link: `${base}/learn/buddy/${inviteCode}`,
    };
  }

  /** Claim an invite: link the two users, open a shared streak + first quest. */
  async acceptInvite(userId: string, inviteCode: string) {
    const conn = await this.prisma.userConnection.findUnique({
      where: { inviteCode },
    });
    if (!conn || conn.status !== 'PENDING') {
      throw new NotFoundException('This invite is invalid or already used.');
    }
    if (conn.requesterId === userId) {
      throw new BadRequestException("You can't be your own study buddy.");
    }
    const streak = await this.prisma.sharedStreak.create({
      data: { userAId: conn.requesterId, userBId: userId },
    });
    const updated = await this.prisma.userConnection.update({
      where: { id: conn.id },
      data: {
        addresseeId: userId,
        status: 'ACCEPTED',
        acceptedAt: new Date(),
        sharedStreakId: streak.id,
      },
    });
    await this.prisma.coopQuest
      .create({ data: { connectionId: conn.id, weekStart: weekStartUTC() } })
      .catch(() => undefined);
    return updated;
  }

  /** Positive-only nudge, rate-limited to once per day per connection. */
  async nudge(userId: string, connectionId: string) {
    const conn = await this.prisma.userConnection.findFirst({
      where: {
        id: connectionId,
        status: 'ACCEPTED',
        OR: [{ requesterId: userId }, { addresseeId: userId }],
      },
    });
    if (!conn) throw new NotFoundException('Study buddy not found.');
    const todayStr = new Date().toISOString().split('T')[0];
    if (dayStr(conn.lastNudgeAt) === todayStr) {
      return { ok: false, reason: 'You already nudged today.' };
    }
    await this.prisma.userConnection.update({
      where: { id: conn.id },
      data: { lastNudgeAt: new Date() },
    });
    return { ok: true };
  }

  /** Remove a connection (and its shared streak via cascade/SetNull). */
  async remove(userId: string, connectionId: string) {
    const conn = await this.prisma.userConnection.findFirst({
      where: {
        id: connectionId,
        OR: [{ requesterId: userId }, { addresseeId: userId }],
      },
    });
    if (!conn) throw new NotFoundException('Study buddy not found.');
    await this.prisma.userConnection.delete({ where: { id: conn.id } });
    return { ok: true };
  }

  /** List the user's connections with shared-streak + this week's quest. */
  async getBuddies(userId: string) {
    const todayStr = new Date().toISOString().split('T')[0];
    const conns = await this.prisma.userConnection.findMany({
      where: { OR: [{ requesterId: userId }, { addresseeId: userId }] },
      include: {
        requester: { select: { id: true, name: true } },
        addressee: { select: { id: true, name: true } },
        sharedStreak: true,
        coopQuests: { where: { weekStart: weekStartUTC() } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return conns.map((c) => {
      const buddy = c.requesterId === userId ? c.addressee : c.requester;
      const q = c.coopQuests[0];
      return {
        id: c.id,
        status: c.status,
        inviteCode: c.status === 'PENDING' ? c.inviteCode : null,
        buddyName: buddy?.name ?? null,
        sharedStreak: c.sharedStreak
          ? {
              current: c.sharedStreak.currentStreak,
              longest: c.sharedStreak.longestStreak,
            }
          : null,
        coopQuest: q
          ? {
              goalType: q.goalType,
              goalTarget: q.goalTarget,
              progress: q.progress,
              completed: q.completed,
            }
          : null,
        canNudge:
          c.status === 'ACCEPTED' && dayStr(c.lastNudgeAt) !== todayStr,
      };
    });
  }

  /** Called when a user is active: stamp + bump any shared streaks they're in. */
  async tickSharedStreak(userId: string): Promise<void> {
    const todayStr = new Date().toISOString().split('T')[0];
    const today = new Date(todayStr);
    const yesterdayStr = new Date(Date.now() - 86400000)
      .toISOString()
      .split('T')[0];
    const streaks = await this.prisma.sharedStreak.findMany({
      where: { OR: [{ userAId: userId }, { userBId: userId }] },
    });
    for (const s of streaks) {
      const isA = s.userAId === userId;
      const otherStr = dayStr(isA ? s.userBActiveDay : s.userAActiveDay);
      const lastBothStr = dayStr(s.lastBothActiveDay);
      const data: Record<string, unknown> = isA
        ? { userAActiveDay: today }
        : { userBActiveDay: today };
      if (otherStr === todayStr && lastBothStr !== todayStr) {
        const newStreak = lastBothStr === yesterdayStr ? s.currentStreak + 1 : 1;
        data.currentStreak = newStreak;
        data.longestStreak = Math.max(s.longestStreak, newStreak);
        data.lastBothActiveDay = today;
      }
      await this.prisma.sharedStreak.update({ where: { id: s.id }, data });
    }
  }

  /** Called on topic completion: advance any active cooperative quests. */
  async incrementCoopQuest(userId: string): Promise<void> {
    const weekStart = weekStartUTC();
    const conns = await this.prisma.userConnection.findMany({
      where: {
        status: 'ACCEPTED',
        OR: [{ requesterId: userId }, { addresseeId: userId }],
      },
    });
    for (const c of conns) {
      let quest = await this.prisma.coopQuest.findUnique({
        where: { connectionId_weekStart: { connectionId: c.id, weekStart } },
      });
      if (!quest) {
        quest = await this.prisma.coopQuest
          .create({ data: { connectionId: c.id, weekStart } })
          .catch(() =>
            this.prisma.coopQuest.findUnique({
              where: {
                connectionId_weekStart: { connectionId: c.id, weekStart },
              },
            }),
          );
      }
      if (!quest || quest.completed) continue;
      const progress = quest.progress + 1;
      const completed = progress >= quest.goalTarget;
      await this.prisma.coopQuest.update({
        where: { id: quest.id },
        data: { progress, completed },
      });
      if (completed) {
        const ids = [c.requesterId, c.addresseeId].filter(
          (x): x is string => Boolean(x),
        );
        await this.grantSharedAchievement(ids);
      }
    }
  }

  private async grantSharedAchievement(userIds: string[]): Promise<void> {
    const ach = await this.prisma.achievement.findUnique({
      where: { slug: COOP_ACHIEVEMENT_SLUG },
    });
    if (!ach) return;
    for (const userId of userIds) {
      await this.prisma.achievementUnlock
        .create({ data: { userId, achievementId: ach.id } })
        .catch(() => undefined); // already unlocked
    }
  }
}
