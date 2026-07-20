import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { Prisma, RepSource } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LearnGamificationService } from '../learn/learn-gamification.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';
import { RepService } from './rep.service';
import { RepGradingService } from './rep-grading.service';
import {
  FollowUpAlreadyAnsweredException,
  RepAlreadyCompletedException,
} from './exceptions/rep.exceptions';
import { DAILY_XP, FOLLOW_UP_XP } from './rep.config';

// ── Mock factories ─────────────────────────────────────────────────────

const QUESTION = {
  id: 'q-1',
  slug: 'url-shortener',
  title: 'Design a URL shortener',
  description: 'Short links at scale.',
  difficulty: 'easy',
  interviewCategory: 'SYSTEM_DESIGN',
  estimatedMinutes: 2,
  keyTopics: ['Short codes', 'Redirects', 'Caching'],
  interviewerNotes: '',
  isActive: true,
  isCodingQuestion: false,
};

const GRADING = {
  verdict: 'Bold. Mostly right, too.',
  score: 9,
  covered: ['Short codes', 'Redirects'],
  missed: ['Caching'],
  followUp: 'What happens when the counter overflows?',
};

const STREAK = {
  currentStreak: 12,
  longestStreak: 12,
  lastActiveDay: null,
  freezesAvailable: 1,
  activeToday: false,
};

const TICKED = {
  currentStreak: 13,
  longestStreak: 13,
  isNewDay: true,
  freezeApplied: false,
  freezesAvailable: 1,
};

const mockTx = () => ({
  repAttempt: {
    create: jest
      .fn()
      .mockImplementation(({ data }) =>
        Promise.resolve({ id: 'attempt-1', ...data }),
      ),
    updateMany: jest.fn().mockResolvedValue({ count: 1 }),
  },
  dailyRep: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
  learnerProfile: { upsert: jest.fn().mockResolvedValue({}) },
});

const mockPrisma = (tx = mockTx()) => ({
  dailyRep: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  repAttempt: {
    count: jest.fn().mockResolvedValue(0),
    findMany: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn(),
    aggregate: jest.fn(),
  },
  interviewQuestion: {
    findMany: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn(),
    count: jest.fn().mockResolvedValue(0),
    update: jest.fn().mockResolvedValue({}),
  },
  learnerProfile: {
    aggregate: jest.fn().mockResolvedValue({ _sum: { xp: 1240 } }),
  },
  user: {
    findUnique: jest
      .fn()
      .mockResolvedValue({ primaryTrack: null, additionalTracks: [] }),
  },
  $transaction: jest.fn().mockImplementation(async (fn) => fn(tx)),
  __tx: tx,
});

describe('RepService', () => {
  let service: RepService;
  let prisma: ReturnType<typeof mockPrisma>;
  let gradeAnswer: jest.Mock;
  let gradeFollowUp: jest.Mock;
  let getGlobalStreak: jest.Mock;
  let tickGlobalStreak: jest.Mock;
  let getUserPlan: jest.Mock;

  beforeEach(async () => {
    prisma = mockPrisma();
    gradeAnswer = jest.fn().mockResolvedValue(GRADING);
    gradeFollowUp = jest
      .fn()
      .mockResolvedValue({ addressed: true, feedback: 'Nice save.' });
    getGlobalStreak = jest.fn().mockResolvedValue(STREAK);
    tickGlobalStreak = jest.fn().mockResolvedValue(TICKED);
    getUserPlan = jest.fn().mockResolvedValue({ slug: 'free', price: 0 });

    const moduleRef = await Test.createTestingModule({
      providers: [
        RepService,
        { provide: PrismaService, useValue: prisma },
        {
          provide: RepGradingService,
          useValue: { gradeAnswer, gradeFollowUp },
        },
        {
          provide: LearnGamificationService,
          useValue: { getGlobalStreak, tickGlobalStreak },
        },
        { provide: PlanLimitService, useValue: { getUserPlan } },
      ],
    }).compile();
    service = moduleRef.get(RepService);
  });

  describe('getOrAssignDailyRep', () => {
    it('returns the existing assignment without re-picking', async () => {
      const existing = {
        id: 'rep-1',
        questionId: QUESTION.id,
        attemptId: null,
        question: QUESTION,
        attempt: null,
      };
      prisma.dailyRep.findUnique.mockResolvedValue(existing);
      const result = await service.getOrAssignDailyRep('user-1');
      expect(result).toBe(existing);
      expect(prisma.interviewQuestion.findMany).not.toHaveBeenCalled();
    });

    it('picks deterministically from a stable pool and stores the row', async () => {
      prisma.dailyRep.findUnique.mockResolvedValue(null);
      const pool = Array.from({ length: 20 }, (_, i) => ({ id: `q-${i}` }));
      prisma.interviewQuestion.findMany.mockResolvedValue(pool);
      prisma.dailyRep.create.mockImplementation(({ data }) =>
        Promise.resolve({
          id: 'rep-new',
          ...data,
          question: QUESTION,
          attempt: null,
        }),
      );

      const first = await service.getOrAssignDailyRep('user-1');
      const firstPick = prisma.dailyRep.create.mock.calls[0][0].data.questionId;

      prisma.dailyRep.findUnique.mockResolvedValue(null);
      await service.getOrAssignDailyRep('user-1');
      const secondPick =
        prisma.dailyRep.create.mock.calls[1][0].data.questionId;

      expect(first.id).toBe('rep-new');
      expect(firstPick).toBe(secondPick);
    });

    it('recovers from the unique-day race by re-reading', async () => {
      prisma.dailyRep.findUnique
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({
          id: 'rep-raced',
          question: QUESTION,
          attempt: null,
          attemptId: null,
        });
      prisma.interviewQuestion.findMany.mockResolvedValue([{ id: 'q-1' }]);
      prisma.dailyRep.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('dup', {
          code: 'P2002',
          clientVersion: 'test',
        }),
      );
      const result = await service.getOrAssignDailyRep('user-1');
      expect(result.id).toBe('rep-raced');
    });

    it('throws NotFound when the question bank is empty', async () => {
      prisma.dailyRep.findUnique.mockResolvedValue(null);
      prisma.interviewQuestion.findMany.mockResolvedValue([]);
      await expect(
        service.getOrAssignDailyRep('user-1'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('submitDailyAnswer', () => {
    const DTO = {
      transcript: 'Token bucket in Redis...',
      inputMode: 'voice' as const,
      language: 'en',
    };

    it('requires the daily rep to exist', async () => {
      prisma.dailyRep.findUnique.mockResolvedValue(null);
      await expect(
        service.submitDailyAnswer('user-1', DTO),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('409s with the prior grading when already completed', async () => {
      prisma.dailyRep.findUnique.mockResolvedValue({
        id: 'rep-1',
        attemptId: 'attempt-0',
        question: QUESTION,
        attempt: {
          id: 'attempt-0',
          verdict: 'v',
          score: 7,
          scoreLabel: 'almost',
          covered: [],
          missed: [],
          xpEarned: 35,
          followUpQuestion: null,
          followUpAnsweredAt: null,
        },
      });
      await expect(
        service.submitDailyAnswer('user-1', DTO),
      ).rejects.toBeInstanceOf(RepAlreadyCompletedException);
      expect(gradeAnswer).not.toHaveBeenCalled();
    });

    it('grades, persists, awards banded XP, ticks the shared streak', async () => {
      prisma.dailyRep.findUnique.mockResolvedValue({
        id: 'rep-1',
        attemptId: null,
        question: QUESTION,
        attempt: null,
      });

      const result = await service.submitDailyAnswer('user-1', DTO);

      expect(result.score).toBe(9);
      expect(result.scoreLabel).toBe('strong');
      expect(result.xpEarned).toBe(DAILY_XP.strong);
      expect(result.followUp).toEqual({
        id: 'attempt-1',
        question: GRADING.followUp,
        xpBonus: FOLLOW_UP_XP,
      });
      expect(result.streak).toEqual({
        current: 13,
        longest: 13,
        isNewRecord: true,
        extendedToday: true,
        freezeApplied: false,
      });
      expect(result.celebrate).toBe(true);
      expect(tickGlobalStreak).toHaveBeenCalledWith('user-1');

      const tx = prisma.__tx;
      expect(tx.repAttempt.create).toHaveBeenCalled();
      expect(tx.dailyRep.updateMany).toHaveBeenCalledWith({
        where: { id: 'rep-1', attemptId: null },
        data: { attemptId: 'attempt-1' },
      });
      expect(tx.learnerProfile.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            userId_category: {
              userId: 'user-1',
              category: QUESTION.interviewCategory,
            },
          },
        }),
      );
    });

    it('409s when a concurrent submit wins the completion race', async () => {
      prisma.dailyRep.findUnique.mockResolvedValue({
        id: 'rep-1',
        attemptId: null,
        question: QUESTION,
        attempt: null,
      });
      prisma.__tx.dailyRep.updateMany.mockResolvedValue({ count: 0 });
      await expect(
        service.submitDailyAnswer('user-1', DTO),
      ).rejects.toBeInstanceOf(RepAlreadyCompletedException);
    });
  });

  describe('submitDrillAnswer', () => {
    const DTO = { transcript: 'answer', inputMode: 'typed' as const };

    it('gates free users at the daily drill limit', async () => {
      prisma.interviewQuestion.findUnique.mockResolvedValue(QUESTION);
      prisma.repAttempt.count.mockResolvedValue(3);
      await expect(
        service.submitDrillAnswer('user-1', 'url-shortener', DTO),
      ).rejects.toBeInstanceOf(UpgradeRequiredException);
      expect(gradeAnswer).not.toHaveBeenCalled();
    });

    it('lets Pro users drill without limits and never celebrates', async () => {
      getUserPlan.mockResolvedValue({ slug: 'pro', price: 2900 });
      prisma.interviewQuestion.findUnique.mockResolvedValue(QUESTION);
      const result = await service.submitDrillAnswer(
        'user-1',
        'url-shortener',
        DTO,
      );
      expect(result.celebrate).toBe(false);
      expect(result.xpEarned).toBe(25); // DRILL_XP.strong
      expect(prisma.repAttempt.count).not.toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ source: RepSource.DRILL }),
        }),
      );
    });

    it('404s unknown or coding questions', async () => {
      prisma.interviewQuestion.findUnique.mockResolvedValue({
        ...QUESTION,
        isCodingQuestion: true,
      });
      await expect(
        service.submitDrillAnswer('user-1', 'url-shortener', DTO),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('submitFollowUp', () => {
    const ATTEMPT = {
      id: 'attempt-1',
      userId: 'user-1',
      language: 'en',
      followUpQuestion: 'What about overflow?',
      followUpAnsweredAt: null,
      question: { title: QUESTION.title, interviewCategory: 'SYSTEM_DESIGN' },
    };
    const DTO = {
      transcript: 'wrap the keyspace',
      inputMode: 'voice' as const,
    };

    it('awards full bonus XP when the gap is addressed', async () => {
      prisma.repAttempt.findUnique.mockResolvedValue(ATTEMPT);
      const result = await service.submitFollowUp('user-1', 'attempt-1', DTO);
      expect(result.addressed).toBe(true);
      expect(result.xpEarned).toBe(FOLLOW_UP_XP);
    });

    it('409s when the follow-up was already answered', async () => {
      prisma.repAttempt.findUnique.mockResolvedValue({
        ...ATTEMPT,
        followUpAnsweredAt: new Date(),
      });
      await expect(
        service.submitFollowUp('user-1', 'attempt-1', DTO),
      ).rejects.toBeInstanceOf(FollowUpAlreadyAnsweredException);
    });

    it("404s another user's attempt", async () => {
      prisma.repAttempt.findUnique.mockResolvedValue({
        ...ATTEMPT,
        userId: 'someone-else',
      });
      await expect(
        service.submitFollowUp('user-1', 'attempt-1', DTO),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('getHome', () => {
    it('aggregates daily rep, streak with week strip, level and plan', async () => {
      prisma.dailyRep.findUnique.mockResolvedValue({
        id: 'rep-1',
        questionId: QUESTION.id,
        attemptId: null,
        question: QUESTION,
        attempt: null,
      });
      const home = await service.getHome('user-1');
      expect(home.dailyRep.status).toBe('pending');
      expect(home.dailyRep.questionSlug).toBe('url-shortener');
      expect(home.dailyRep.categoryGroup).toBe('engineering');
      expect(home.streak.current).toBe(12);
      expect(home.streak.week).toHaveLength(7);
      expect(home.streak.week[6].status).toBe('today');
      expect(home.level.levelName).toBe('Load Balancer');
      expect(home.level.nextLevelXp).toBe(1500);
      expect(home.isPro).toBe(false);
    });

    it('marks days with attempts as done in the week strip', async () => {
      prisma.dailyRep.findUnique.mockResolvedValue({
        id: 'rep-1',
        questionId: QUESTION.id,
        attemptId: null,
        question: QUESTION,
        attempt: null,
      });
      const yesterday = new Date(Date.now() - 86400000);
      prisma.repAttempt.findMany.mockImplementation(({ select }) =>
        select?.createdAt
          ? Promise.resolve([{ createdAt: yesterday }])
          : Promise.resolve([]),
      );
      const home = await service.getHome('user-1');
      expect(home.streak.week[5].status).toBe('done');
    });
  });
});
