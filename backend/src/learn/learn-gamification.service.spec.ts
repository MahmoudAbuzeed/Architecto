import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { LearnGamificationService } from './learn-gamification.service';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { LeagueService } from './league.service';
import { StudyBuddyService } from './study-buddy.service';

// ── Mock factories ─────────────────────────────────────────────────────

const mockPrisma = () => ({
  learnChallenge: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
  },
  learnChallengeSubmission: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
  },
  learnQuiz: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
  },
  learnQuizAttempt: {
    findMany: jest.fn(),
    create: jest.fn(),
  },
  topicMastery: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    upsert: jest.fn(),
  },
  learnLeaderboard: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    count: jest.fn(),
    upsert: jest.fn(),
  },
  learnerProfile: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
  learnTopic: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
  },
  achievement: {
    findMany: jest.fn(),
  },
  achievementUnlock: {
    findMany: jest.fn(),
    create: jest.fn(),
  },
  learnQuizAttempt: {
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
  },
  user: {
    findUnique: jest.fn(),
  },
  userStreak: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
});

const mockMailService = () => ({
  sendAchievementUnlockedEmail: jest.fn().mockResolvedValue(undefined),
});

// ── Test suite ─────────────────────────────────────────────────────────

describe('LearnGamificationService', () => {
  let service: LearnGamificationService;
  let prisma: ReturnType<typeof mockPrisma>;
  let mailService: ReturnType<typeof mockMailService>;

  beforeEach(async () => {
    prisma = mockPrisma();
    mailService = mockMailService();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LearnGamificationService,
        { provide: PrismaService, useValue: prisma },
        { provide: MailService, useValue: mailService },
        {
          provide: LeagueService,
          useValue: {
            incrementWeeklyXp: jest.fn().mockResolvedValue(undefined),
          },
        },
        {
          provide: StudyBuddyService,
          useValue: {
            tickSharedStreak: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get<LearnGamificationService>(LearnGamificationService);
  });

  // ── getChallengesForTopic ────────────────────────────────────────────

  describe('getChallengesForTopic', () => {
    it('should return challenges with user submissions mapped', async () => {
      const challenges = [
        {
          id: 'ch1',
          slug: 'two-sum',
          topicSlug: 'arrays',
          title: 'Two Sum',
          description: 'Find two numbers...',
          difficulty: 'easy',
          starterCode: { javascript: '// code' },
          hints: ['hint1'],
          order: 1,
          testCases: [
            {
              id: 'tc1',
              input: '[1,2]',
              expectedOutput: '3',
              isHidden: false,
              order: 1,
              explanation: null,
            },
          ],
        },
      ];
      prisma.learnChallenge.findMany.mockResolvedValue(challenges);
      prisma.learnChallengeSubmission.findMany.mockResolvedValue([
        {
          challengeId: 'ch1',
          status: 'ACCEPTED',
          testCasesPassed: 1,
          totalTestCases: 1,
          xpAwarded: 30,
        },
      ]);

      const result = await service.getChallengesForTopic('arrays', 'user1');

      expect(result).toHaveLength(1);
      expect(result[0].userSubmission).toEqual({
        status: 'ACCEPTED',
        testCasesPassed: 1,
        totalTestCases: 1,
        xpAwarded: 30,
      });
    });

    it('should return challenges with null userSubmission when none exist', async () => {
      prisma.learnChallenge.findMany.mockResolvedValue([
        {
          id: 'ch1',
          slug: 's',
          topicSlug: 't',
          title: 'T',
          description: 'D',
          difficulty: 'easy',
          starterCode: {},
          hints: [],
          order: 1,
          testCases: [],
        },
      ]);
      prisma.learnChallengeSubmission.findMany.mockResolvedValue([]);

      const result = await service.getChallengesForTopic('t', 'user1');
      expect(result[0].userSubmission).toBeNull();
    });

    it('should return empty array when no challenges exist', async () => {
      prisma.learnChallenge.findMany.mockResolvedValue([]);
      const result = await service.getChallengesForTopic(
        'nonexistent',
        'user1',
      );
      expect(result).toEqual([]);
    });
  });

  // ── runChallengeCode ─────────────────────────────────────────────────

  describe('runChallengeCode', () => {
    it('should throw NotFoundException when challenge does not exist', async () => {
      prisma.learnChallenge.findUnique.mockResolvedValue(null);
      await expect(
        service.runChallengeCode('user1', 'bad-id', 'javascript', 'code'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ── submitChallengeCode ──────────────────────────────────────────────

  describe('submitChallengeCode', () => {
    it('should throw NotFoundException when challenge does not exist', async () => {
      prisma.learnChallenge.findUnique.mockResolvedValue(null);
      await expect(
        service.submitChallengeCode('user1', 'bad-id', 'javascript', 'code'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ── getQuizForTopic ──────────────────────────────────────────────────

  describe('getQuizForTopic', () => {
    it('should return null when no quiz exists', async () => {
      prisma.learnQuiz.findFirst.mockResolvedValue(null);
      const result = await service.getQuizForTopic('topic', 1, 'user1');
      expect(result).toBeNull();
    });

    it('should return quiz with user attempt when both exist', async () => {
      prisma.learnQuiz.findFirst.mockResolvedValue({
        id: 'q1',
        topicSlug: 'arrays',
        phase: 1,
        questions: [
          {
            id: 'qq1',
            question: 'What?',
            type: 'MCQ',
            options: ['A', 'B'],
            codeSnippet: null,
            order: 1,
          },
        ],
      });
      prisma.learnQuizAttempt.findFirst.mockResolvedValue({
        score: 1,
        total: 1,
        answers: { qq1: 'A' },
      });

      const result = await service.getQuizForTopic('arrays', 1, 'user1');
      expect(result).not.toBeNull();
      expect(result!.id).toBe('q1');
      expect(result!.userAttempt).toEqual({
        score: 1,
        total: 1,
        answers: { qq1: 'A' },
      });
    });

    it('should return quiz with null userAttempt when no attempt exists', async () => {
      prisma.learnQuiz.findFirst.mockResolvedValue({
        id: 'q1',
        topicSlug: 'arrays',
        phase: 1,
        questions: [],
      });
      prisma.learnQuizAttempt.findFirst.mockResolvedValue(null);

      const result = await service.getQuizForTopic('arrays', 1, 'user1');
      expect(result!.userAttempt).toBeNull();
    });
  });

  // ── submitQuizAnswers ────────────────────────────────────────────────

  describe('submitQuizAnswers', () => {
    it('should throw NotFoundException when quiz does not exist', async () => {
      prisma.learnQuiz.findUnique.mockResolvedValue(null);
      await expect(
        service.submitQuizAnswers('user1', 'bad-id', {}),
      ).rejects.toThrow(NotFoundException);
    });

    it('should score answers correctly and award XP', async () => {
      prisma.learnQuiz.findUnique.mockResolvedValue({
        id: 'q1',
        topicSlug: 'arrays',
        questions: [
          {
            id: 'qq1',
            question: 'Q1?',
            correctAnswer: 'A',
            explanation: 'Because A',
            type: 'MCQ',
            options: ['A', 'B'],
          },
          {
            id: 'qq2',
            question: 'Q2?',
            correctAnswer: 'B',
            explanation: 'Because B',
            type: 'MCQ',
            options: ['A', 'B'],
          },
        ],
      });
      prisma.learnQuizAttempt.create.mockResolvedValue({});
      prisma.learnTopic.findUnique.mockResolvedValue({
        category: 'SYSTEM_DESIGN',
      });
      prisma.learnerProfile.updateMany.mockResolvedValue({ count: 1 });
      prisma.learnLeaderboard.findUnique.mockResolvedValue(null);
      prisma.learnLeaderboard.upsert.mockResolvedValue({});
      // checkAchievements dependencies
      prisma.learnerProfile.findMany.mockResolvedValue([]);
      prisma.learnLeaderboard.findMany.mockResolvedValue([]);
      prisma.learnChallengeSubmission.findMany.mockResolvedValue([]);
      prisma.learnQuizAttempt.findMany.mockResolvedValue([]);
      prisma.achievementUnlock.findMany.mockResolvedValue([]);
      prisma.topicMastery.findMany.mockResolvedValue([]);
      prisma.achievement.findMany.mockResolvedValue([]);

      const result = await service.submitQuizAnswers('user1', 'q1', {
        qq1: 'A',
        qq2: 'C',
      });

      expect(result.score).toBe(1);
      expect(result.total).toBe(2);
      expect(result.xpAwarded).toBe(5); // 1 correct * 5 XP
      expect(result.results[0].correct).toBe(true);
      expect(result.results[1].correct).toBe(false);
    });
  });

  // ── getDueReviews ────────────────────────────────────────────────────

  describe('getDueReviews', () => {
    it('should return due reviews sorted by nextReviewAt', async () => {
      const pastDate = new Date(Date.now() - 86400000);
      prisma.topicMastery.findMany.mockResolvedValue([
        {
          topicSlug: 'arrays',
          masteryLevel: 'LEARNED',
          nextReviewAt: pastDate,
        },
      ]);

      const result = await service.getDueReviews('user1');
      expect(result).toHaveLength(1);
      expect(result[0].topicSlug).toBe('arrays');
    });

    it('should return empty array on error', async () => {
      prisma.topicMastery.findMany.mockRejectedValue(new Error('DB error'));
      const result = await service.getDueReviews('user1');
      expect(result).toEqual([]);
    });

    it('should filter by category when provided', async () => {
      const pastDate = new Date(Date.now() - 86400000);
      prisma.topicMastery.findMany.mockResolvedValue([
        {
          topicSlug: 'arrays',
          masteryLevel: 'LEARNED',
          nextReviewAt: pastDate,
        },
        {
          topicSlug: 'trees',
          masteryLevel: 'REVIEWED',
          nextReviewAt: pastDate,
        },
      ]);
      prisma.learnTopic.findUnique
        .mockResolvedValueOnce({ category: 'SYSTEM_DESIGN' })
        .mockResolvedValueOnce({ category: 'DATA_STRUCTURES' });

      const result = await service.getDueReviews('user1', 'SYSTEM_DESIGN');
      expect(result).toHaveLength(1);
      expect(result[0].topicSlug).toBe('arrays');
    });
  });

  // ── submitReview ─────────────────────────────────────────────────────

  describe('submitReview', () => {
    beforeEach(() => {
      // defaults for side effects
      prisma.topicMastery.upsert.mockResolvedValue({});
      prisma.learnTopic.findUnique.mockResolvedValue({
        category: 'SYSTEM_DESIGN',
      });
      prisma.learnerProfile.updateMany.mockResolvedValue({ count: 1 });
      // checkAchievements stubs
      prisma.learnerProfile.findMany.mockResolvedValue([]);
      prisma.learnLeaderboard.findMany.mockResolvedValue([]);
      prisma.learnChallengeSubmission.findMany.mockResolvedValue([]);
      prisma.learnQuizAttempt.findMany.mockResolvedValue([]);
      prisma.achievementUnlock.findMany.mockResolvedValue([]);
      prisma.topicMastery.findMany.mockResolvedValue([]);
      prisma.achievement.findMany.mockResolvedValue([]);
    });

    it('should create new mastery record on first review with quality >= 3', async () => {
      prisma.topicMastery.findUnique.mockResolvedValue(null);

      const result = await service.submitReview('user1', 'arrays', 4);

      expect(prisma.topicMastery.upsert).toHaveBeenCalled();
      expect(result.masteryLevel).toBe('REVIEWED');
      expect(result.xpAwarded).toBe(15); // quality 4 => 15 XP
      expect(result.nextReviewAt).toBeInstanceOf(Date);
    });

    it('should award 10 XP for quality 3', async () => {
      prisma.topicMastery.findUnique.mockResolvedValue(null);
      const result = await service.submitReview('user1', 'arrays', 3);
      expect(result.xpAwarded).toBe(10);
    });

    it('should award 5 XP for quality < 3', async () => {
      prisma.topicMastery.findUnique.mockResolvedValue(null);
      const result = await service.submitReview('user1', 'arrays', 2);
      expect(result.xpAwarded).toBe(5);
      expect(result.masteryLevel).toBe('LEARNED');
    });

    it('should progress to MASTERED after enough correct reviews', async () => {
      prisma.topicMastery.findUnique.mockResolvedValue({
        easeFactor: 2.5,
        interval: 6,
        reviewCount: 3,
        correctCount: 3,
      });

      const result = await service.submitReview('user1', 'arrays', 5);
      // reviewCount=4, correctCount=4, ratio=1.0 >= 0.8, reviewCount >= 3
      expect(result.masteryLevel).toBe('MASTERED');
    });
  });

  // ── getTopicMasteries ────────────────────────────────────────────────

  describe('getTopicMasteries', () => {
    it('should return mastery map keyed by topicSlug', async () => {
      const nextReview = new Date();
      prisma.topicMastery.findMany.mockResolvedValue([
        {
          topicSlug: 'arrays',
          masteryLevel: 'LEARNED',
          nextReviewAt: nextReview,
          reviewCount: 1,
        },
      ]);

      const result = await service.getTopicMasteries('user1');
      expect(result['arrays']).toEqual({
        masteryLevel: 'LEARNED',
        nextReviewAt: nextReview,
        reviewCount: 1,
        needsRefresh: false,
      });
    });

    it('flags a stale MASTERED topic as needsRefresh', async () => {
      const longAgo = new Date(Date.now() - 40 * 86400000);
      prisma.topicMastery.findMany.mockResolvedValue([
        {
          topicSlug: 'sharding',
          masteryLevel: 'MASTERED',
          nextReviewAt: longAgo,
          reviewCount: 4,
          lastReviewedAt: longAgo,
        },
      ]);
      const result = await service.getTopicMasteries('user1');
      expect(result['sharding'].needsRefresh).toBe(true);
    });

    it('should return empty object when no masteries exist', async () => {
      prisma.topicMastery.findMany.mockResolvedValue([]);
      const result = await service.getTopicMasteries('user1');
      expect(result).toEqual({});
    });
  });

  // ── getLearnLeaderboard ──────────────────────────────────────────────

  describe('getLearnLeaderboard', () => {
    it('should return ranked leaderboard entries', async () => {
      prisma.learnLeaderboard.findMany.mockResolvedValue([
        {
          userId: 'u1',
          totalXp: 500,
          topicsCompleted: 10,
          challengesSolved: 5,
          currentStreak: 3,
          quizAccuracy: 80,
          user: { name: 'Alice' },
        },
        {
          userId: 'u2',
          totalXp: 300,
          topicsCompleted: 5,
          challengesSolved: 2,
          currentStreak: 1,
          quizAccuracy: 60,
          user: { name: 'Bob' },
        },
      ]);

      const result = await service.getLearnLeaderboard('SYSTEM_DESIGN');
      expect(result).toHaveLength(2);
      expect(result[0].rank).toBe(1);
      expect(result[0].name).toBe('Alice');
      expect(result[1].rank).toBe(2);
    });

    it('should return empty array on error', async () => {
      prisma.learnLeaderboard.findMany.mockRejectedValue(new Error('DB error'));
      const result = await service.getLearnLeaderboard();
      expect(result).toEqual([]);
    });

    it('should default to SYSTEM_DESIGN when no category provided', async () => {
      prisma.learnLeaderboard.findMany.mockResolvedValue([]);
      await service.getLearnLeaderboard();
      expect(prisma.learnLeaderboard.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { category: 'SYSTEM_DESIGN' } }),
      );
    });
  });

  // ── getUserLeaderboardEntry ──────────────────────────────────────────

  describe('getUserLeaderboardEntry', () => {
    it('should return null when no entry exists', async () => {
      prisma.learnLeaderboard.findUnique.mockResolvedValue(null);
      const result = await service.getUserLeaderboardEntry('user1');
      expect(result).toBeNull();
    });

    it('should return entry with rank', async () => {
      // Weighted-score ranking: rank = 1 + (# entries with a strictly
      // higher weighted score). User scores 1×100 (one challenge solved);
      // two others score higher → rank 3.
      prisma.learnLeaderboard.findUnique.mockResolvedValue({
        userId: 'u1',
        challengesSolved: 1,
        reviewsMastered: 0,
        topicsCompleted: 0,
        quizCorrect: 0,
        currentStreak: 0,
      });
      prisma.learnLeaderboard.findMany.mockResolvedValue([
        {
          challengesSolved: 5,
          reviewsMastered: 0,
          topicsCompleted: 0,
          quizCorrect: 0,
          currentStreak: 0,
        },
        {
          challengesSolved: 2,
          reviewsMastered: 0,
          topicsCompleted: 0,
          quizCorrect: 0,
          currentStreak: 0,
        },
        {
          challengesSolved: 0,
          reviewsMastered: 0,
          topicsCompleted: 1,
          quizCorrect: 0,
          currentStreak: 0,
        },
      ]);

      const result = await service.getUserLeaderboardEntry(
        'u1',
        'SYSTEM_DESIGN',
      );
      expect(result).toEqual(
        expect.objectContaining({ userId: 'u1', rank: 3 }),
      );
    });

    it('should return null on error', async () => {
      prisma.learnLeaderboard.findUnique.mockRejectedValue(
        new Error('DB error'),
      );
      const result = await service.getUserLeaderboardEntry('u1');
      expect(result).toBeNull();
    });
  });

  // ── getAchievements ──────────────────────────────────────────────────

  describe('getAchievements', () => {
    it('should return all achievements with unlock status', async () => {
      const now = new Date();
      prisma.achievement.findMany.mockResolvedValue([
        {
          id: 'a1',
          slug: 'first-steps',
          title: 'First Steps',
          description: 'D',
          icon: 'I',
          category: 'topics',
          xpReward: 50,
        },
        {
          id: 'a2',
          slug: 'topic-5',
          title: 'Five Topics',
          description: 'D',
          icon: 'I',
          category: 'topics',
          xpReward: 100,
        },
      ]);
      prisma.achievementUnlock.findMany.mockResolvedValue([
        {
          achievementId: 'a1',
          unlockedAt: now,
          achievement: { slug: 'first-steps' },
        },
      ]);

      const result = await service.getAchievements('user1');
      expect(result).toHaveLength(2);
      expect(result[0].unlocked).toBe(true);
      expect(result[0].unlockedAt).toBe(now);
      expect(result[1].unlocked).toBe(false);
    });

    it('should return empty array on error', async () => {
      prisma.achievement.findMany.mockRejectedValue(new Error('DB error'));
      const result = await service.getAchievements('user1');
      expect(result).toEqual([]);
    });
  });

  // ── updateStreak ─────────────────────────────────────────────────────

  describe('updateStreak', () => {
    beforeEach(() => {
      // checkAchievements stubs
      prisma.learnerProfile.findMany.mockResolvedValue([]);
      prisma.learnLeaderboard.findMany.mockResolvedValue([]);
      prisma.learnChallengeSubmission.findMany.mockResolvedValue([]);
      prisma.learnQuizAttempt.findMany.mockResolvedValue([]);
      prisma.achievementUnlock.findMany.mockResolvedValue([]);
      prisma.topicMastery.findMany.mockResolvedValue([]);
      prisma.achievement.findMany.mockResolvedValue([]);
    });

    it('should return zeros when profile does not exist', async () => {
      prisma.learnerProfile.findUnique.mockResolvedValue(null);
      const result = await service.updateStreak('user1', 'SYSTEM_DESIGN');
      expect(result).toEqual({
        currentStreak: 0,
        longestStreak: 0,
        isNewDay: false,
      });
    });

    it('should increment streak on consecutive day', async () => {
      const yesterday = new Date(Date.now() - 86400000);
      prisma.learnerProfile.findUnique.mockResolvedValue({
        currentStreak: 3,
        longestStreak: 5,
        lastActivityAt: yesterday,
      });
      prisma.learnerProfile.update.mockResolvedValue({});
      prisma.learnLeaderboard.upsert.mockResolvedValue({});

      const result = await service.updateStreak('user1', 'SYSTEM_DESIGN');
      expect(result.currentStreak).toBe(4);
      expect(result.isNewDay).toBe(true);
    });

    it('should reset streak when gap is more than one day', async () => {
      const twoDaysAgo = new Date(Date.now() - 2 * 86400000);
      prisma.learnerProfile.findUnique.mockResolvedValue({
        currentStreak: 5,
        longestStreak: 10,
        lastActivityAt: twoDaysAgo,
      });
      prisma.learnerProfile.update.mockResolvedValue({});
      prisma.learnLeaderboard.upsert.mockResolvedValue({});

      const result = await service.updateStreak('user1', 'SYSTEM_DESIGN');
      expect(result.currentStreak).toBe(1);
      expect(result.isNewDay).toBe(true);
    });

    it('should not increment streak on same day', async () => {
      const now = new Date();
      prisma.learnerProfile.findUnique.mockResolvedValue({
        currentStreak: 3,
        longestStreak: 5,
        lastActivityAt: now,
      });

      const result = await service.updateStreak('user1', 'SYSTEM_DESIGN');
      expect(result.currentStreak).toBe(3);
      expect(result.isNewDay).toBe(false);
    });

    it('should set streak to 1 when lastActivityAt is null', async () => {
      prisma.learnerProfile.findUnique.mockResolvedValue({
        currentStreak: 0,
        longestStreak: 0,
        lastActivityAt: null,
      });
      prisma.learnerProfile.update.mockResolvedValue({});
      prisma.learnLeaderboard.upsert.mockResolvedValue({});

      const result = await service.updateStreak('user1', 'SYSTEM_DESIGN');
      expect(result.currentStreak).toBe(1);
      expect(result.isNewDay).toBe(true);
    });
  });

  describe('tickGlobalStreak', () => {
    const dayStr = (d: Date) => d.toISOString().split('T')[0];

    it('creates a row at streak 1 on the first action', async () => {
      prisma.userStreak.findUnique.mockResolvedValue(null);
      prisma.userStreak.create.mockResolvedValue({
        currentStreak: 1,
        longestStreak: 1,
        freezesAvailable: 1,
      });
      const r = await service.tickGlobalStreak('user1');
      expect(r.currentStreak).toBe(1);
      expect(r.isNewDay).toBe(true);
      expect(prisma.userStreak.create).toHaveBeenCalled();
    });

    it('is a no-op when already active today', async () => {
      prisma.userStreak.findUnique.mockResolvedValue({
        currentStreak: 4,
        longestStreak: 6,
        lastActiveDay: new Date(dayStr(new Date())),
        freezesAvailable: 1,
        freezesUsedThisWeek: 0,
      });
      const r = await service.tickGlobalStreak('user1');
      expect(r.isNewDay).toBe(false);
      expect(r.currentStreak).toBe(4);
      expect(prisma.userStreak.update).not.toHaveBeenCalled();
    });

    it('increments on a consecutive day', async () => {
      const yesterday = new Date(Date.now() - 86400000);
      prisma.userStreak.findUnique.mockResolvedValue({
        currentStreak: 3,
        longestStreak: 5,
        lastActiveDay: new Date(dayStr(yesterday)),
        freezesAvailable: 1,
        freezesUsedThisWeek: 0,
      });
      prisma.userStreak.update.mockResolvedValue({});
      const r = await service.tickGlobalStreak('user1');
      expect(r.currentStreak).toBe(4);
      expect(r.freezeApplied).toBe(false);
    });

    it('auto-applies a freeze on a single missed day (streak preserved)', async () => {
      const twoDaysAgo = new Date(Date.now() - 2 * 86400000);
      prisma.userStreak.findUnique.mockResolvedValue({
        currentStreak: 7,
        longestStreak: 9,
        lastActiveDay: new Date(dayStr(twoDaysAgo)),
        freezesAvailable: 1,
        freezesUsedThisWeek: 0,
      });
      prisma.userStreak.update.mockResolvedValue({});
      const r = await service.tickGlobalStreak('user1');
      expect(r.freezeApplied).toBe(true);
      expect(r.currentStreak).toBe(8);
      expect(r.freezesAvailable).toBe(0);
    });

    it('resets when the gap exceeds one day and no freeze is banked', async () => {
      const threeDaysAgo = new Date(Date.now() - 3 * 86400000);
      prisma.userStreak.findUnique.mockResolvedValue({
        currentStreak: 7,
        longestStreak: 9,
        lastActiveDay: new Date(dayStr(threeDaysAgo)),
        freezesAvailable: 0,
        freezesUsedThisWeek: 0,
      });
      prisma.userStreak.update.mockResolvedValue({});
      const r = await service.tickGlobalStreak('user1');
      expect(r.currentStreak).toBe(1);
      expect(r.freezeApplied).toBe(false);
    });
  });

  // ── getAnalytics ─────────────────────────────────────────────────────

  describe('getAnalytics', () => {
    it('should return analytics with correct totals', async () => {
      prisma.learnerProfile.findMany.mockResolvedValue([
        {
          xp: 100,
          completedTopics: ['t1', 't2'],
          category: 'SYSTEM_DESIGN',
          currentStreak: 2,
          longestStreak: 5,
        },
      ]);
      prisma.learnChallengeSubmission.findMany.mockResolvedValue([
        { challengeId: 'c1' },
      ]);
      prisma.learnQuizAttempt.findMany.mockResolvedValue([
        { score: 8, total: 10 },
      ]);
      prisma.topicMastery.findMany.mockResolvedValue([
        {
          topicSlug: 't1',
          masteryLevel: 'MASTERED',
          nextReviewAt: new Date(Date.now() - 86400000),
          reviewCount: 3,
          // weeklyActivity derives from real first-completion timestamps
          createdAt: new Date(Date.now() - 86400000),
        },
        {
          topicSlug: 't2',
          masteryLevel: 'LEARNED',
          nextReviewAt: new Date(Date.now() - 86400000),
          reviewCount: 1,
          createdAt: new Date(Date.now() - 2 * 86400000),
        },
      ]);
      prisma.learnTopic.count.mockResolvedValue(10);
      prisma.learnTopic.findUnique.mockResolvedValue({
        category: 'SYSTEM_DESIGN',
      });

      const result = await service.getAnalytics('user1');

      expect(result.totalXp).toBe(100);
      expect(result.totalTopicsCompleted).toBe(2);
      expect(result.totalChallengesSolved).toBe(1);
      expect(result.quizAccuracy).toBe(80);
      expect(result.masteryBreakdown.mastered).toBe(1);
      expect(result.masteryBreakdown.learned).toBe(1);
    });

    it('should return empty analytics on error', async () => {
      prisma.learnerProfile.findMany.mockRejectedValue(new Error('DB error'));
      const result = await service.getAnalytics('user1');
      expect(result.totalXp).toBe(0);
      expect(result.categoryBreakdown).toBeDefined();
    });
  });

  // ── refreshLeaderboard ───────────────────────────────────────────────

  describe('refreshLeaderboard', () => {
    it('should upsert leaderboard entries for all categories', async () => {
      prisma.learnerProfile.findUnique.mockResolvedValue({
        xp: 100,
        completedTopics: ['t1'],
        currentStreak: 2,
        longestStreak: 3,
      });
      prisma.learnChallengeSubmission.findMany.mockResolvedValue([]);
      prisma.learnQuizAttempt.findMany.mockResolvedValue([]);
      prisma.topicMastery.findMany.mockResolvedValue([]);
      prisma.learnLeaderboard.upsert.mockResolvedValue({});

      await service.refreshLeaderboard('user1');
      expect(prisma.learnLeaderboard.upsert).toHaveBeenCalled();
    });
  });
});
