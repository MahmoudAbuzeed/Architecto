import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { runInBackground } from '../common/utils/run-in-background';
import { SessionMode, LearnCategory, Prisma } from '@prisma/client';
import { buildInterviewPrompt } from './interview-prompts';
import { buildLanguageInstruction } from '../chat/chat.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';

export interface InterviewQuestion {
  slug: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  interviewCategory: string;
  estimatedMinutes: number;
  keyTopics: string[];
  interviewerNotes: string;
  isCodingQuestion?: boolean;
  functionSignature?: string | null;
  constraints?: string | null;
  examples?: unknown;
  starterCode?: unknown;
}

export interface InterviewQuestionWithStatus extends InterviewQuestion {
  attemptsCount: number;
  bestScore: number | null;
  lastAttemptAt: string | null;
}

export interface InterviewStats {
  totalInterviews: number;
  averageScore: number | null;
  bestScore: number | null;
  byDifficulty: {
    easy: { count: number; avgScore: number | null };
    medium: { count: number; avgScore: number | null };
    hard: { count: number; avgScore: number | null };
  };
  recentScores: { score: number; questionSlug: string; createdAt: string }[];
}

function toLearnCategory(cat?: string): LearnCategory | undefined {
  if (!cat) return undefined;
  // Accept any string that matches an existing LearnCategory enum value
  const upper = cat.toUpperCase() as LearnCategory;
  return Object.values(LearnCategory).includes(upper) ? upper : undefined;
}

@Injectable()
export class InterviewService {
  private readonly logger = new Logger(InterviewService.name);

  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
    private planLimitService: PlanLimitService,
  ) {}

  async getQuestions(
    userId: string,
    category?: string,
    difficulty?: 'easy' | 'medium' | 'hard',
    page = 1,
    limit = 100,
    sortBy:
      | 'difficulty'
      | 'title'
      | 'category'
      | 'estimatedMinutes'
      | 'usageCount' = 'difficulty',
  ): Promise<{
    questions: InterviewQuestionWithStatus[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    countsByDifficulty: { easy: number; medium: number; hard: number };
  }> {
    const cat = toLearnCategory(category);

    const where: Prisma.InterviewQuestionWhereInput = { isActive: true };
    if (cat) where.interviewCategory = cat;
    if (difficulty) where.difficulty = difficulty;

    const orderByMap: Record<
      string,
      Prisma.InterviewQuestionOrderByWithRelationInput[]
    > = {
      difficulty: [{ difficulty: 'asc' }, { category: 'asc' }],
      title: [{ title: 'asc' }],
      category: [{ category: 'asc' }, { difficulty: 'asc' }],
      estimatedMinutes: [{ estimatedMinutes: 'asc' }],
      usageCount: [{ usageCount: 'desc' }],
    };
    const orderBy = orderByMap[sortBy] ?? orderByMap.difficulty;

    const baseWhere = {
      isActive: true,
      ...(cat ? { interviewCategory: cat } : {}),
    };
    const [questions, total, easyCount, mediumCount, hardCount] =
      await Promise.all([
        this.prisma.interviewQuestion.findMany({
          where,
          orderBy,
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.interviewQuestion.count({ where }),
        this.prisma.interviewQuestion.count({
          where: { ...baseWhere, difficulty: 'easy' },
        }),
        this.prisma.interviewQuestion.count({
          where: { ...baseWhere, difficulty: 'medium' },
        }),
        this.prisma.interviewQuestion.count({
          where: { ...baseWhere, difficulty: 'hard' },
        }),
      ]);

    const resultWhere: Prisma.InterviewResultWhereInput = { userId };
    if (cat) resultWhere.interviewCategory = cat;

    const results = await this.prisma.interviewResult.findMany({
      where: resultWhere,
      select: { questionSlug: true, overallScore: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });

    const resultsBySlug = new Map<
      string,
      { count: number; bestScore: number | null; lastAttempt: string | null }
    >();
    for (const r of results) {
      const existing = resultsBySlug.get(r.questionSlug);
      if (!existing) {
        resultsBySlug.set(r.questionSlug, {
          count: 1,
          bestScore: r.overallScore,
          lastAttempt: r.createdAt.toISOString(),
        });
      } else {
        existing.count++;
        if (
          r.overallScore !== null &&
          (existing.bestScore === null || r.overallScore > existing.bestScore)
        ) {
          existing.bestScore = r.overallScore;
        }
      }
    }

    const questionsWithStatus = questions.map((q) => {
      const stats = resultsBySlug.get(q.slug);
      return {
        slug: q.slug,
        title: q.title,
        description: q.description,
        difficulty: q.difficulty as 'easy' | 'medium' | 'hard',
        category: q.category,
        interviewCategory: q.interviewCategory,
        estimatedMinutes: q.estimatedMinutes,
        keyTopics: q.keyTopics,
        interviewerNotes: q.interviewerNotes,
        isCodingQuestion: q.isCodingQuestion,
        functionSignature: q.functionSignature,
        constraints: q.constraints,
        examples: q.examples,
        starterCode: q.starterCode,
        attemptsCount: stats?.count ?? 0,
        bestScore: stats?.bestScore ?? null,
        lastAttemptAt: stats?.lastAttempt ?? null,
      };
    });

    const totalPages = Math.ceil(total / limit) || 1;
    return {
      questions: questionsWithStatus,
      total,
      page,
      limit,
      totalPages,
      countsByDifficulty: {
        easy: easyCount,
        medium: mediumCount,
        hard: hardCount,
      },
    };
  }

  async startInterview(
    userId: string,
    questionSlug: string,
    language?: string,
  ): Promise<{ sessionId: string; question: InterviewQuestion }> {
    // Freemium "taste once": a free user gets one interview-prep session, then
    // it's locked behind an upgrade. Independent of the mock-interview taste, so
    // a free user gets one of each. Paid tiers get unlimited.
    if (await this.planLimitService.isFreeInterviewPrepLocked(userId)) {
      throw new UpgradeRequiredException(
        "You've used your free interview practice. Upgrade to Pro to keep practicing.",
      );
    }
    await this.planLimitService.claimFreeTaste(userId, 'interview');
    // Enforce the plan's monthly interview allowance before creating a session.
    await this.planLimitService.checkUsageLimit(userId, 'interviewsPerMonth');

    const dbQuestion = await this.prisma.interviewQuestion.findUnique({
      where: { slug: questionSlug, isActive: true },
    });

    if (!dbQuestion) {
      throw new NotFoundException(
        `Interview question "${questionSlug}" not found`,
      );
    }

    const question: InterviewQuestion = {
      slug: dbQuestion.slug,
      title: dbQuestion.title,
      description: dbQuestion.description,
      difficulty: dbQuestion.difficulty as 'easy' | 'medium' | 'hard',
      category: dbQuestion.category,
      interviewCategory: dbQuestion.interviewCategory,
      estimatedMinutes: dbQuestion.estimatedMinutes,
      keyTopics: dbQuestion.keyTopics,
      interviewerNotes: dbQuestion.interviewerNotes,
      isCodingQuestion: dbQuestion.isCodingQuestion,
      functionSignature: dbQuestion.functionSignature,
      constraints: dbQuestion.constraints,
      examples: dbQuestion.examples,
      starterCode: dbQuestion.starterCode,
    };

    const lang = language || 'en';
    const session = await this.prisma.designSession.create({
      data: {
        title: `Interview: ${question.title}`,
        description: question.description,
        mode: SessionMode.INTERVIEW,
        language: lang,
        userId,
      },
    });

    const systemPrompt =
      buildInterviewPrompt(question, dbQuestion.interviewCategory) +
      buildLanguageInstruction(lang);
    await this.prisma.message.create({
      data: {
        role: 'SYSTEM',
        content: systemPrompt,
        sessionId: session.id,
      },
    });

    await this.prisma.interviewResult.create({
      data: {
        sessionId: session.id,
        userId,
        questionSlug: question.slug,
        interviewCategory: dbQuestion.interviewCategory,
      },
    });

    await this.prisma.interviewQuestion.update({
      where: { slug: questionSlug },
      data: { usageCount: { increment: 1 } },
    });

    this.logger.log(
      `Started interview "${question.title}" (${dbQuestion.interviewCategory}) for user ${userId}, session ${session.id}`,
    );

    return { sessionId: session.id, question };
  }

  async completeInterview(
    sessionId: string,
    scores: {
      overallScore: number;
      requirements: number;
      highLevelDesign: number;
      deepDive: number;
      tradeoffs: number;
      communication: number;
      diagramQuality?: number;
      feedback: Record<string, string>;
      strengths: string[];
      improvements: string[];
      summary: string;
    },
  ) {
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      select: { createdAt: true },
    });

    const durationSeconds = session
      ? Math.floor((Date.now() - new Date(session.createdAt).getTime()) / 1000)
      : null;

    await this.prisma.interviewResult.update({
      where: { sessionId },
      data: {
        overallScore: scores.overallScore,
        requirements: scores.requirements,
        highLevelDesign: scores.highLevelDesign,
        deepDive: scores.deepDive,
        tradeoffs: scores.tradeoffs,
        communication: scores.communication,
        diagramQuality: scores.diagramQuality ?? null,
        feedback: { ...scores.feedback, summary: scores.summary },
        strengths: scores.strengths,
        improvements: scores.improvements,
        durationSeconds,
        completedAt: new Date(),
      },
    });

    await this.prisma.designSession.update({
      where: { id: sessionId },
      data: { status: 'COMPLETED' },
    });

    this.logger.log(
      `Interview completed for session ${sessionId}, score: ${scores.overallScore}/10`,
    );

    const result = await this.prisma.interviewResult.findUnique({
      where: { sessionId },
      select: { userId: true, questionSlug: true, interviewCategory: true },
    });
    if (result) {
      runInBackground(
        this.refreshLeaderboardEntry(result.userId, result.interviewCategory),
        'interview.refreshLeaderboardEntry',
        { logger: this.logger },
      );

      const user = await this.prisma.user.findUnique({
        where: { id: result.userId },
        select: { email: true, name: true },
      });
      const question = await this.prisma.interviewQuestion.findUnique({
        where: { slug: result.questionSlug },
        select: { title: true },
      });
      if (user && question) {
        runInBackground(
          this.mailService.sendInterviewCompleteEmail(user.email, user.name, {
            questionTitle: question.title,
            overallScore: scores.overallScore,
            strengths: scores.strengths,
            improvements: scores.improvements,
            sessionId,
          }),
          'mail.sendInterviewCompleteEmail',
          { logger: this.logger },
        );
      }
    }
  }

  /** Return the question info for any interview session (in-progress or completed). */
  async getSessionQuestion(
    sessionId: string,
    userId: string,
  ): Promise<InterviewQuestion | null> {
    const result = await this.prisma.interviewResult.findFirst({
      where: { sessionId, userId },
      select: { questionSlug: true },
    });
    if (!result) return null;

    const q = await this.prisma.interviewQuestion.findUnique({
      where: { slug: result.questionSlug },
    });
    if (!q) return null;

    return {
      slug: q.slug,
      title: q.title,
      description: q.description,
      difficulty: q.difficulty as 'easy' | 'medium' | 'hard',
      category: q.category,
      interviewCategory: q.interviewCategory,
      estimatedMinutes: q.estimatedMinutes,
      keyTopics: q.keyTopics,
      interviewerNotes: q.interviewerNotes,
      isCodingQuestion: q.isCodingQuestion,
      functionSignature: q.functionSignature,
      constraints: q.constraints,
      examples: q.examples,
      starterCode: q.starterCode as Record<string, string> | undefined,
    };
  }

  async getResults(userId: string, category?: string) {
    const cat = toLearnCategory(category);
    const where: Prisma.InterviewResultWhereInput = {
      userId,
      completedAt: { not: null },
    };
    if (cat) where.interviewCategory = cat;

    return this.prisma.interviewResult.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { session: { select: { title: true } } },
    });
  }

  async getResult(resultId: string, userId: string) {
    const result = await this.prisma.interviewResult.findUnique({
      where: { id: resultId },
      include: {
        session: {
          select: {
            id: true,
            title: true,
            messages: { orderBy: { createdAt: 'asc' } },
          },
        },
      },
    });

    if (!result || result.userId !== userId) {
      throw new NotFoundException('Interview result not found');
    }

    return result;
  }

  async getStats(userId: string, category?: string): Promise<InterviewStats> {
    const cat = toLearnCategory(category);
    const where: Prisma.InterviewResultWhereInput = {
      userId,
      completedAt: { not: null },
    };
    if (cat) where.interviewCategory = cat;

    const completedResults = await this.prisma.interviewResult.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: { overallScore: true, questionSlug: true, createdAt: true },
    });

    const total = completedResults.length;
    const scores = completedResults
      .map((r) => r.overallScore)
      .filter((s): s is number => s !== null);

    const avg =
      scores.length > 0
        ? scores.reduce((a, b) => a + b, 0) / scores.length
        : null;
    const best = scores.length > 0 ? Math.max(...scores) : null;

    const qWhere: Prisma.InterviewQuestionWhereInput = { isActive: true };
    if (cat) qWhere.interviewCategory = cat;

    const questions = await this.prisma.interviewQuestion.findMany({
      where: qWhere,
      select: { slug: true, difficulty: true },
    });

    const byDifficulty = (['easy', 'medium', 'hard'] as const).reduce(
      (acc, diff) => {
        const slugs = questions
          .filter((q) => q.difficulty === diff)
          .map((q) => q.slug);
        const diffScores = completedResults
          .filter(
            (r) => slugs.includes(r.questionSlug) && r.overallScore !== null,
          )
          .map((r) => r.overallScore as number);
        acc[diff] = {
          count: diffScores.length,
          avgScore:
            diffScores.length > 0
              ? diffScores.reduce((a, b) => a + b, 0) / diffScores.length
              : null,
        };
        return acc;
      },
      {} as InterviewStats['byDifficulty'],
    );

    return {
      totalInterviews: total,
      averageScore: avg,
      bestScore: best,
      byDifficulty,
      recentScores: completedResults.slice(0, 10).map((r) => ({
        score: r.overallScore ?? 0,
        questionSlug: r.questionSlug,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  }

  // ─── Whiteboard persistence ─────────────────────────────────────

  async saveWhiteboard(
    sessionId: string,
    userId: string,
    data: Record<string, unknown> = {},
  ) {
    // Check session ownership
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      select: { userId: true },
    });
    if (!session || session.userId !== userId) {
      throw new NotFoundException('Session not found');
    }

    const result = await this.prisma.interviewResult.findUnique({
      where: { sessionId },
      select: { id: true },
    });

    // Only save if InterviewResult exists (created when interview is scored)
    if (result) {
      const payload =
        data && typeof data === 'object' && !Array.isArray(data) ? data : {};
      await this.prisma.interviewResult.update({
        where: { sessionId },
        data: { whiteboardData: payload as unknown as Prisma.InputJsonValue },
      });
    }

    return { ok: true };
  }

  async loadWhiteboard(sessionId: string, userId: string) {
    // Check session ownership
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      select: { userId: true },
    });
    if (!session || session.userId !== userId) {
      throw new NotFoundException('Session not found');
    }

    const result = await this.prisma.interviewResult.findUnique({
      where: { sessionId },
      select: { whiteboardData: true },
    });

    // Return empty if no result yet (interview in progress)
    return { whiteboardData: result?.whiteboardData ?? null };
  }

  async getInterviewSystemPrompt(sessionId: string): Promise<string | null> {
    const systemMsg = await this.prisma.message.findFirst({
      where: { sessionId, role: 'SYSTEM' },
      orderBy: { createdAt: 'asc' },
      select: { content: true },
    });
    return systemMsg?.content ?? null;
  }

  // ─── Leaderboard ──────────────────────────────────────────────────

  async refreshLeaderboardEntry(userId: string, category?: LearnCategory) {
    try {
      const cat = category ?? LearnCategory.SYSTEM_DESIGN;

      const completedResults = await this.prisma.interviewResult.findMany({
        where: {
          userId,
          completedAt: { not: null },
          overallScore: { not: null },
          interviewCategory: cat,
        },
        orderBy: { completedAt: 'desc' },
        select: { overallScore: true, questionSlug: true, completedAt: true },
      });

      if (completedResults.length === 0) return;

      const scores = completedResults.map((r) => r.overallScore!);
      const total = scores.reduce((a, b) => a + b, 0);
      const avg = total / scores.length;
      const best = Math.max(...scores);

      const questions = await this.prisma.interviewQuestion.findMany({
        where: { interviewCategory: cat },
        select: { slug: true, difficulty: true },
      });
      const diffMap = new Map(questions.map((q) => [q.slug, q.difficulty]));

      let easyCount = 0,
        mediumCount = 0,
        hardCount = 0;
      for (const r of completedResults) {
        const diff = diffMap.get(r.questionSlug);
        if (diff === 'easy') easyCount++;
        else if (diff === 'medium') mediumCount++;
        else if (diff === 'hard') hardCount++;
      }

      const dates = completedResults
        .map((r) => r.completedAt!)
        .sort((a, b) => b.getTime() - a.getTime());

      let currentStreak = 1;
      let longestStreak = 1;
      let tempStreak = 1;

      for (let i = 1; i < dates.length; i++) {
        const dayDiff = Math.floor(
          (dates[i - 1].getTime() - dates[i].getTime()) / (1000 * 60 * 60 * 24),
        );
        if (dayDiff <= 1) {
          tempStreak++;
          if (i === 1) currentStreak = tempStreak;
        } else {
          if (i === 1) currentStreak = 1;
          tempStreak = 1;
        }
        longestStreak = Math.max(longestStreak, tempStreak);
      }

      const hoursSinceLast =
        (Date.now() - dates[0].getTime()) / (1000 * 60 * 60);
      if (hoursSinceLast > 48) currentStreak = 0;

      const data = {
        totalInterviews: completedResults.length,
        averageScore: Math.round(avg * 100) / 100,
        bestScore: best,
        totalScore: Math.round(total * 100) / 100,
        easyCount,
        mediumCount,
        hardCount,
        currentStreak,
        longestStreak,
        lastInterviewAt: dates[0],
      };

      await this.prisma.interviewLeaderboard.upsert({
        where: { userId_interviewCategory: { userId, interviewCategory: cat } },
        create: { userId, interviewCategory: cat, ...data },
        update: data,
      });

      this.logger.log(
        `Leaderboard (${cat}) updated for user ${userId}: avg=${avg.toFixed(1)}, best=${best}, total=${completedResults.length}`,
      );
    } catch (error) {
      this.logger.warn(
        `Failed to refresh leaderboard for user ${userId}`,
        error,
      );
    }
  }

  async getLeaderboard(
    sortBy: 'averageScore' | 'bestScore' | 'totalInterviews' = 'averageScore',
    limit = 25,
    category?: string,
    page = 1,
  ) {
    const cat = toLearnCategory(category);
    const orderBy: Record<string, 'desc'> = { [sortBy]: 'desc' };

    const where: Prisma.InterviewLeaderboardWhereInput = {
      totalInterviews: { gte: 1 },
    };
    if (cat) {
      where.interviewCategory = cat;
    }

    const skip = (page - 1) * limit;
    const [entries, total] = await Promise.all([
      this.prisma.interviewLeaderboard.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: { user: { select: { id: true, name: true } } },
      }),
      this.prisma.interviewLeaderboard.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return {
      entries: entries.map((e, index) => ({
        rank: skip + index + 1,
        userId: e.userId,
        userName: e.user.name,
        interviewCategory: e.interviewCategory,
        totalInterviews: e.totalInterviews,
        averageScore: e.averageScore,
        bestScore: e.bestScore,
        totalScore: e.totalScore,
        easyCount: e.easyCount,
        mediumCount: e.mediumCount,
        hardCount: e.hardCount,
        currentStreak: e.currentStreak,
        longestStreak: e.longestStreak,
        problemsSolved: e.problemsSolved,
        acceptanceRate: e.acceptanceRate,
        lastInterviewAt: e.lastInterviewAt?.toISOString() ?? null,
      })),
      total,
      page,
      limit,
      totalPages,
    };
  }

  async getUserRank(userId: string, category?: string) {
    const cat = toLearnCategory(category);

    if (cat) {
      const entry = await this.prisma.interviewLeaderboard.findUnique({
        where: { userId_interviewCategory: { userId, interviewCategory: cat } },
        include: { user: { select: { id: true, name: true } } },
      });

      if (!entry) return null;

      const higherCount = await this.prisma.interviewLeaderboard.count({
        where: {
          averageScore: { gt: entry.averageScore },
          totalInterviews: { gte: 1 },
          interviewCategory: cat,
        },
      });
      const totalParticipants = await this.prisma.interviewLeaderboard.count({
        where: { totalInterviews: { gte: 1 }, interviewCategory: cat },
      });

      return {
        rank: higherCount + 1,
        totalParticipants,
        interviewCategory: cat,
        userId: entry.userId,
        userName: entry.user.name,
        totalInterviews: entry.totalInterviews,
        averageScore: entry.averageScore,
        bestScore: entry.bestScore,
        totalScore: entry.totalScore,
        easyCount: entry.easyCount,
        mediumCount: entry.mediumCount,
        hardCount: entry.hardCount,
        currentStreak: entry.currentStreak,
        longestStreak: entry.longestStreak,
        problemsSolved: entry.problemsSolved,
        acceptanceRate: entry.acceptanceRate,
        lastInterviewAt: entry.lastInterviewAt?.toISOString() ?? null,
      };
    }

    // No category: aggregate across all categories
    const entries = await this.prisma.interviewLeaderboard.findMany({
      where: { userId, totalInterviews: { gte: 1 } },
      include: { user: { select: { id: true, name: true } } },
    });

    if (entries.length === 0) return null;

    const totalInterviews = entries.reduce((s, e) => s + e.totalInterviews, 0);
    const totalScore = entries.reduce((s, e) => s + e.totalScore, 0);
    const averageScore =
      totalInterviews > 0
        ? Math.round((totalScore / totalInterviews) * 100) / 100
        : 0;
    const bestScore = Math.max(...entries.map((e) => e.bestScore));

    const totalParticipants = await this.prisma.interviewLeaderboard.groupBy({
      by: ['userId'],
      where: { totalInterviews: { gte: 1 } },
    });

    return {
      rank: null,
      totalParticipants: totalParticipants.length,
      interviewCategory: 'ALL',
      userId,
      userName: entries[0].user.name,
      totalInterviews,
      averageScore,
      bestScore,
      totalScore: Math.round(totalScore * 100) / 100,
      easyCount: entries.reduce((s, e) => s + e.easyCount, 0),
      mediumCount: entries.reduce((s, e) => s + e.mediumCount, 0),
      hardCount: entries.reduce((s, e) => s + e.hardCount, 0),
      currentStreak: Math.max(...entries.map((e) => e.currentStreak)),
      longestStreak: Math.max(...entries.map((e) => e.longestStreak)),
      problemsSolved: entries.reduce((s, e) => s + e.problemsSolved, 0),
      acceptanceRate:
        entries.length > 0
          ? Math.round(
              (entries.reduce((s, e) => s + e.acceptanceRate, 0) /
                entries.length) *
                100,
            ) / 100
          : 0,
      lastInterviewAt: entries[0].lastInterviewAt?.toISOString() ?? null,
    };
  }
}
