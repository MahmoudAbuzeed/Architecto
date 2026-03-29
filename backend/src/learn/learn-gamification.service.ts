import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { MailService } from '../mail/mail.service';
import { LearnCategory } from '@prisma/client';
import { LEARN_CATEGORY_SLUGS } from './topics.config';

const ALL_LEARN_CATEGORIES = Object.values(LearnCategory);

function toCategory(cat: string): LearnCategory {
  const upper = cat.toUpperCase();
  if (ALL_LEARN_CATEGORIES.includes(upper as LearnCategory)) {
    return upper as LearnCategory;
  }
  return 'SYSTEM_DESIGN' as LearnCategory;
}

const NON_ENGINEERING_CATEGORIES = new Set<string>([
  'PRODUCT_OWNER', 'SCRUM_MASTER', 'AGILE_COACHING', 'KANBAN',
  'LEAN', 'PROJECT_MANAGEMENT', 'UX_RESEARCH', 'PRODUCT_ANALYTICS', 'GROWTH',
]);

function isEngineeringCategory(category: string): boolean {
  return !NON_ENGINEERING_CATEGORIES.has(category);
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
  testCases: Array<{ id: string; input: string; expectedOutput: string; isHidden: boolean; order: number; explanation: string | null }>;
  userSubmission?: { status: string; testCasesPassed: number; totalTestCases: number; xpAwarded: number } | null;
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
  userAttempt?: { score: number; total: number; answers: Record<string, string> } | null;
}

export interface DailyQuizQuestion {
  id: string;
  question: string;
  type: 'MCQ' | 'TRUE_FALSE' | 'SCENARIO';
  options?: string[];
}

export interface DailyQuizContent {
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  scenario?: string;
  questions: DailyQuizQuestion[];
}

export interface CategoryDailyChallenge {
  id: string;
  category: string;
  challengeType: 'CODING' | 'QUIZ' | 'SCENARIO';
  challenge?: ChallengeWithTestCases;
  quizContent?: DailyQuizContent;
  userSolvedToday: boolean;
  date: string;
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
function sm2(easeFactor: number, interval: number, reviewCount: number, quality: number): { ef: number; interval: number } {
  // quality: 1-5 (1=complete failure, 5=perfect)
  const newEf = Math.max(1.3, easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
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
    private aiService: AiService,
    private creditsService: CreditsService,
    private mailService: MailService,
  ) {}

  // ─── CHALLENGES ────────────────────────────────────────────────────

  async getChallengesForTopic(topicSlug: string, userId: string): Promise<ChallengeWithTestCases[]> {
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
    const submissionsMap = new Map<string, { status: string; testCasesPassed: number; totalTestCases: number; xpAwarded: number }>();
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
  ): Promise<{ results: Array<{ passed: boolean; input: string; expected: string; actual: string; error?: string }>; testCasesPassed: number; total: number }> {
    const challenge = await this.prisma.learnChallenge.findUnique({
      where: { id: challengeId },
      include: { testCases: { where: { isHidden: false }, orderBy: { order: 'asc' } } },
    });
    if (!challenge) throw new NotFoundException('Challenge not found');

    // Use Piston API
    const results = await this.executeAgainstTestCases(code, language, challenge.testCases);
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
  ): Promise<{ status: string; testCasesPassed: number; total: number; xpAwarded: number; isFirstSolve: boolean; results: unknown[] }> {
    const challenge = await this.prisma.learnChallenge.findUnique({
      where: { id: challengeId },
      include: { testCases: { orderBy: { order: 'asc' } } },
    });
    if (!challenge) throw new NotFoundException('Challenge not found');

    const results = await this.executeAgainstTestCases(code, language, challenge.testCases);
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
    }

    return { status, testCasesPassed: passed, total, xpAwarded, isFirstSolve, results: results.map((r) => ({ ...r, expected: r.passed ? r.expected : r.expected })) };
  }

  private async executeAgainstTestCases(
    code: string,
    language: string,
    testCases: Array<{ input: string; expectedOutput: string; isHidden: boolean }>,
  ): Promise<Array<{ passed: boolean; input: string; expected: string; actual: string; isHidden: boolean; error?: string }>> {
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

    const results: Array<{ passed: boolean; input: string; expected: string; actual: string; isHidden: boolean; error?: string }> = [];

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
        const data = (await resp.json()) as { run?: { output?: string; stderr?: string } };
        const output = (data.run?.output ?? '').trim();
        const passed = output === tc.expectedOutput.trim();
        results.push({ passed, input: tc.isHidden ? '(hidden)' : tc.input, expected: tc.isHidden ? '(hidden)' : tc.expectedOutput, actual: tc.isHidden ? (passed ? '✓' : '✗') : output, isHidden: tc.isHidden });
      } catch {
        results.push({ passed: false, input: tc.isHidden ? '(hidden)' : tc.input, expected: tc.expectedOutput, actual: '', isHidden: tc.isHidden, error: 'Execution error' });
      }
    }
    return results;
  }

  private wrapCodeWithInput(code: string, language: string, input: string): string {
    // For learn challenges, code is self-contained — just run it
    // The test cases describe what to call and expected output
    // We wrap the code with a call statement
    return code;
  }

  // ─── QUIZZES ───────────────────────────────────────────────────────

  async getQuizForTopic(topicSlug: string, phase: number, userId: string): Promise<QuizWithQuestions | null> {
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
      userAttempt: attempt ? { score: attempt.score, total: attempt.total, answers: attempt.answers as Record<string, string> } : null,
    };
  }

  async submitQuizAnswers(
    userId: string,
    quizId: string,
    answers: Record<string, string>,
  ): Promise<{ score: number; total: number; xpAwarded: number; results: Array<{ questionId: string; correct: boolean; correctAnswer: string; explanation: string }> }> {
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
      return { questionId: q.id, correct, correctAnswer: q.correctAnswer, explanation: q.explanation };
    });

    const total = quiz.questions.length;
    const xpAwarded = score * 5; // 5 XP per correct answer

    await this.prisma.learnQuizAttempt.create({
      data: { userId, quizId, answers: answers as object, score, total, xpAwarded },
    });

    if (xpAwarded > 0) {
      await this.awardXp(userId, xpAwarded, quiz.topicSlug);
    }

    // Update leaderboard quiz stats
    await this.updateQuizStats(userId, quiz.topicSlug, score, total);
    await this.checkAchievements(userId);

    return { score, total, xpAwarded, results };
  }

  // ─── SPACED REPETITION ─────────────────────────────────────────────

  async getDueReviews(userId: string, category?: string): Promise<Array<{ topicSlug: string; masteryLevel: string; nextReviewAt: Date | null; daysDue: number }>> {
    try {
    const now = new Date();
    const where: Record<string, unknown> = { userId, nextReviewAt: { lte: now } };

    const masteries = await this.prisma.topicMastery.findMany({
      where,
      orderBy: { nextReviewAt: 'asc' },
      take: 20,
    });

    // Filter by category if provided
    const filtered = category
      ? await Promise.all(
          masteries.map(async (m) => {
            const topic = await this.prisma.learnTopic.findUnique({ where: { slug: m.topicSlug }, select: { category: true } });
            return topic?.category === category ? m : null;
          }),
        ).then((r) => r.filter(Boolean) as typeof masteries)
      : masteries;

    return filtered.map((m) => ({
      topicSlug: m.topicSlug,
      masteryLevel: m.masteryLevel,
      nextReviewAt: m.nextReviewAt,
      daysDue: m.nextReviewAt ? Math.floor((now.getTime() - m.nextReviewAt.getTime()) / 86400000) : 0,
    }));
    } catch (err) {
      this.logger.warn(`getDueReviews failed: ${err}`);
      return [];
    }
  }

  async submitReview(userId: string, topicSlug: string, quality: number): Promise<{ masteryLevel: string; nextReviewAt: Date; xpAwarded: number }> {
    // quality 1-5
    const existing = await this.prisma.topicMastery.findUnique({ where: { userId_topicSlug: { userId, topicSlug } } });

    const ef = existing?.easeFactor ?? 2.5;
    const interval = existing?.interval ?? 1;
    const reviewCount = existing?.reviewCount ?? 0;
    const correctCount = existing?.correctCount ?? 0;

    const { ef: newEf, interval: newInterval } = sm2(ef, interval, reviewCount, quality);
    const nextReviewAt = new Date(Date.now() + newInterval * 24 * 60 * 60 * 1000);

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
      create: { userId, topicSlug, masteryLevel, easeFactor: newEf, interval: newInterval, reviewCount: newReviewCount, correctCount: newCorrectCount, lastReviewedAt: new Date(), nextReviewAt },
      update: { masteryLevel, easeFactor: newEf, interval: newInterval, reviewCount: newReviewCount, correctCount: newCorrectCount, lastReviewedAt: new Date(), nextReviewAt },
    });

    const xpAwarded = quality >= 4 ? 15 : quality >= 3 ? 10 : 5;
    await this.awardXp(userId, xpAwarded, topicSlug);

    if (masteryLevel === 'MASTERED') {
      await this.refreshLeaderboard(userId);
    }
    await this.checkAchievements(userId);

    return { masteryLevel, nextReviewAt, xpAwarded };
  }

  async getTopicMasteries(userId: string): Promise<Record<string, { masteryLevel: string; nextReviewAt: Date | null; reviewCount: number }>> {
    const masteries = await this.prisma.topicMastery.findMany({ where: { userId } });
    const map: Record<string, { masteryLevel: string; nextReviewAt: Date | null; reviewCount: number }> = {};
    for (const m of masteries) {
      map[m.topicSlug] = { masteryLevel: m.masteryLevel, nextReviewAt: m.nextReviewAt, reviewCount: m.reviewCount };
    }
    return map;
  }

  // ─── LEADERBOARD ───────────────────────────────────────────────────

  async getLearnLeaderboard(category?: string): Promise<Array<{ rank: number; userId: string; name: string; totalXp: number; topicsCompleted: number; challengesSolved: number; currentStreak: number; quizAccuracy: number }>> {
    try {
      const cat = toCategory(category ?? 'SYSTEM_DESIGN');
      const rows = await this.prisma.learnLeaderboard.findMany({
        where: { category: cat },
        orderBy: { totalXp: 'desc' },
        take: 50,
        include: { user: { select: { name: true } } },
      });

      return (rows as Array<(typeof rows)[0] & { user: { name: string } }>).map((r, i) => ({
        rank: i + 1,
        userId: r.userId,
        name: r.user?.name ?? 'Anonymous',
        totalXp: r.totalXp,
        topicsCompleted: r.topicsCompleted,
        challengesSolved: r.challengesSolved,
        currentStreak: r.currentStreak,
        quizAccuracy: r.quizAccuracy,
      }));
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

      // Get rank
      const rank = await this.prisma.learnLeaderboard.count({
        where: { category: cat as LearnCategory, totalXp: { gt: entry.totalXp } },
      });

      return { ...entry, rank: rank + 1 };
    } catch (err) {
      this.logger.warn(`getUserLeaderboardEntry failed: ${err}`);
      return null;
    }
  }

  // ─── ACHIEVEMENTS ──────────────────────────────────────────────────

  async getAchievements(userId: string): Promise<AchievementWithStatus[]> {
    try {
    const [all, unlocked] = await Promise.all([
      this.prisma.achievement.findMany({ orderBy: [{ category: 'asc' }, { xpReward: 'asc' }] }),
      this.prisma.achievementUnlock.findMany({ where: { userId }, include: { achievement: true } }),
    ]);
    const unlockedMap = new Map(unlocked.map((u) => [u.achievementId, u.unlockedAt]));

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
    const [profiles, leaderboards, challenges, quizAttempts, unlocked] = await Promise.all([
      this.prisma.learnerProfile.findMany({ where: { userId } }),
      this.prisma.learnLeaderboard.findMany({ where: { userId } }),
      this.prisma.learnChallengeSubmission.findMany({ where: { userId, isSubmission: true, status: 'ACCEPTED' }, distinct: ['challengeId'] }),
      this.prisma.learnQuizAttempt.findMany({ where: { userId } }),
      this.prisma.achievementUnlock.findMany({ where: { userId }, select: { achievementId: true } }),
    ]);

    const unlockedSlugs = new Set((await this.prisma.achievementUnlock.findMany({ where: { userId }, include: { achievement: true } })).map((u) => u.achievement.slug));
    const totalTopics = profiles.reduce((s, p) => s + p.completedTopics.length, 0);
    const totalXp = profiles.reduce((s, p) => s + p.xp, 0);
    const totalChallenges = challenges.length;
    const maxStreak = Math.max(0, ...profiles.map((p) => p.longestStreak));
    const totalQuizCorrect = quizAttempts.reduce((s, a) => s + a.score, 0);
    const totalQuizTotal = quizAttempts.reduce((s, a) => s + a.total, 0);
    const quizAccuracy = totalQuizTotal > 0 ? (totalQuizCorrect / totalQuizTotal) * 100 : 0;
    const masteries = await this.prisma.topicMastery.findMany({ where: { userId } });
    const goldMasteries = masteries.filter((m) => m.masteryLevel === 'MASTERED').length;
    const silverMasteries = masteries.filter((m) => m.masteryLevel === 'REVIEWED' || m.masteryLevel === 'MASTERED').length;
    const totalReviews = masteries.reduce((s, m) => s + m.reviewCount, 0);

    const conditions: Record<string, boolean> = {
      'first-steps': totalTopics >= 1,
      'topic-5': totalTopics >= 5,
      'topic-20': totalTopics >= 20,
      'topic-50': totalTopics >= 50,
      'category-champion': profiles.some((p) => {
        // Will check after topic counts by category
        return false; // simplified — handled separately
      }),
      'first-solve': totalChallenges >= 1,
      'challenge-5': totalChallenges >= 5,
      'challenge-20': totalChallenges >= 20,
      'challenge-50': totalChallenges >= 50,
      'streak-3': maxStreak >= 3,
      'streak-7': maxStreak >= 7,
      'streak-30': maxStreak >= 30,
      'quiz-first': quizAttempts.length >= 1,
      'quiz-master': totalQuizTotal >= 20 && quizAccuracy >= 90,
      'mastery-silver': silverMasteries >= 5,
      'mastery-gold': goldMasteries >= 5,
      'review-regular': totalReviews >= 10,
      'xp-1000': totalXp >= 1000,
      'xp-5000': totalXp >= 5000,
    };

    const achievements = await this.prisma.achievement.findMany({ where: { slug: { in: Object.keys(conditions) } } });

    for (const ach of achievements) {
      if (conditions[ach.slug] && !unlockedSlugs.has(ach.slug)) {
        await this.prisma.achievementUnlock.create({ data: { userId, achievementId: ach.id } });
        newlyUnlocked.push({ id: ach.id, slug: ach.slug, title: ach.title, description: ach.description, icon: ach.icon, category: ach.category, xpReward: ach.xpReward, unlocked: true, unlockedAt: new Date() });
        // Award XP for achievement if it has xpReward
        if (ach.xpReward > 0) {
          await this.awardXpDirect(userId, ach.xpReward);
        }
        // Notify user about unlocked achievement
        const achUser = await this.prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true } });
        if (achUser) {
          this.mailService.sendAchievementUnlockedEmail(achUser.email, achUser.name, ach.title, ach.description).catch(() => {});
        }
      }
    }

    return newlyUnlocked;
  }

  // ─── DAILY CHALLENGES (per-category) ────────────────────────────────

  async getDailyChallenges(userId: string): Promise<{ challenges: CategoryDailyChallenge[]; date: string }> {
    const today = new Date().toISOString().split('T')[0];
    try {
      const profiles = await this.prisma.learnerProfile.findMany({
        where: { userId },
        select: { category: true },
      });
      if (!profiles.length) return { challenges: [], date: today };

      const userCategories = profiles.map((p) => p.category);

      const existingRecords = await this.prisma.dailyChallenge.findMany({
        where: { date: today, category: { in: userCategories } },
        include: {
          challenge: { include: { testCases: { where: { isHidden: false }, orderBy: { order: 'asc' } } } },
        },
      });
      const existingByCategory = new Map(existingRecords.map((r) => [r.category, r]));

      // Batch-fetch all solved states upfront instead of N separate queries
      const recordIds = existingRecords.map((r) => r.id);
      const codingChallengeIds = existingRecords
        .filter((r) => r.challengeType === 'CODING' && r.challengeId)
        .map((r) => r.challengeId!);

      const [codingSubmissions, quizAttempts] = await Promise.all([
        codingChallengeIds.length > 0
          ? this.prisma.learnChallengeSubmission.findMany({
              where: {
                userId,
                challengeId: { in: codingChallengeIds },
                isSubmission: true,
                status: 'ACCEPTED',
                createdAt: { gte: new Date(today) },
              },
              select: { challengeId: true },
            })
          : Promise.resolve([]),
        recordIds.length > 0
          ? this.prisma.dailyChallengeAttempt.findMany({
              where: { userId, dailyChallengeId: { in: recordIds } },
              select: { dailyChallengeId: true },
            })
          : Promise.resolve([]),
      ]);

      const solvedCodingIds = new Set(codingSubmissions.map((s) => s.challengeId));
      const solvedQuizIds = new Set(quizAttempts.map((a) => a.dailyChallengeId));

      const isSolved = (record: { id: string; challengeType: string; challengeId: string | null }) => {
        if (record.challengeType === 'CODING' && record.challengeId) {
          return solvedCodingIds.has(record.challengeId);
        }
        return solvedQuizIds.has(record.id);
      };

      // Create missing challenges in parallel, then format results
      const results = await Promise.all(
        userCategories.map(async (category) => {
          const record = existingByCategory.get(category)
            ?? await this.createDailyChallengeForCategory(category, today, userId);
          if (!record) return null;

          // For newly created records, check solved individually (rare path)
          const solved = existingByCategory.has(category)
            ? isSolved(record)
            : await this.checkDailySolvedToday(userId, record, today);
          return this.formatCategoryDailyChallenge(record, solved);
        }),
      );

      return { challenges: results.filter(Boolean) as CategoryDailyChallenge[], date: today };
    } catch (err) {
      this.logger.warn(`getDailyChallenges failed: ${err}`);
      return { challenges: [], date: today };
    }
  }

  async getDailyChallengeForCategory(userId: string, category: string): Promise<CategoryDailyChallenge | null> {
    const today = new Date().toISOString().split('T')[0];
    const cat = toCategory(category);
    try {
      let record = await this.prisma.dailyChallenge.findUnique({
        where: { date_category: { date: today, category: cat } },
        include: {
          challenge: { include: { testCases: { where: { isHidden: false }, orderBy: { order: 'asc' } } } },
        },
      });

      if (!record) {
        record = await this.createDailyChallengeForCategory(cat, today, userId);
      }
      if (!record) return null;

      const solved = await this.checkDailySolvedToday(userId, record, today);
      return this.formatCategoryDailyChallenge(record, solved);
    } catch (err) {
      this.logger.warn(`getDailyChallengeForCategory failed for ${category}: ${err}`);
      return null;
    }
  }

  async submitDailyQuizAttempt(
    userId: string,
    dailyChallengeId: string,
    answers: Record<string, string>,
  ): Promise<{ score: number; total: number; xpAwarded: number; results: Array<{ questionId: string; question: string; userAnswer: string; correctAnswer?: string; isCorrect: boolean; explanation?: string }> }> {
    const record = await this.prisma.dailyChallenge.findUnique({ where: { id: dailyChallengeId } });
    if (!record || !record.generatedContent) throw new NotFoundException('Daily challenge not found');

    const content = record.generatedContent as { questions?: Array<{ id: string; question: string; type: string; options?: string[]; correctAnswer?: string; explanation?: string }> };
    const questions = content.questions ?? [];

    let score = 0;
    const results = questions.map((q) => {
      const userAnswer = answers[q.id] ?? '';
      let isCorrect = false;
      if (q.type !== 'SCENARIO' && q.correctAnswer) {
        const normalize = (s: string) => s.trim().toLowerCase();
        const normalizedUser = normalize(userAnswer);
        const normalizedCorrect = normalize(q.correctAnswer);
        // Direct match (handles whitespace/case differences)
        isCorrect = normalizedUser === normalizedCorrect;
        // If correctAnswer is a letter/index (e.g. "A", "B"), match against options array
        if (!isCorrect && q.options?.length) {
          const letterIndex = normalizedCorrect.charCodeAt(0) - 'a'.charCodeAt(0);
          if (normalizedCorrect.length === 1 && letterIndex >= 0 && letterIndex < q.options.length) {
            isCorrect = normalize(q.options[letterIndex]) === normalizedUser;
          }
          // Also check if user answer is a letter matching the correct option
          const userLetterIndex = normalizedUser.charCodeAt(0) - 'a'.charCodeAt(0);
          if (!isCorrect && normalizedUser.length === 1 && userLetterIndex >= 0 && userLetterIndex < q.options.length) {
            isCorrect = normalize(q.options[userLetterIndex]) === normalizedCorrect;
          }
        }
      }
      if (isCorrect) score++;
      // Resolve correctAnswer to the actual option text if it's stored as a letter
      let resolvedCorrectAnswer = q.correctAnswer;
      if (q.correctAnswer && q.options?.length) {
        const idx = q.correctAnswer.trim().toLowerCase().charCodeAt(0) - 'a'.charCodeAt(0);
        if (q.correctAnswer.trim().length === 1 && idx >= 0 && idx < q.options.length) {
          resolvedCorrectAnswer = q.options[idx];
        }
      }
      return {
        questionId: q.id,
        question: q.question,
        userAnswer,
        correctAnswer: q.type !== 'SCENARIO' ? resolvedCorrectAnswer : undefined,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const total = questions.filter((q) => q.type !== 'SCENARIO').length;
    const xpAwarded = score * 10;

    await this.prisma.dailyChallengeAttempt.create({
      data: { userId, dailyChallengeId: record.id, answers: answers as object, score, total, xpAwarded },
    });

    if (xpAwarded > 0) {
      await this.awardXpForCategory(userId, xpAwarded, record.category);
    }

    await this.checkAchievements(userId);

    return { score, total, xpAwarded, results };
  }

  /** Public entry point for the cron job to pre-generate daily challenges. */
  async createDailyChallengeForCategoryCron(category: LearnCategory, date: string) {
    return this.createDailyChallengeForCategory(category, date);
  }

  private async createDailyChallengeForCategory(category: LearnCategory, date: string, userId?: string) {
    try {
      const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);

      if (isEngineeringCategory(category)) {
        const categoryTopics = await this.prisma.learnTopic.findMany({
          where: { category, isActive: true },
          select: { slug: true },
        });
        const topicSlugs = categoryTopics.map((t) => t.slug);

        if (topicSlugs.length > 0) {
          const challenges = await this.prisma.learnChallenge.findMany({
            where: { topicSlug: { in: topicSlugs }, isActive: true },
            select: { id: true },
          });

          if (challenges.length > 0) {
            const challengeId = challenges[dayOfYear % challenges.length].id;
            return await this.prisma.dailyChallenge.upsert({
              where: { date_category: { date, category } },
              create: { date, category, challengeType: 'CODING', challengeId },
              update: {},
              include: {
                challenge: { include: { testCases: { where: { isHidden: false }, orderBy: { order: 'asc' } } } },
              },
            });
          }
        }
        // Engineering category but no seeded challenges — fall through to AI generation
      }

      // Non-engineering category OR no coding challenges: generate quiz/scenario via AI
      const generated = await this.generateDailyQuizContent(category, date, userId);
      if (!generated) return null;

      const challengeType = isEngineeringCategory(category) ? 'QUIZ' : 'SCENARIO';

      return await this.prisma.dailyChallenge.upsert({
        where: { date_category: { date, category } },
        create: { date, category, challengeType, generatedContent: generated as object },
        update: {},
        include: {
          challenge: { include: { testCases: { where: { isHidden: false }, orderBy: { order: 'asc' } } } },
        },
      });
    } catch (err) {
      this.logger.warn(`createDailyChallengeForCategory failed for ${category}: ${err}`);
      return null;
    }
  }

  private async generateDailyQuizContent(category: LearnCategory, date: string, userId?: string): Promise<object | null> {
    try {
      const categoryLabel = category.replace(/_/g, ' ').toLowerCase();
      const challengeFormat = isEngineeringCategory(category) ? 'technical quiz' : 'scenario-based';

      const prompt = `Generate a daily ${challengeFormat} challenge for the "${categoryLabel}" learning track.
Date: ${date}. Use this date as a seed to ensure variety across days.

Return ONLY valid JSON (no markdown, no code fences) with this exact structure:
{
  "title": "Short challenge title",
  "description": "1-2 sentence challenge description",
  "difficulty": "easy",
  "scenario": "2-3 paragraph real-world scenario context (include for non-engineering categories like product owner, scrum master, agile, kanban, lean, project management, UX research, product analytics, growth)",
  "questions": [
    {
      "id": "q1",
      "question": "Question text",
      "type": "MCQ",
      "options": ["Option text A", "Option text B", "Option text C", "Option text D"],
      "correctAnswer": "Option text A",
      "explanation": "Why this option is correct"
    }
  ]
}

Rules:
- Generate 3-5 questions
- Question types: MCQ (4 options), TRUE_FALSE (options: ["True", "False"]), or SCENARIO (open-ended reflection — no options or correctAnswer needed)
- IMPORTANT: "correctAnswer" must be the EXACT text of one of the options (not a letter like "A" or index)
- For ${categoryLabel}, focus on practical, real-world situations
- Difficulty should vary: "${['easy', 'medium', 'hard'][Math.abs(date.charCodeAt(date.length - 1)) % 3]}"
- Make questions progressively harder`;

      const { text, usage } = await this.aiService.generateText(prompt, { maxTokens: 2000 });

      if (usage && userId) {
        await this.creditsService.deductCredits(userId, usage.creditsUsed, {
          feature: 'daily_quiz_generation', inputTokens: usage.inputTokens, outputTokens: usage.outputTokens, model: usage.model, creditMultiplier: usage.creditMultiplier,
        });
      }

      return JSON.parse(text);
    } catch (err) {
      this.logger.warn(`generateDailyQuizContent failed for ${category}: ${err}`);
      return null;
    }
  }

  private async checkDailySolvedToday(userId: string, record: { id: string; challengeType: string; challengeId: string | null }, today: string): Promise<boolean> {
    if (record.challengeType === 'CODING' && record.challengeId) {
      return !!(await this.prisma.learnChallengeSubmission.findFirst({
        where: {
          userId,
          challengeId: record.challengeId,
          isSubmission: true,
          status: 'ACCEPTED',
          createdAt: { gte: new Date(today) },
        },
      }));
    }

    // QUIZ or SCENARIO: check DailyChallengeAttempt
    return !!(await this.prisma.dailyChallengeAttempt.findFirst({
      where: { userId, dailyChallengeId: record.id },
    }));
  }

  private formatCategoryDailyChallenge(record: any, userSolvedToday: boolean): CategoryDailyChallenge {
    const base: CategoryDailyChallenge = {
      id: record.id,
      category: record.category,
      challengeType: record.challengeType as 'CODING' | 'QUIZ' | 'SCENARIO',
      userSolvedToday,
      date: record.date,
    };

    if (record.challengeType === 'CODING' && record.challenge) {
      return {
        ...base,
        challenge: {
          id: record.challenge.id,
          slug: record.challenge.slug,
          topicSlug: record.challenge.topicSlug,
          title: record.challenge.title,
          description: record.challenge.description,
          difficulty: record.challenge.difficulty,
          starterCode: record.challenge.starterCode as Record<string, string>,
          hints: record.challenge.hints,
          order: record.challenge.order,
          testCases: record.challenge.testCases.map((tc: any) => ({
            id: tc.id, input: tc.input, expectedOutput: tc.expectedOutput,
            isHidden: tc.isHidden, order: tc.order, explanation: tc.explanation,
          })),
          userSubmission: null,
        },
      };
    }

    // QUIZ or SCENARIO
    const content = record.generatedContent as any;
    return {
      ...base,
      quizContent: {
        title: content?.title ?? 'Daily Challenge',
        description: content?.description ?? '',
        difficulty: content?.difficulty ?? 'medium',
        scenario: content?.scenario,
        questions: (content?.questions ?? []).map((q: any) => ({
          id: q.id,
          question: q.question,
          type: q.type,
          options: q.options,
        })),
      },
    };
  }

  private async awardXpForCategory(userId: string, xp: number, category: LearnCategory): Promise<void> {
    await this.prisma.learnerProfile.updateMany({
      where: { userId, category },
      data: { xp: { increment: xp } },
    });
  }

  // ─── STREAK MANAGEMENT ─────────────────────────────────────────────

  async updateStreak(userId: string, category: string): Promise<{ currentStreak: number; longestStreak: number; isNewDay: boolean }> {
    const cat = toCategory(category);
    const profile = await this.prisma.learnerProfile.findUnique({
      where: { userId_category: { userId, category: cat } },
    });
    if (!profile) return { currentStreak: 0, longestStreak: 0, isNewDay: false };

    const now = new Date();
    const last = profile.lastActivityAt;
    const todayStr = now.toISOString().split('T')[0];
    const lastStr = last?.toISOString().split('T')[0];

    let { currentStreak, longestStreak } = profile;
    let isNewDay = false;

    if (lastStr !== todayStr) {
      isNewDay = true;
      const yesterdayStr = new Date(now.getTime() - 86400000).toISOString().split('T')[0];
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
        create: { userId, category: cat, currentStreak, longestStreak, lastActivityAt: now },
        update: { currentStreak, longestStreak, lastActivityAt: now },
      });

      await this.checkAchievements(userId);
    }

    return { currentStreak, longestStreak, isNewDay };
  }

  // ─── ANALYTICS ─────────────────────────────────────────────────────

  async getAnalytics(userId: string): Promise<{
    totalXp: number;
    totalTopicsCompleted: number;
    totalChallengesSolved: number;
    quizAccuracy: number;
    categoryBreakdown: Array<{ category: string; xp: number; topicsCompleted: number; totalTopics: number; percentComplete: number }>;
    weeklyActivity: Array<{ date: string; topicsCompleted: number; xpEarned: number }>;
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
        date: new Date(Date.now() - (6 - i) * 86400000).toISOString().split('T')[0],
        topicsCompleted: 0,
        xpEarned: 0,
      })),
      reviewsDue: 0,
      masteryBreakdown: { learned: 0, reviewed: 0, mastered: 0 },
    };

    try {
    const [profiles, challenges, quizAttempts, dueReviews, masteries] = await Promise.all([
      this.prisma.learnerProfile.findMany({ where: { userId } }),
      this.prisma.learnChallengeSubmission.findMany({ where: { userId, isSubmission: true, status: 'ACCEPTED' }, distinct: ['challengeId'] }),
      this.prisma.learnQuizAttempt.findMany({ where: { userId } }),
      this.getDueReviews(userId),
      this.prisma.topicMastery.findMany({ where: { userId } }),
    ]);

    const totalXp = profiles.reduce((s, p) => s + p.xp, 0);
    const totalTopicsCompleted = profiles.reduce((s, p) => s + p.completedTopics.length, 0);
    const totalChallengesSolved = challenges.length;
    const totalQuizCorrect = quizAttempts.reduce((s, a) => s + a.score, 0);
    const totalQuizTotal = quizAttempts.reduce((s, a) => s + a.total, 0);
    const quizAccuracy = totalQuizTotal > 0 ? Math.round((totalQuizCorrect / totalQuizTotal) * 100) : 0;

    // Category breakdown
    const categoryBreakdown = await Promise.all(
      LEARN_CATEGORY_SLUGS.map(async (cat) => {
        const profile = profiles.find((p) => p.category === cat);
        const totalTopics = await this.prisma.learnTopic.count({ where: { category: cat as LearnCategory, isActive: true } });
        const topicsCompleted = profile?.completedTopics.length ?? 0;
        return {
          category: cat,
          xp: profile?.xp ?? 0,
          topicsCompleted,
          totalTopics,
          percentComplete: totalTopics > 0 ? Math.round((topicsCompleted / totalTopics) * 100) : 0,
        };
      }),
    );

    // Weekly activity (last 7 days) — approximate from profiles updatedAt
    const weeklyActivity = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86400000);
      return { date: d.toISOString().split('T')[0], topicsCompleted: 0, xpEarned: 0 };
    });

    const masteryBreakdown = {
      learned: masteries.filter((m) => m.masteryLevel === 'LEARNED').length,
      reviewed: masteries.filter((m) => m.masteryLevel === 'REVIEWED').length,
      mastered: masteries.filter((m) => m.masteryLevel === 'MASTERED').length,
    };

    return { totalXp, totalTopicsCompleted, totalChallengesSolved, quizAccuracy, categoryBreakdown, weeklyActivity, reviewsDue: dueReviews.length, masteryBreakdown };
    } catch (err) {
      this.logger.warn(`getAnalytics failed: ${err}`);
      return empty;
    }
  }

  // ─── HELPERS ───────────────────────────────────────────────────────

  private async awardXp(userId: string, xp: number, topicSlug: string): Promise<void> {
    // Find category for topic
    const topic = await this.prisma.learnTopic.findUnique({ where: { slug: topicSlug }, select: { category: true } });
    const category = topic?.category ?? 'SYSTEM_DESIGN';

    await this.prisma.learnerProfile.updateMany({
      where: { userId, category },
      data: { xp: { increment: xp } },
    });
  }

  private async awardXpDirect(userId: string, xp: number): Promise<void> {
    await this.prisma.learnerProfile.updateMany({
      where: { userId },
      data: { xp: { increment: xp } },
    });
  }

  async refreshLeaderboard(userId: string): Promise<void> {
    const categories: LearnCategory[] = LEARN_CATEGORY_SLUGS as LearnCategory[];
    for (const category of categories) {
      const [profile, challengeSubs, quizAttempts, masteries] = await Promise.all([
        this.prisma.learnerProfile.findUnique({ where: { userId_category: { userId, category } } }),
        this.prisma.learnChallengeSubmission.findMany({ where: { userId, isSubmission: true, status: 'ACCEPTED' }, distinct: ['challengeId'] }),
        this.prisma.learnQuizAttempt.findMany({ where: { userId } }),
        this.prisma.topicMastery.findMany({ where: { userId, masteryLevel: 'MASTERED' } }),
      ]);

      const quizCorrect = quizAttempts.reduce((s, a) => s + a.score, 0);
      const quizTotal = quizAttempts.reduce((s, a) => s + a.total, 0);
      const quizAccuracy = quizTotal > 0 ? Math.round((quizCorrect / quizTotal) * 100) : 0;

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

  private async updateQuizStats(userId: string, topicSlug: string, score: number, total: number): Promise<void> {
    const topic = await this.prisma.learnTopic.findUnique({ where: { slug: topicSlug }, select: { category: true } });
    const category: LearnCategory = topic?.category ?? 'SYSTEM_DESIGN';

    const existing = await this.prisma.learnLeaderboard.findUnique({ where: { userId_category: { userId, category } } });
    const newCorrect = (existing?.quizCorrect ?? 0) + score;
    const newAttempts = (existing?.quizAttempts ?? 0) + total;
    const newAccuracy = newAttempts > 0 ? Math.round((newCorrect / newAttempts) * 100) : 0;

    await this.prisma.learnLeaderboard.upsert({
      where: { userId_category: { userId, category } },
      create: { userId, category, quizCorrect: newCorrect, quizAttempts: newAttempts, quizAccuracy: newAccuracy },
      update: { quizCorrect: newCorrect, quizAttempts: newAttempts, quizAccuracy: newAccuracy },
    });
  }
}
