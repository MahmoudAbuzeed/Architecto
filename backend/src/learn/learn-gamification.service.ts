import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { runInBackground } from '../common/utils/run-in-background';
import { LearnCategory } from '@prisma/client';
import { LEARN_CATEGORY_SLUGS } from './topics.config';
import { LeagueService } from './league.service';
import { StudyBuddyService } from './study-buddy.service';

const ALL_LEARN_CATEGORIES = Object.values(LearnCategory);

// A MASTERED topic gently decays to "needs refresh" after this many days with
// no review — an honest nudge, never a punishment.
const MASTERY_DECAY_DAYS = 21;
// Banked streak freezes are capped here. Freezes are auto-applied and free —
// never purchasable (monetizing streak anxiety backfires).
const MAX_STREAK_FREEZES = 2;

function toCategory(cat: string): LearnCategory {
  const upper = cat.toUpperCase();
  if (ALL_LEARN_CATEGORIES.includes(upper as LearnCategory)) {
    return upper as LearnCategory;
  }
  return 'SYSTEM_DESIGN' as LearnCategory;
}

export interface ChallengeWithTestCases {
  id: string;
  slug: string;
  topicSlug: string;
  title: string;
  description: string;
  difficulty: string;
  starterCode: Record<string, string>;
  hints: string[];
  order: number;
  testCases: Array<{
    id: string;
    input: string;
    expectedOutput: string;
    isHidden: boolean;
    order: number;
    explanation: string | null;
  }>;
  userSubmission?: {
    status: string;
    testCasesPassed: number;
    totalTestCases: number;
    xpAwarded: number;
  } | null;
}

export interface QuizWithQuestions {
  id: string;
  topicSlug: string;
  phase: number;
  questions: Array<{
    id: string;
    question: string;
    type: string;
    options: string[];
    codeSnippet: string | null;
    order: number;
    // correctAnswer and explanation NOT sent until after submission
  }>;
  userAttempt?: {
    score: number;
    total: number;
    answers: Record<string, string>;
  } | null;
}

export interface AchievementWithStatus {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: Date;
}

// SM-2 Spaced Repetition Algorithm
function sm2(
  easeFactor: number,
  interval: number,
  reviewCount: number,
  quality: number,
): { ef: number; interval: number } {
  // quality: 1-5 (1=complete failure, 5=perfect)
  const newEf = Math.max(
    1.3,
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)),
  );
  let newInterval: number;
  if (quality < 3) {
    newInterval = 1; // reset
  } else if (reviewCount === 0) {
    newInterval = 1;
  } else if (reviewCount === 1) {
    newInterval = 6;
  } else {
    newInterval = Math.round(interval * newEf);
  }
  return { ef: newEf, interval: newInterval };
}

@Injectable()
export class LearnGamificationService {
  private readonly logger = new Logger(LearnGamificationService.name);

  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
    private leagueService: LeagueService,
    private studyBuddyService: StudyBuddyService,
  ) {}

  // ─── CHALLENGES ────────────────────────────────────────────────────

  async getChallengesForTopic(
    topicSlug: string,
    userId: string,
  ): Promise<ChallengeWithTestCases[]> {
    const challenges = await this.prisma.learnChallenge.findMany({
      where: { topicSlug, isActive: true },
      include: {
        testCases: {
          where: { isHidden: false },
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { order: 'asc' },
    });

    // Fetch user's latest submission per challenge
    const submissionsMap = new Map<
      string,
      {
        status: string;
        testCasesPassed: number;
        totalTestCases: number;
        xpAwarded: number;
      }
    >();
    if (challenges.length > 0) {
      const ids = challenges.map((c) => c.id);
      const subs = await this.prisma.learnChallengeSubmission.findMany({
        where: { userId, challengeId: { in: ids }, isSubmission: true },
        orderBy: { createdAt: 'desc' },
      });
      for (const sub of subs) {
        if (!submissionsMap.has(sub.challengeId)) {
          submissionsMap.set(sub.challengeId, {
            status: sub.status,
            testCasesPassed: sub.testCasesPassed,
            totalTestCases: sub.totalTestCases,
            xpAwarded: sub.xpAwarded,
          });
        }
      }
    }

    return challenges.map((c) => ({
      id: c.id,
      slug: c.slug,
      topicSlug: c.topicSlug,
      title: c.title,
      description: c.description,
      difficulty: c.difficulty,
      starterCode: c.starterCode as Record<string, string>,
      hints: c.hints,
      order: c.order,
      testCases: c.testCases.map((tc) => ({
        id: tc.id,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        isHidden: tc.isHidden,
        order: tc.order,
        explanation: tc.explanation,
      })),
      userSubmission: submissionsMap.get(c.id) ?? null,
    }));
  }

  async runChallengeCode(
    userId: string,
    challengeId: string,
    language: string,
    code: string,
  ): Promise<{
    results: Array<{
      passed: boolean;
      input: string;
      expected: string;
      actual: string;
      error?: string;
    }>;
    testCasesPassed: number;
    total: number;
  }> {
    const challenge = await this.prisma.learnChallenge.findUnique({
      where: { id: challengeId },
      include: {
        testCases: { where: { isHidden: false }, orderBy: { order: 'asc' } },
      },
    });
    if (!challenge) throw new NotFoundException('Challenge not found');

    // Use Piston API
    const results = await this.executeAgainstTestCases(
      code,
      language,
      challenge.testCases,
    );
    const passed = results.filter((r) => r.passed).length;

    // Save as a run (not submission)
    await this.prisma.learnChallengeSubmission.create({
      data: {
        userId,
        challengeId,
        language,
        code,
        status: passed === results.length ? 'ACCEPTED' : 'WRONG_ANSWER',
        testCasesPassed: passed,
        totalTestCases: results.length,
        results: results as object[],
        isSubmission: false,
      },
    });

    return { results, testCasesPassed: passed, total: results.length };
  }

  async submitChallengeCode(
    userId: string,
    challengeId: string,
    language: string,
    code: string,
  ): Promise<{
    status: string;
    testCasesPassed: number;
    total: number;
    xpAwarded: number;
    isFirstSolve: boolean;
    results: unknown[];
  }> {
    const challenge = await this.prisma.learnChallenge.findUnique({
      where: { id: challengeId },
      include: { testCases: { orderBy: { order: 'asc' } } },
    });
    if (!challenge) throw new NotFoundException('Challenge not found');

    const results = await this.executeAgainstTestCases(
      code,
      language,
      challenge.testCases,
    );
    const passed = results.filter((r) => r.passed).length;
    const total = results.length;
    const status = passed === total ? 'ACCEPTED' : 'WRONG_ANSWER';

    // Check if this is first solve
    const prevAccepted = await this.prisma.learnChallengeSubmission.findFirst({
      where: { userId, challengeId, status: 'ACCEPTED', isSubmission: true },
    });
    const isFirstSolve = !prevAccepted && status === 'ACCEPTED';

    // XP: 30 for easy, 50 for medium, 80 for hard, only on first solve
    const xpMap: Record<string, number> = { easy: 30, medium: 50, hard: 80 };
    const xpAwarded = isFirstSolve ? (xpMap[challenge.difficulty] ?? 30) : 0;

    await this.prisma.learnChallengeSubmission.create({
      data: {
        userId,
        challengeId,
        language,
        code,
        status,
        testCasesPassed: passed,
        totalTestCases: total,
        results: results as object[],
        isSubmission: true,
        xpAwarded,
      },
    });

    if (isFirstSolve) {
      // Award XP and update leaderboard
      await this.awardXp(userId, xpAwarded, challenge.topicSlug);
      await this.refreshLeaderboard(userId);
      await this.checkAchievements(userId);
      runInBackground(this.tickGlobalStreak(userId), 'tickGlobalStreak', {
        logger: this.logger,
      });
    }

    return {
      status,
      testCasesPassed: passed,
      total,
      xpAwarded,
      isFirstSolve,
      results: results.map((r) => ({
        ...r,
        expected: r.passed ? r.expected : r.expected,
      })),
    };
  }

  private async executeAgainstTestCases(
    code: string,
    language: string,
    testCases: Array<{
      input: string;
      expectedOutput: string;
      isHidden: boolean;
    }>,
  ): Promise<
    Array<{
      passed: boolean;
      input: string;
      expected: string;
      actual: string;
      isHidden: boolean;
      error?: string;
    }>
  > {
    const PISTON_URL = 'https://emkc.org/api/v2/piston';
    const langMap: Record<string, { language: string; version: string }> = {
      javascript: { language: 'javascript', version: '18.15.0' },
      typescript: { language: 'typescript', version: '5.0.3' },
      python: { language: 'python', version: '3.10.0' },
      java: { language: 'java', version: '15.0.2' },
      cpp: { language: 'c++', version: '10.2.0' },
      go: { language: 'go', version: '1.16.2' },
    };
    const pistonLang = langMap[language] ?? langMap['javascript'];

    const results: Array<{
      passed: boolean;
      input: string;
      expected: string;
      actual: string;
      isHidden: boolean;
      error?: string;
    }> = [];

    for (const tc of testCases) {
      try {
        const wrappedCode = this.wrapCodeWithInput(code, language, tc.input);
        const resp = await fetch(`${PISTON_URL}/execute`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language: pistonLang.language,
            version: pistonLang.version,
            files: [{ content: wrappedCode }],
            stdin: tc.input,
          }),
        });
        const data = (await resp.json()) as {
          run?: { output?: string; stderr?: string };
        };
        const output = (data.run?.output ?? '').trim();
        const passed = output === tc.expectedOutput.trim();
        results.push({
          passed,
          input: tc.isHidden ? '(hidden)' : tc.input,
          expected: tc.isHidden ? '(hidden)' : tc.expectedOutput,
          actual: tc.isHidden ? (passed ? '✓' : '✗') : output,
          isHidden: tc.isHidden,
        });
      } catch {
        results.push({
          passed: false,
          input: tc.isHidden ? '(hidden)' : tc.input,
          expected: tc.expectedOutput,
          actual: '',
          isHidden: tc.isHidden,
          error: 'Execution error',
        });
      }
    }
    return results;
  }

  private wrapCodeWithInput(
    code: string,
    _language: string,
    _input: string,
  ): string {
    // For learn challenges, code is self-contained — just run it
    // The test cases describe what to call and expected output
    // We wrap the code with a call statement
    return code;
  }

  // ─── QUIZZES ───────────────────────────────────────────────────────

  async getQuizForTopic(
    topicSlug: string,
    phase: number,
    userId: string,
  ): Promise<QuizWithQuestions | null> {
    const quiz = await this.prisma.learnQuiz.findFirst({
      where: { topicSlug, phase, isActive: true },
      include: { questions: { orderBy: { order: 'asc' } } },
    });
    if (!quiz) return null;

    const attempt = await this.prisma.learnQuizAttempt.findFirst({
      where: { userId, quizId: quiz.id },
      orderBy: { completedAt: 'desc' },
    });

    return {
      id: quiz.id,
      topicSlug: quiz.topicSlug,
      phase: quiz.phase,
      questions: quiz.questions.map((q) => ({
        id: q.id,
        question: q.question,
        type: q.type,
        options: q.options as string[],
        codeSnippet: q.codeSnippet,
        order: q.order,
      })),
      userAttempt: attempt
        ? {
            score: attempt.score,
            total: attempt.total,
            answers: attempt.answers as Record<string, string>,
          }
        : null,
    };
  }

  async submitQuizAnswers(
    userId: string,
    quizId: string,
    answers: Record<string, string>,
  ): Promise<{
    score: number;
    total: number;
    xpAwarded: number;
    results: Array<{
      questionId: string;
      correct: boolean;
      correctAnswer: string;
      explanation: string;
    }>;
  }> {
    const quiz = await this.prisma.learnQuiz.findUnique({
      where: { id: quizId },
      include: { questions: true },
    });
    if (!quiz) throw new NotFoundException('Quiz not found');

    let score = 0;
    const results = quiz.questions.map((q) => {
      const userAnswer = answers[q.id];
      const correct = userAnswer === q.correctAnswer;
      if (correct) score++;
      return {
        questionId: q.id,
        correct,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      };
    });

    const total = quiz.questions.length;
    const xpAwarded = score * 5; // 5 XP per correct answer

    await this.prisma.learnQuizAttempt.create({
      data: {
        userId,
        quizId,
        answers: answers as object,
        score,
        total,
        xpAwarded,
      },
    });

    if (xpAwarded > 0) {
      await this.awardXp(userId, xpAwarded, quiz.topicSlug);
    }

    // Update leaderboard quiz stats
    await this.updateQuizStats(userId, quiz.topicSlug, score, total);
    await this.checkAchievements(userId);
    runInBackground(this.tickGlobalStreak(userId), 'tickGlobalStreak', {
      logger: this.logger,
    });

    return { score, total, xpAwarded, results };
  }

  // ─── SPACED REPETITION ─────────────────────────────────────────────

  async getDueReviews(
    userId: string,
    category?: string,
  ): Promise<
    Array<{
      topicSlug: string;
      masteryLevel: string;
      nextReviewAt: Date | null;
      daysDue: number;
    }>
  > {
    try {
      const now = new Date();
      const where: Record<string, unknown> = {
        userId,
        nextReviewAt: { lte: now },
      };

      const masteries = await this.prisma.topicMastery.findMany({
        where,
        orderBy: { nextReviewAt: 'asc' },
        take: 20,
      });

      // Filter by category if provided
      const filtered = category
        ? await Promise.all(
            masteries.map(async (m) => {
              const topic = await this.prisma.learnTopic.findUnique({
                where: { slug: m.topicSlug },
                select: { category: true },
              });
              return topic?.category === category ? m : null;
            }),
          ).then((r) => r.filter(Boolean) as typeof masteries)
        : masteries;

      return filtered.map((m) => ({
        topicSlug: m.topicSlug,
        masteryLevel: m.masteryLevel,
        nextReviewAt: m.nextReviewAt,
        daysDue: m.nextReviewAt
          ? Math.floor((now.getTime() - m.nextReviewAt.getTime()) / 86400000)
          : 0,
      }));
    } catch (err) {
      this.logger.warn(`getDueReviews failed: ${err}`);
      return [];
    }
  }

  async submitReview(
    userId: string,
    topicSlug: string,
    quality: number,
  ): Promise<{ masteryLevel: string; nextReviewAt: Date; xpAwarded: number }> {
    // quality 1-5
    const existing = await this.prisma.topicMastery.findUnique({
      where: { userId_topicSlug: { userId, topicSlug } },
    });

    const ef = existing?.easeFactor ?? 2.5;
    const interval = existing?.interval ?? 1;
    const reviewCount = existing?.reviewCount ?? 0;
    const correctCount = existing?.correctCount ?? 0;

    const { ef: newEf, interval: newInterval } = sm2(
      ef,
      interval,
      reviewCount,
      quality,
    );
    const nextReviewAt = new Date(
      Date.now() + newInterval * 24 * 60 * 60 * 1000,
    );

    const newReviewCount = reviewCount + 1;
    const newCorrectCount = quality >= 3 ? correctCount + 1 : correctCount;

    // Mastery progression
    let masteryLevel = 'LEARNED';
    if (newReviewCount >= 3 && newCorrectCount / newReviewCount >= 0.8) {
      masteryLevel = 'MASTERED';
    } else if (newReviewCount >= 1 && quality >= 3) {
      masteryLevel = 'REVIEWED';
    }

    await this.prisma.topicMastery.upsert({
      where: { userId_topicSlug: { userId, topicSlug } },
      create: {
        userId,
        topicSlug,
        masteryLevel,
        easeFactor: newEf,
        interval: newInterval,
        reviewCount: newReviewCount,
        correctCount: newCorrectCount,
        lastReviewedAt: new Date(),
        nextReviewAt,
      },
      update: {
        masteryLevel,
        easeFactor: newEf,
        interval: newInterval,
        reviewCount: newReviewCount,
        correctCount: newCorrectCount,
        lastReviewedAt: new Date(),
        nextReviewAt,
      },
    });

    const xpAwarded = quality >= 4 ? 15 : quality >= 3 ? 10 : 5;
    await this.awardXp(userId, xpAwarded, topicSlug);

    if (masteryLevel === 'MASTERED') {
      await this.refreshLeaderboard(userId);
    }
    await this.checkAchievements(userId);

    return { masteryLevel, nextReviewAt, xpAwarded };
  }

  async getTopicMasteries(userId: string): Promise<
    Record<
      string,
      {
        masteryLevel: string;
        nextReviewAt: Date | null;
        reviewCount: number;
        needsRefresh: boolean;
      }
    >
  > {
    const masteries = await this.prisma.topicMastery.findMany({
      where: { userId },
    });
    const map: Record<
      string,
      {
        masteryLevel: string;
        nextReviewAt: Date | null;
        reviewCount: number;
        needsRefresh: boolean;
      }
    > = {};
    for (const m of masteries) {
      map[m.topicSlug] = {
        masteryLevel: m.masteryLevel,
        nextReviewAt: m.nextReviewAt,
        reviewCount: m.reviewCount,
        needsRefresh: this.needsRefresh(m.masteryLevel, m.lastReviewedAt),
      };
    }
    return map;
  }

  // ─── LEADERBOARD ───────────────────────────────────────────────────

  /**
   * Weighted leaderboard score. Rewards demonstrated skill over raw volume:
   * solved challenges and mastered reviews count for more than topic
   * completions, which count for more than quiz questions, plus a capped
   * streak bonus for consistency. Replaces ranking by raw XP.
   */
  private leaderboardScore(r: {
    challengesSolved: number;
    reviewsMastered: number;
    topicsCompleted: number;
    quizCorrect: number;
    currentStreak: number;
  }): number {
    return (
      r.challengesSolved * 100 +
      r.reviewsMastered * 60 +
      r.topicsCompleted * 40 +
      r.quizCorrect * 5 +
      Math.min(r.currentStreak, 30) * 10
    );
  }

  async getLearnLeaderboard(category?: string): Promise<
    Array<{
      rank: number;
      userId: string;
      name: string;
      totalXp: number;
      topicsCompleted: number;
      challengesSolved: number;
      currentStreak: number;
      quizAccuracy: number;
      score: number;
    }>
  > {
    try {
      const cat = toCategory(category ?? 'SYSTEM_DESIGN');
      // Fetch a broad candidate set by XP (correlated with the weighted score),
      // then re-rank by the weighted score and take the top 50.
      const rows = await this.prisma.learnLeaderboard.findMany({
        where: { category: cat },
        orderBy: { totalXp: 'desc' },
        take: 200,
        include: { user: { select: { name: true } } },
      });

      return (rows as Array<(typeof rows)[0] & { user: { name: string } }>)
        .map((r) => ({
          userId: r.userId,
          name: r.user?.name ?? 'Anonymous',
          totalXp: r.totalXp,
          topicsCompleted: r.topicsCompleted,
          challengesSolved: r.challengesSolved,
          currentStreak: r.currentStreak,
          quizAccuracy: r.quizAccuracy,
          score: this.leaderboardScore(r),
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 50)
        .map((r, i) => ({ rank: i + 1, ...r }));
    } catch (err) {
      this.logger.warn(`getLearnLeaderboard failed: ${err}`);
      return [];
    }
  }

  async getUserLeaderboardEntry(userId: string, category?: string) {
    try {
      const cat = toCategory(category ?? 'SYSTEM_DESIGN');
      const entry = await this.prisma.learnLeaderboard.findUnique({
        where: { userId_category: { userId, category: cat } },
      });

      if (!entry) return null;

      // Rank by the weighted score: count entries in this category whose
      // weighted score is strictly higher than the user's.
      const myScore = this.leaderboardScore(entry);
      const others = await this.prisma.learnLeaderboard.findMany({
        where: { category: cat, userId: { not: userId } },
        select: {
          challengesSolved: true,
          reviewsMastered: true,
          topicsCompleted: true,
          quizCorrect: true,
          currentStreak: true,
        },
      });
      const ahead = others.filter(
        (o) => this.leaderboardScore(o) > myScore,
      ).length;

      return { ...entry, rank: ahead + 1, score: myScore };
    } catch (err) {
      this.logger.warn(`getUserLeaderboardEntry failed: ${err}`);
      return null;
    }
  }

  // ─── ACHIEVEMENTS ──────────────────────────────────────────────────

  async getAchievements(userId: string): Promise<AchievementWithStatus[]> {
    try {
      const [all, unlocked] = await Promise.all([
        this.prisma.achievement.findMany({
          orderBy: [{ category: 'asc' }, { xpReward: 'asc' }],
        }),
        this.prisma.achievementUnlock.findMany({
          where: { userId },
          include: { achievement: true },
        }),
      ]);
      const unlockedMap = new Map(
        unlocked.map((u) => [u.achievementId, u.unlockedAt]),
      );

      return all.map((a) => ({
        id: a.id,
        slug: a.slug,
        title: a.title,
        description: a.description,
        icon: a.icon,
        category: a.category,
        xpReward: a.xpReward,
        unlocked: unlockedMap.has(a.id),
        unlockedAt: unlockedMap.get(a.id),
      }));
    } catch (err) {
      this.logger.warn(`getAchievements failed: ${err}`);
      return [];
    }
  }

  async checkAchievements(userId: string): Promise<AchievementWithStatus[]> {
    const newlyUnlocked: AchievementWithStatus[] = [];

    // Gather all stats
    const [profiles, _leaderboards, challenges, quizAttempts, _unlocked] =
      await Promise.all([
        this.prisma.learnerProfile.findMany({ where: { userId } }),
        this.prisma.learnLeaderboard.findMany({ where: { userId } }),
        this.prisma.learnChallengeSubmission.findMany({
          where: { userId, isSubmission: true, status: 'ACCEPTED' },
          distinct: ['challengeId'],
        }),
        this.prisma.learnQuizAttempt.findMany({ where: { userId } }),
        this.prisma.achievementUnlock.findMany({
          where: { userId },
          select: { achievementId: true },
        }),
      ]);

    const unlockedSlugs = new Set(
      (
        await this.prisma.achievementUnlock.findMany({
          where: { userId },
          include: { achievement: true },
        })
      ).map((u) => u.achievement.slug),
    );
    const totalTopics = profiles.reduce(
      (s, p) => s + p.completedTopics.length,
      0,
    );
    const totalXp = profiles.reduce((s, p) => s + p.xp, 0);
    const totalChallenges = challenges.length;
    const maxStreak = Math.max(0, ...profiles.map((p) => p.longestStreak));
    const totalQuizCorrect = quizAttempts.reduce((s, a) => s + a.score, 0);
    const totalQuizTotal = quizAttempts.reduce((s, a) => s + a.total, 0);
    const quizAccuracy =
      totalQuizTotal > 0 ? (totalQuizCorrect / totalQuizTotal) * 100 : 0;
    const masteries = await this.prisma.topicMastery.findMany({
      where: { userId },
    });
    const goldMasteries = masteries.filter(
      (m) => m.masteryLevel === 'MASTERED',
    ).length;
    const silverMasteries = masteries.filter(
      (m) => m.masteryLevel === 'REVIEWED' || m.masteryLevel === 'MASTERED',
    ).length;
    const totalReviews = masteries.reduce((s, m) => s + m.reviewCount, 0);
    // Granular signals
    const deepDivesCompleted = profiles.reduce(
      (s, p) => s + (p.deepDiveCompletedTopics?.length ?? 0),
      0,
    );
    const topicsThisWeek = masteries.filter(
      (m) => new Date(m.createdAt).getTime() >= Date.now() - 7 * 86400000,
    ).length;

    const conditions: Record<string, boolean> = {
      'first-steps': totalTopics >= 1,
      'topic-5': totalTopics >= 5,
      'topic-10': totalTopics >= 10,
      'topic-20': totalTopics >= 20,
      'topic-50': totalTopics >= 50,
      'category-champion': profiles.some(() => {
        // Will check after topic counts by category
        return false; // simplified — handled separately
      }),
      'first-solve': totalChallenges >= 1,
      'challenge-5': totalChallenges >= 5,
      'challenge-20': totalChallenges >= 20,
      'challenge-50': totalChallenges >= 50,
      'streak-3': maxStreak >= 3,
      'streak-7': maxStreak >= 7,
      'streak-14': maxStreak >= 14,
      'streak-30': maxStreak >= 30,
      'quiz-first': quizAttempts.length >= 1,
      'quiz-master': totalQuizTotal >= 20 && quizAccuracy >= 90,
      'mastery-silver': silverMasteries >= 5,
      'mastery-gold': goldMasteries >= 5,
      'first-review': totalReviews >= 1,
      'review-regular': totalReviews >= 10,
      'deep-diver': deepDivesCompleted >= 1,
      'sprint-week': topicsThisWeek >= 5,
      'xp-1000': totalXp >= 1000,
      'xp-5000': totalXp >= 5000,
    };

    const achievements = await this.prisma.achievement.findMany({
      where: { slug: { in: Object.keys(conditions) } },
    });

    for (const ach of achievements) {
      if (conditions[ach.slug] && !unlockedSlugs.has(ach.slug)) {
        await this.prisma.achievementUnlock.create({
          data: { userId, achievementId: ach.id },
        });
        newlyUnlocked.push({
          id: ach.id,
          slug: ach.slug,
          title: ach.title,
          description: ach.description,
          icon: ach.icon,
          category: ach.category,
          xpReward: ach.xpReward,
          unlocked: true,
          unlockedAt: new Date(),
        });
        // Award XP for achievement if it has xpReward
        if (ach.xpReward > 0) {
          await this.awardXpDirect(userId, ach.xpReward);
        }
        // Notify user about unlocked achievement
        const achUser = await this.prisma.user.findUnique({
          where: { id: userId },
          select: { email: true, name: true },
        });
        if (achUser) {
          runInBackground(
            this.mailService.sendAchievementUnlockedEmail(
              achUser.email,
              achUser.name,
              ach.title,
              ach.description,
            ),
            'mail.sendAchievementUnlockedEmail',
            { logger: this.logger },
          );
        }
      }
    }

    return newlyUnlocked;
  }

  private async awardXpForCategory(
    userId: string,
    xp: number,
    category: LearnCategory,
  ): Promise<void> {
    await this.prisma.learnerProfile.updateMany({
      where: { userId, category },
      data: { xp: { increment: xp } },
    });
  }

  // ─── STREAK MANAGEMENT ─────────────────────────────────────────────

  async updateStreak(
    userId: string,
    category: string,
  ): Promise<{
    currentStreak: number;
    longestStreak: number;
    isNewDay: boolean;
  }> {
    const cat = toCategory(category);
    const profile = await this.prisma.learnerProfile.findUnique({
      where: { userId_category: { userId, category: cat } },
    });
    if (!profile)
      return { currentStreak: 0, longestStreak: 0, isNewDay: false };

    const now = new Date();
    const last = profile.lastActivityAt;
    const todayStr = now.toISOString().split('T')[0];
    const lastStr = last?.toISOString().split('T')[0];

    let { currentStreak, longestStreak } = profile;
    let isNewDay = false;

    if (lastStr !== todayStr) {
      isNewDay = true;
      const yesterdayStr = new Date(now.getTime() - 86400000)
        .toISOString()
        .split('T')[0];
      if (lastStr === yesterdayStr) {
        // Consecutive day
        currentStreak += 1;
      } else if (!last) {
        currentStreak = 1;
      } else {
        // Streak broken
        currentStreak = 1;
      }
      longestStreak = Math.max(longestStreak, currentStreak);

      await this.prisma.learnerProfile.update({
        where: { userId_category: { userId, category: cat } },
        data: { currentStreak, longestStreak, lastActivityAt: now },
      });

      // Update leaderboard streak
      await this.prisma.learnLeaderboard.upsert({
        where: { userId_category: { userId, category: cat } },
        create: {
          userId,
          category: cat,
          currentStreak,
          longestStreak,
          lastActivityAt: now,
        },
        update: { currentStreak, longestStreak, lastActivityAt: now },
      });

      await this.checkAchievements(userId);
    }

    return { currentStreak, longestStreak, isNewDay };
  }

  // ─── GLOBAL DAILY STREAK (forgiving, cross-category, with freezes) ───

  /**
   * Tick the global daily streak. Called from ANY meaningful learning action
   * (topic complete, quiz pass, challenge solve, …). A single missed day is
   * auto-covered by a banked freeze (streak preserved); a longer gap resets.
   * Day boundaries are UTC, matching the per-category `updateStreak`.
   */
  async tickGlobalStreak(userId: string): Promise<{
    currentStreak: number;
    longestStreak: number;
    isNewDay: boolean;
    freezeApplied: boolean;
    freezesAvailable: number;
  }> {
    // Any active day also stamps the user's shared (study-buddy) streaks.
    runInBackground(
      this.studyBuddyService.tickSharedStreak(userId),
      'studyBuddy.tickSharedStreak',
      { logger: this.logger },
    );

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const existing = await this.prisma.userStreak.findUnique({
      where: { userId },
    });

    if (!existing) {
      const created = await this.prisma.userStreak.create({
        data: {
          userId,
          currentStreak: 1,
          longestStreak: 1,
          lastActiveDay: new Date(todayStr),
          freezesAvailable: 1,
        },
      });
      return {
        currentStreak: created.currentStreak,
        longestStreak: created.longestStreak,
        isNewDay: true,
        freezeApplied: false,
        freezesAvailable: created.freezesAvailable,
      };
    }

    const lastStr = existing.lastActiveDay?.toISOString().split('T')[0];
    if (lastStr === todayStr) {
      return {
        currentStreak: existing.currentStreak,
        longestStreak: existing.longestStreak,
        isNewDay: false,
        freezeApplied: false,
        freezesAvailable: existing.freezesAvailable,
      };
    }

    const yesterdayStr = new Date(now.getTime() - 86400000)
      .toISOString()
      .split('T')[0];
    let currentStreak = existing.currentStreak;
    let freezesAvailable = existing.freezesAvailable;
    let freezesUsedThisWeek = existing.freezesUsedThisWeek;
    let freezeApplied = false;

    if (!lastStr) {
      currentStreak = 1;
    } else if (lastStr === yesterdayStr) {
      currentStreak += 1;
    } else {
      // Gap of 2+ calendar days. How many full days were skipped?
      const missedDays =
        Math.round(
          (new Date(todayStr).getTime() - new Date(lastStr).getTime()) /
            86400000,
        ) - 1;
      if (missedDays === 1 && freezesAvailable > 0) {
        // Exactly one missed day and a freeze is banked → preserve & extend.
        freezesAvailable -= 1;
        freezesUsedThisWeek += 1;
        freezeApplied = true;
        currentStreak += 1;
      } else {
        currentStreak = 1;
      }
    }

    const longestStreak = Math.max(existing.longestStreak, currentStreak);
    await this.prisma.userStreak.update({
      where: { userId },
      data: {
        currentStreak,
        longestStreak,
        lastActiveDay: new Date(todayStr),
        freezesAvailable,
        freezesUsedThisWeek,
      },
    });

    return {
      currentStreak,
      longestStreak,
      isNewDay: true,
      freezeApplied,
      freezesAvailable,
    };
  }

  /** Read the global daily streak (zero-default if the user has none yet). */
  async getGlobalStreak(userId: string): Promise<{
    currentStreak: number;
    longestStreak: number;
    lastActiveDay: Date | null;
    freezesAvailable: number;
    activeToday: boolean;
  }> {
    const s = await this.prisma.userStreak.findUnique({ where: { userId } });
    const todayStr = new Date().toISOString().split('T')[0];
    return {
      currentStreak: s?.currentStreak ?? 0,
      longestStreak: s?.longestStreak ?? 0,
      lastActiveDay: s?.lastActiveDay ?? null,
      freezesAvailable: s?.freezesAvailable ?? 0,
      activeToday: s?.lastActiveDay?.toISOString().split('T')[0] === todayStr,
    };
  }

  /** Weekly: regenerate one freeze per user (capped) and reset the weekly counter. */
  async regenerateFreezes(): Promise<number> {
    const res = await this.prisma.$executeRaw`
      UPDATE "UserStreak"
      SET "freezesAvailable" = LEAST("freezesAvailable" + 1, ${MAX_STREAK_FREEZES}),
          "freezesUsedThisWeek" = 0,
          "updatedAt" = NOW()
    `;
    this.logger.log(`Regenerated streak freezes for ${res} user(s).`);
    return res;
  }

  // ─── MASTERY DECAY ───────────────────────────────────────────────────

  /**
   * Nightly: a MASTERED topic untouched for MASTERY_DECAY_DAYS gently drops to
   * REVIEWED and its review is pulled due now, so it resurfaces as "time to
   * refresh" (also feeds the existing reminder email). Honest, not punitive.
   */
  async applyMasteryDecay(): Promise<number> {
    const cutoff = new Date(Date.now() - MASTERY_DECAY_DAYS * 86400000);
    const now = new Date();
    const res = await this.prisma.topicMastery.updateMany({
      where: { masteryLevel: 'MASTERED', lastReviewedAt: { lt: cutoff } },
      data: { masteryLevel: 'REVIEWED', nextReviewAt: now },
    });
    if (res.count > 0) {
      this.logger.log(`Mastery decay: ${res.count} topic(s) → REVIEWED.`);
    }
    return res.count;
  }

  /** True when a MASTERED row has gone stale (past the decay window). */
  private needsRefresh(
    masteryLevel: string,
    lastReviewedAt: Date | null,
  ): boolean {
    if (masteryLevel !== 'MASTERED' || !lastReviewedAt) return false;
    return (
      Date.now() - lastReviewedAt.getTime() > MASTERY_DECAY_DAYS * 86400000
    );
  }

  // ─── ANALYTICS ─────────────────────────────────────────────────────

  async getAnalytics(userId: string): Promise<{
    totalXp: number;
    totalTopicsCompleted: number;
    totalChallengesSolved: number;
    quizAccuracy: number;
    categoryBreakdown: Array<{
      category: string;
      xp: number;
      topicsCompleted: number;
      totalTopics: number;
      percentComplete: number;
    }>;
    weeklyActivity: Array<{
      date: string;
      topicsCompleted: number;
      xpEarned: number;
    }>;
    velocity: { topicsThisWeek: number; topicsLastWeek: number };
    learningGaps: Array<{
      category: string;
      percentComplete: number;
      topicsCompleted: number;
      totalTopics: number;
    }>;
    reviewsDue: number;
    masteryBreakdown: { learned: number; reviewed: number; mastered: number };
  }> {
    const empty = {
      totalXp: 0,
      totalTopicsCompleted: 0,
      totalChallengesSolved: 0,
      quizAccuracy: 0,
      categoryBreakdown: LEARN_CATEGORY_SLUGS.map((cat) => ({
        category: cat,
        xp: 0,
        topicsCompleted: 0,
        totalTopics: 0,
        percentComplete: 0,
      })),
      weeklyActivity: Array.from({ length: 7 }, (_, i) => ({
        date: new Date(Date.now() - (6 - i) * 86400000)
          .toISOString()
          .split('T')[0],
        topicsCompleted: 0,
        xpEarned: 0,
      })),
      velocity: { topicsThisWeek: 0, topicsLastWeek: 0 },
      learningGaps: [],
      reviewsDue: 0,
      masteryBreakdown: { learned: 0, reviewed: 0, mastered: 0 },
    };

    try {
      const [profiles, challenges, quizAttempts, dueReviews, masteries] =
        await Promise.all([
          this.prisma.learnerProfile.findMany({ where: { userId } }),
          this.prisma.learnChallengeSubmission.findMany({
            where: { userId, isSubmission: true, status: 'ACCEPTED' },
            distinct: ['challengeId'],
          }),
          this.prisma.learnQuizAttempt.findMany({ where: { userId } }),
          this.getDueReviews(userId),
          this.prisma.topicMastery.findMany({ where: { userId } }),
        ]);

      const totalXp = profiles.reduce((s, p) => s + p.xp, 0);
      const totalTopicsCompleted = profiles.reduce(
        (s, p) => s + p.completedTopics.length,
        0,
      );
      const totalChallengesSolved = challenges.length;
      const totalQuizCorrect = quizAttempts.reduce((s, a) => s + a.score, 0);
      const totalQuizTotal = quizAttempts.reduce((s, a) => s + a.total, 0);
      const quizAccuracy =
        totalQuizTotal > 0
          ? Math.round((totalQuizCorrect / totalQuizTotal) * 100)
          : 0;

      // Category breakdown
      const categoryBreakdown = await Promise.all(
        LEARN_CATEGORY_SLUGS.map(async (cat) => {
          const profile = profiles.find((p) => p.category === cat);
          const totalTopics = await this.prisma.learnTopic.count({
            where: { category: cat as LearnCategory, isActive: true },
          });
          const topicsCompleted = profile?.completedTopics.length ?? 0;
          return {
            category: cat,
            xp: profile?.xp ?? 0,
            topicsCompleted,
            totalTopics,
            percentComplete:
              totalTopics > 0
                ? Math.round((topicsCompleted / totalTopics) * 100)
                : 0,
          };
        }),
      );

      // Weekly activity (last 7 days) from real first-completion timestamps:
      // a LEARNED TopicMastery row is created when a topic is first completed.
      // XP is the app's standard topic-completion award (75) per completion.
      const TOPIC_COMPLETION_XP = 75;
      const dayKey = (d: Date) => d.toISOString().split('T')[0];
      const masteryDayCounts = new Map<string, number>();
      for (const m of masteries) {
        masteryDayCounts.set(
          dayKey(new Date(m.createdAt)),
          (masteryDayCounts.get(dayKey(new Date(m.createdAt))) ?? 0) + 1,
        );
      }
      const weeklyActivity = Array.from({ length: 7 }, (_, i) => {
        const key = dayKey(new Date(Date.now() - (6 - i) * 86400000));
        const topicsCompleted = masteryDayCounts.get(key) ?? 0;
        return {
          date: key,
          topicsCompleted,
          xpEarned: topicsCompleted * TOPIC_COMPLETION_XP,
        };
      });

      // Velocity: topics completed in the last 7 days vs the prior 7 days.
      const now = Date.now();
      const within = (
        m: { createdAt: Date },
        fromDaysAgo: number,
        toDaysAgo: number,
      ) => {
        const t = new Date(m.createdAt).getTime();
        return (
          t >= now - fromDaysAgo * 86400000 && t < now - toDaysAgo * 86400000
        );
      };
      const velocity = {
        topicsThisWeek: masteries.filter((m) => within(m, 7, 0)).length,
        topicsLastWeek: masteries.filter((m) => within(m, 14, 7)).length,
      };

      const masteryBreakdown = {
        learned: masteries.filter((m) => m.masteryLevel === 'LEARNED').length,
        reviewed: masteries.filter((m) => m.masteryLevel === 'REVIEWED').length,
        mastered: masteries.filter((m) => m.masteryLevel === 'MASTERED').length,
      };

      // Learning gaps: categories the learner has started but is least far
      // through — the best places to focus next. Top 3 by lowest completion.
      const learningGaps = categoryBreakdown
        .filter((c) => c.topicsCompleted > 0 && c.percentComplete < 60)
        .sort((a, b) => a.percentComplete - b.percentComplete)
        .slice(0, 3)
        .map((c) => ({
          category: c.category,
          percentComplete: c.percentComplete,
          topicsCompleted: c.topicsCompleted,
          totalTopics: c.totalTopics,
        }));

      return {
        totalXp,
        totalTopicsCompleted,
        totalChallengesSolved,
        quizAccuracy,
        categoryBreakdown,
        weeklyActivity,
        velocity,
        learningGaps,
        reviewsDue: dueReviews.length,
        masteryBreakdown,
      };
    } catch (err) {
      this.logger.warn(`getAnalytics failed: ${err}`);
      return empty;
    }
  }

  // ─── HELPERS ───────────────────────────────────────────────────────

  private async awardXp(
    userId: string,
    xp: number,
    topicSlug: string,
  ): Promise<void> {
    // Find category for topic
    const topic = await this.prisma.learnTopic.findUnique({
      where: { slug: topicSlug },
      select: { category: true },
    });
    const category = topic?.category ?? 'SYSTEM_DESIGN';

    await this.prisma.learnerProfile.updateMany({
      where: { userId, category },
      data: { xp: { increment: xp } },
    });
    runInBackground(
      this.leagueService.incrementWeeklyXp(userId, xp),
      'league.incrementWeeklyXp',
      { logger: this.logger },
    );
  }

  private async awardXpDirect(userId: string, xp: number): Promise<void> {
    await this.prisma.learnerProfile.updateMany({
      where: { userId },
      data: { xp: { increment: xp } },
    });
    runInBackground(
      this.leagueService.incrementWeeklyXp(userId, xp),
      'league.incrementWeeklyXp',
      { logger: this.logger },
    );
  }

  async refreshLeaderboard(userId: string): Promise<void> {
    const categories: LearnCategory[] = LEARN_CATEGORY_SLUGS as LearnCategory[];
    for (const category of categories) {
      const [profile, challengeSubs, quizAttempts, masteries] =
        await Promise.all([
          this.prisma.learnerProfile.findUnique({
            where: { userId_category: { userId, category } },
          }),
          this.prisma.learnChallengeSubmission.findMany({
            where: { userId, isSubmission: true, status: 'ACCEPTED' },
            distinct: ['challengeId'],
          }),
          this.prisma.learnQuizAttempt.findMany({ where: { userId } }),
          this.prisma.topicMastery.findMany({
            where: { userId, masteryLevel: 'MASTERED' },
          }),
        ]);

      const quizCorrect = quizAttempts.reduce((s, a) => s + a.score, 0);
      const quizTotal = quizAttempts.reduce((s, a) => s + a.total, 0);
      const quizAccuracy =
        quizTotal > 0 ? Math.round((quizCorrect / quizTotal) * 100) : 0;

      await this.prisma.learnLeaderboard.upsert({
        where: { userId_category: { userId, category } },
        create: {
          userId,
          category: category,
          totalXp: profile?.xp ?? 0,
          topicsCompleted: profile?.completedTopics.length ?? 0,
          challengesSolved: challengeSubs.length,
          quizAccuracy,
          quizAttempts: quizAttempts.length,
          quizCorrect,
          currentStreak: profile?.currentStreak ?? 0,
          longestStreak: profile?.longestStreak ?? 0,
          reviewsMastered: masteries.length,
        },
        update: {
          totalXp: profile?.xp ?? 0,
          topicsCompleted: profile?.completedTopics.length ?? 0,
          challengesSolved: challengeSubs.length,
          quizAccuracy,
          quizAttempts: quizAttempts.length,
          quizCorrect,
          currentStreak: profile?.currentStreak ?? 0,
          longestStreak: profile?.longestStreak ?? 0,
          reviewsMastered: masteries.length,
        },
      });
    }
  }

  private async updateQuizStats(
    userId: string,
    topicSlug: string,
    score: number,
    total: number,
  ): Promise<void> {
    const topic = await this.prisma.learnTopic.findUnique({
      where: { slug: topicSlug },
      select: { category: true },
    });
    const category: LearnCategory = topic?.category ?? 'SYSTEM_DESIGN';

    const existing = await this.prisma.learnLeaderboard.findUnique({
      where: { userId_category: { userId, category } },
    });
    const newCorrect = (existing?.quizCorrect ?? 0) + score;
    const newAttempts = (existing?.quizAttempts ?? 0) + total;
    const newAccuracy =
      newAttempts > 0 ? Math.round((newCorrect / newAttempts) * 100) : 0;

    await this.prisma.learnLeaderboard.upsert({
      where: { userId_category: { userId, category } },
      create: {
        userId,
        category,
        quizCorrect: newCorrect,
        quizAttempts: newAttempts,
        quizAccuracy: newAccuracy,
      },
      update: {
        quizCorrect: newCorrect,
        quizAttempts: newAttempts,
        quizAccuracy: newAccuracy,
      },
    });
  }
}
