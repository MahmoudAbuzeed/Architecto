import {
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  BulkCreateScheduleDto,
  CreateScheduleDto,
  UpdateScheduleDto,
} from './dto/learn-schedule.dto';
import { LearnCategory, LearnScheduleStatus, Prisma } from '@prisma/client';

function parseDateOnly(input: string): Date {
  // Interpret YYYY-MM-DD as a UTC midnight — matches Prisma @db.Date semantics.
  const [y, m, d] = input.split('-').map(Number);
  if (!y || !m || !d) throw new Error(`Invalid date: ${input}`);
  return new Date(Date.UTC(y, m - 1, d));
}

@Injectable()
export class LearnScheduleService {
  private readonly logger = new Logger(LearnScheduleService.name);

  constructor(private prisma: PrismaService) {}

  async list(userId: string, from: string, to: string) {
    const fromDate = parseDateOnly(from);
    const toDate = parseDateOnly(to);
    if (toDate < fromDate) {
      throw new ConflictException('`to` must be on or after `from`');
    }

    const entries = await this.prisma.learnSchedule.findMany({
      where: { userId, scheduledFor: { gte: fromDate, lte: toDate } },
      orderBy: [{ scheduledFor: 'asc' }, { createdAt: 'asc' }],
    });

    const slugs = Array.from(new Set(entries.map((e) => e.topicSlug)));
    const topics = slugs.length
      ? await this.prisma.learnTopic.findMany({
          where: { slug: { in: slugs } },
          select: {
            slug: true,
            title: true,
            description: true,
            level: true,
            estimatedMinutes: true,
            category: true,
          },
        })
      : [];
    const topicMap = new Map(topics.map((t) => [t.slug, t]));

    return entries.map((entry) => ({
      ...entry,
      topic: topicMap.get(entry.topicSlug) ?? null,
    }));
  }

  async create(userId: string, dto: CreateScheduleDto) {
    const scheduledFor = parseDateOnly(dto.scheduledFor);
    const topic = await this.prisma.learnTopic.findUnique({
      where: { slug: dto.topicSlug },
      select: { slug: true, category: true },
    });
    if (!topic)
      throw new NotFoundException(`Topic "${dto.topicSlug}" not found`);

    try {
      return await this.prisma.learnSchedule.create({
        data: {
          userId,
          topicSlug: dto.topicSlug,
          category: dto.category ?? topic.category,
          scheduledFor,
          notes: dto.notes,
        },
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException('Topic already scheduled for that date');
      }
      throw e;
    }
  }

  async bulkCreate(userId: string, dto: BulkCreateScheduleDto) {
    const data = dto.entries.map((entry) => ({
      userId,
      topicSlug: entry.topicSlug,
      category: entry.category ?? LearnCategory.SYSTEM_DESIGN,
      scheduledFor: parseDateOnly(entry.scheduledFor),
      notes: entry.notes,
    }));
    return this.prisma.learnSchedule.createMany({
      data,
      skipDuplicates: true,
    });
  }

  async update(userId: string, id: string, dto: UpdateScheduleDto) {
    const existing = await this.prisma.learnSchedule.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Schedule entry not found');
    if (existing.userId !== userId) throw new ForbiddenException();

    try {
      return await this.prisma.learnSchedule.update({
        where: { id },
        data: {
          scheduledFor: dto.scheduledFor
            ? parseDateOnly(dto.scheduledFor)
            : undefined,
          status: dto.status,
          notes: dto.notes,
          completedAt:
            dto.status === LearnScheduleStatus.COMPLETED
              ? (existing.completedAt ?? new Date())
              : dto.status
                ? null
                : undefined,
        },
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException('Topic already scheduled for that date');
      }
      throw e;
    }
  }

  async remove(userId: string, id: string) {
    const existing = await this.prisma.learnSchedule.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Schedule entry not found');
    if (existing.userId !== userId) throw new ForbiddenException();
    await this.prisma.learnSchedule.delete({ where: { id } });
    return { ok: true };
  }

  /**
   * Called by learn.service when a topic is completed.
   * Flips any PENDING rows for (user, topic) that are today or earlier to COMPLETED,
   * so the calendar reflects reality without a manual action.
   */
  async markCompletedByTopic(userId: string, topicSlug: string): Promise<void> {
    const todayUtc = new Date();
    todayUtc.setUTCHours(23, 59, 59, 999);
    try {
      await this.prisma.learnSchedule.updateMany({
        where: {
          userId,
          topicSlug,
          status: LearnScheduleStatus.PENDING,
          scheduledFor: { lte: todayUtc },
        },
        data: {
          status: LearnScheduleStatus.COMPLETED,
          completedAt: new Date(),
        },
      });
    } catch (err) {
      this.logger.warn(
        `markCompletedByTopic failed for user=${userId} topic=${topicSlug}: ${String(err)}`,
      );
    }
  }

  async markMissedForDate(dateUtc: Date): Promise<number> {
    const res = await this.prisma.learnSchedule.updateMany({
      where: {
        status: LearnScheduleStatus.PENDING,
        scheduledFor: { lt: dateUtc },
      },
      data: { status: LearnScheduleStatus.MISSED },
    });
    return res.count;
  }

  /**
   * Daily activity aggregation for the calendar's past-day indicators.
   * Returns a map of YYYY-MM-DD (UTC) → { submissions, quizAttempts, topicsCompleted }.
   * Derived from existing tables — no new activity log needed.
   */
  async getActivity(userId: string, from: string, to: string) {
    const fromDate = parseDateOnly(from);
    const toDate = parseDateOnly(to);
    const end = new Date(toDate);
    end.setUTCHours(23, 59, 59, 999);

    const [subs, quizzes, completed] = await Promise.all([
      this.prisma.learnChallengeSubmission.findMany({
        where: { userId, createdAt: { gte: fromDate, lte: end } },
        select: { createdAt: true },
      }),
      this.prisma.learnQuizAttempt.findMany({
        where: { userId, completedAt: { gte: fromDate, lte: end } },
        select: { completedAt: true },
      }),
      this.prisma.learnSchedule.findMany({
        where: {
          userId,
          status: LearnScheduleStatus.COMPLETED,
          completedAt: { gte: fromDate, lte: end },
        },
        select: { completedAt: true },
      }),
    ]);

    const map = new Map<
      string,
      { submissions: number; quizAttempts: number; topicsCompleted: number }
    >();
    const bump = (
      d: Date | null,
      key: 'submissions' | 'quizAttempts' | 'topicsCompleted',
    ) => {
      if (!d) return;
      const iso = d.toISOString().slice(0, 10);
      const row = map.get(iso) ?? {
        submissions: 0,
        quizAttempts: 0,
        topicsCompleted: 0,
      };
      row[key] += 1;
      map.set(iso, row);
    };
    subs.forEach((s) => bump(s.createdAt, 'submissions'));
    quizzes.forEach((q) => bump(q.completedAt, 'quizAttempts'));
    completed.forEach((c) => bump(c.completedAt, 'topicsCompleted'));

    return Array.from(map.entries()).map(([date, counts]) => ({
      date,
      ...counts,
    }));
  }
}
