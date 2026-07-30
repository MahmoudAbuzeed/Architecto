import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import {
  LearnCategory,
  LearningTrack,
  Prisma,
  RepSource,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LearnGamificationService } from '../learn/learn-gamification.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';
import { RepService } from './rep.service';
import { RepGradingService } from './rep-grading.service';
import {
  FollowUpAlreadyAnsweredException,
  ProbeAlreadyAnsweredException,
  RepAlreadyCompletedException,
  RepSessionCompleteException,
  RepSessionExpiredException,
} from './exceptions/rep.exceptions';
import {
  DAILY_XP,
  FOLLOW_UP_XP,
  PROBE_CONSOLATION_XP,
  PROBE_XP,
  REP_TARGET_SECONDS,
  SESSION_MASTERY_BONUS_XP,
} from './rep.config';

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
    update: jest.fn().mockResolvedValue({}),
    updateMany: jest.fn().mockResolvedValue({ count: 1 }),
  },
  repProbe: {
    create: jest.fn().mockResolvedValue({}),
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
    updateMany: jest.fn().mockResolvedValue({ count: 1 }),
    aggregate: jest.fn(),
  },
  interviewQuestion: {
    findMany: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn(),
    findFirst: jest.fn().mockResolvedValue(null),
    count: jest.fn().mockResolvedValue(0),
    update: jest.fn().mockResolvedValue({}),
    groupBy: jest.fn().mockResolvedValue([]),
  },
  learnTopic: {
    groupBy: jest.fn().mockResolvedValue([]),
    findUnique: jest.fn().mockResolvedValue(null),
    findFirst: jest.fn().mockResolvedValue(null),
  },
  learnerProfile: {
    aggregate: jest.fn().mockResolvedValue({ _sum: { xp: 1240 } }),
    findMany: jest.fn().mockResolvedValue([]),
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

  let gradeProbe: jest.Mock;

  beforeEach(async () => {
    prisma = mockPrisma();
    gradeAnswer = jest.fn().mockResolvedValue(GRADING);
    gradeFollowUp = jest
      .fn()
      .mockResolvedValue({ addressed: true, feedback: 'Nice save.' });
    gradeProbe = jest.fn().mockResolvedValue({
      addressed: true,
      feedback: 'Gap closed.',
      remainingGaps: [],
      nextProbe: null,
      combinedScore: 8,
      combinedVerdict: 'Redemption arc complete.',
    });
    getGlobalStreak = jest.fn().mockResolvedValue(STREAK);
    tickGlobalStreak = jest.fn().mockResolvedValue(TICKED);
    getUserPlan = jest.fn().mockResolvedValue({ slug: 'free', price: 0 });

    const moduleRef = await Test.createTestingModule({
      providers: [
        RepService,
        { provide: PrismaService, useValue: prisma },
        {
          provide: RepGradingService,
          useValue: { gradeAnswer, gradeFollowUp, gradeProbe },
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

  describe('probing sessions (submit with probing: true)', () => {
    const DTO = {
      transcript: 'Token bucket in Redis...',
      inputMode: 'voice' as const,
      language: 'en',
      probing: true,
    };

    beforeEach(() => {
      prisma.dailyRep.findUnique.mockResolvedValue({
        id: 'rep-1',
        attemptId: null,
        question: QUESTION,
        attempt: null,
      });
    });

    it('opens a PROBING session with probe #1 when the answer has gaps', async () => {
      const result = await service.submitDailyAnswer('user-1', DTO);

      expect(result.session).toEqual({
        status: 'probing',
        probesUsed: 0,
        maxProbes: 1, // free plan cap
        probe: { index: 1, question: GRADING.followUp, targetGap: 'Caching' },
      });
      expect(result.followUp).toBeNull();
      // XP/streak/daily marking land on the FIRST answer, like the legacy flow.
      expect(result.xpEarned).toBe(DAILY_XP.strong);
      expect(tickGlobalStreak).toHaveBeenCalledWith('user-1');

      const tx = prisma.__tx;
      const created = tx.repAttempt.create.mock.calls[0][0].data;
      expect(created.status).toBe('PROBING');
      expect(created.maxProbes).toBe(1);
      expect(created.followUpQuestion).toBeNull();
      expect(tx.dailyRep.updateMany).toHaveBeenCalledWith({
        where: { id: 'rep-1', attemptId: null },
        data: { attemptId: 'attempt-1' },
      });
      expect(tx.repProbe.create).toHaveBeenCalledWith({
        data: {
          attemptId: 'attempt-1',
          index: 1,
          question: GRADING.followUp,
          targetGap: 'Caching',
        },
      });
    });

    it('caps maxProbes at the plan ceiling and the open gap count', async () => {
      getUserPlan.mockResolvedValue({ slug: 'pro', price: 2900 });
      gradeAnswer.mockResolvedValue({
        ...GRADING,
        score: 4,
        missed: ['Caching', 'Sharding', 'Consistency', 'Backpressure'],
      });
      const result = await service.submitDailyAnswer('user-1', DTO);
      expect(result.session?.maxProbes).toBe(3); // MAX_PROBES for paid plans
    });

    it('completes immediately when the answer is strong and gap-free', async () => {
      gradeAnswer.mockResolvedValue({ ...GRADING, missed: [] });
      const result = await service.submitDailyAnswer('user-1', DTO);
      expect(result.session).toEqual({
        status: 'complete',
        probesUsed: 0,
        maxProbes: 0,
        probe: null,
      });
      expect(result.followUp).toBeNull();
      const created = prisma.__tx.repAttempt.create.mock.calls[0][0].data;
      expect(created.status).toBe('COMPLETED');
      expect(created.completedAt).toBeInstanceOf(Date);
      expect(prisma.__tx.repProbe.create).not.toHaveBeenCalled();
    });

    it('keeps the legacy path byte-identical when probing is absent', async () => {
      const result = await service.submitDailyAnswer('user-1', {
        transcript: DTO.transcript,
        inputMode: DTO.inputMode,
        language: DTO.language,
      });
      expect(result).not.toHaveProperty('session');
      expect(result.followUp).toEqual({
        id: 'attempt-1',
        question: GRADING.followUp,
        xpBonus: FOLLOW_UP_XP,
      });
      const created = prisma.__tx.repAttempt.create.mock.calls[0][0].data;
      expect(created.followUpQuestion).toBe(GRADING.followUp);
      expect(created).not.toHaveProperty('status');
      expect(prisma.__tx.repProbe.create).not.toHaveBeenCalled();
    });
  });

  describe('submitProbe', () => {
    const OPEN_PROBE = {
      id: 'probe-1',
      attemptId: 'attempt-1',
      index: 1,
      question: 'What about cache invalidation?',
      targetGap: 'Caching',
      transcript: null,
      inputMode: null,
      addressed: null,
      feedback: null,
      xpEarned: 0,
      answeredAt: null,
    };
    const PROBING_ATTEMPT = {
      id: 'attempt-1',
      userId: 'user-1',
      status: 'PROBING',
      maxProbes: 2,
      score: 5,
      scoreLabel: 'almost',
      verdict: 'v',
      covered: ['Redirects'],
      missed: ['Caching', 'Sharding'],
      transcript: 'initial answer',
      language: 'en',
      finalScore: null,
      finalVerdict: null,
      createdAt: new Date(),
      probes: [OPEN_PROBE],
      question: {
        title: QUESTION.title,
        keyTopics: QUESTION.keyTopics,
        interviewCategory: 'SYSTEM_DESIGN',
      },
    };
    const DTO = {
      transcript: 'invalidate via pub/sub',
      inputMode: 'voice' as const,
    };

    it('answers the probe and hands out the next one', async () => {
      prisma.repAttempt.findUnique.mockResolvedValue(PROBING_ATTEMPT);
      gradeProbe.mockResolvedValue({
        addressed: true,
        feedback: 'Solid.',
        remainingGaps: ['Sharding'],
        nextProbe: 'How would you shard?',
        combinedScore: 7,
        combinedVerdict: 'cv',
      });

      const result = await service.submitProbe('user-1', 'attempt-1', DTO);

      expect(gradeProbe).toHaveBeenCalledWith(
        expect.objectContaining({
          openGaps: ['Caching', 'Sharding'],
          probeQuestion: OPEN_PROBE.question,
          initialScore: 5,
        }),
      );
      expect(result.probeIndex).toBe(1);
      expect(result.addressed).toBe(true);
      expect(result.xpEarned).toBe(PROBE_XP);
      expect(result.session).toEqual({
        status: 'probing',
        probesUsed: 1,
        maxProbes: 2,
        probe: {
          index: 2,
          question: 'How would you shard?',
          targetGap: 'Sharding',
        },
      });
      expect(result.final).toBeNull();

      const tx = prisma.__tx;
      expect(tx.repProbe.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'probe-1', answeredAt: null } }),
      );
      expect(tx.repProbe.create).toHaveBeenCalledWith({
        data: {
          attemptId: 'attempt-1',
          index: 2,
          question: 'How would you shard?',
          targetGap: 'Sharding',
        },
      });
      expect(tx.repAttempt.update).not.toHaveBeenCalled();
    });

    it('completes at the probe budget with a monotonic final score', async () => {
      prisma.repAttempt.findUnique.mockResolvedValue({
        ...PROBING_ATTEMPT,
        maxProbes: 1,
      });
      gradeProbe.mockResolvedValue({
        addressed: false,
        feedback: 'Not quite.',
        remainingGaps: ['Caching', 'Sharding'],
        nextProbe: 'Try again?',
        combinedScore: 3, // grader dipped below the initial score
        combinedVerdict: 'cv',
      });

      const result = await service.submitProbe('user-1', 'attempt-1', DTO);

      expect(result.session?.status).toBe('complete');
      expect(result.final).toEqual({
        score: 5, // max(initial 5, combined 3) — probing never hurts
        scoreLabel: 'almost',
        verdict: 'cv',
        bonusXp: 0,
        remainingGaps: ['Caching', 'Sharding'],
      });
      expect(prisma.__tx.repAttempt.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ status: 'PROBING' }),
          data: expect.objectContaining({
            status: 'COMPLETED',
            finalScore: 5,
          }),
        }),
      );
      expect(prisma.__tx.repProbe.create).not.toHaveBeenCalled();
    });

    it('awards the mastery bonus when every gap closes', async () => {
      prisma.repAttempt.findUnique.mockResolvedValue(PROBING_ATTEMPT);
      gradeProbe.mockResolvedValue({
        addressed: true,
        feedback: 'All covered.',
        remainingGaps: [],
        nextProbe: null,
        combinedScore: 9,
        combinedVerdict: 'cv',
      });
      const result = await service.submitProbe('user-1', 'attempt-1', DTO);
      expect(result.final).toEqual({
        score: 9,
        scoreLabel: 'strong',
        verdict: 'cv',
        bonusXp: SESSION_MASTERY_BONUS_XP,
        remainingGaps: [],
      });
      const upsert = prisma.__tx.learnerProfile.upsert.mock.calls[0][0];
      expect(upsert.update.xp.increment).toBe(
        PROBE_XP + SESSION_MASTERY_BONUS_XP,
      );
    });

    it('derives open gaps from the last answered probe, not from targetGap (no resurrection)', async () => {
      // missed A,B,C; probe 1 targeted A but the grader closed A AND B,
      // leaving only C. The rebuild-from-targetGap logic would resurrect B.
      prisma.repAttempt.findUnique.mockResolvedValue({
        ...PROBING_ATTEMPT,
        maxProbes: 3,
        missed: ['A', 'B', 'C'],
        probes: [
          {
            ...OPEN_PROBE,
            index: 1,
            targetGap: 'A',
            addressed: true,
            answeredAt: new Date(),
            remainingGaps: ['C'],
          },
          { ...OPEN_PROBE, id: 'probe-2', index: 2, targetGap: 'C' },
        ],
      });
      gradeProbe.mockResolvedValue({
        addressed: true,
        feedback: 'ok',
        remainingGaps: [],
        nextProbe: null,
        combinedScore: 8,
        combinedVerdict: 'cv',
      });

      await service.submitProbe('user-1', 'attempt-1', DTO);

      expect(gradeProbe).toHaveBeenCalledWith(
        expect.objectContaining({ openGaps: ['C'] }),
      );
      // Persist the grader's authoritative remaining set for the next turn.
      expect(prisma.__tx.repProbe.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ remainingGaps: [] }),
        }),
      );
    });

    it('withholds the mastery bonus on a score-only session (no gaps) and on failed answers', async () => {
      // Session opened by a weak score with no missed topics: openGaps=[] means
      // the subset guard forces remainingGaps=[], but there was nothing to
      // master — a failed probe must earn only the consolation XP.
      prisma.repAttempt.findUnique.mockResolvedValue({
        ...PROBING_ATTEMPT,
        maxProbes: 1,
        missed: [],
      });
      gradeProbe.mockResolvedValue({
        addressed: false,
        feedback: 'still off',
        remainingGaps: [],
        nextProbe: null,
        combinedScore: 6,
        combinedVerdict: 'cv',
      });

      const result = await service.submitProbe('user-1', 'attempt-1', DTO);

      expect(result.final?.bonusXp).toBe(0);
      const upsert = prisma.__tx.learnerProfile.upsert.mock.calls[0][0];
      expect(upsert.update.xp.increment).toBe(PROBE_CONSOLATION_XP);
    });

    it('freezes an expired session on the improved probe score, not the initial one', async () => {
      const stale = {
        ...PROBING_ATTEMPT,
        createdAt: new Date(Date.now() - 25 * 3600000),
        finalScore: 8, // a prior probe already lifted it above the initial 5
        finalVerdict: 'better',
      };
      prisma.repAttempt.findUnique
        .mockResolvedValueOnce(stale)
        .mockResolvedValueOnce({ ...stale, status: 'COMPLETED' });
      await expect(
        service.submitProbe('user-1', 'attempt-1', DTO),
      ).rejects.toBeInstanceOf(RepSessionExpiredException);
      expect(prisma.repAttempt.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ finalScore: 8, finalVerdict: 'better' }),
        }),
      );
    });

    it('409s when a concurrent submit answers the probe first', async () => {
      prisma.repAttempt.findUnique.mockResolvedValue(PROBING_ATTEMPT);
      prisma.__tx.repProbe.updateMany.mockResolvedValue({ count: 0 });
      await expect(
        service.submitProbe('user-1', 'attempt-1', DTO),
      ).rejects.toBeInstanceOf(ProbeAlreadyAnsweredException);
    });

    it('409s on an already-completed session without grading', async () => {
      prisma.repAttempt.findUnique.mockResolvedValue({
        ...PROBING_ATTEMPT,
        status: 'COMPLETED',
      });
      await expect(
        service.submitProbe('user-1', 'attempt-1', DTO),
      ).rejects.toBeInstanceOf(RepSessionCompleteException);
      expect(gradeProbe).not.toHaveBeenCalled();
    });

    it('lazily finalizes an expired session and 409s', async () => {
      const stale = {
        ...PROBING_ATTEMPT,
        createdAt: new Date(Date.now() - 25 * 3600000),
      };
      prisma.repAttempt.findUnique
        .mockResolvedValueOnce(stale)
        .mockResolvedValueOnce({
          ...stale,
          status: 'COMPLETED',
          finalScore: 5,
          finalVerdict: 'v',
        });
      await expect(
        service.submitProbe('user-1', 'attempt-1', DTO),
      ).rejects.toBeInstanceOf(RepSessionExpiredException);
      expect(prisma.repAttempt.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            id: 'attempt-1',
            status: 'PROBING',
          }),
          data: expect.objectContaining({
            status: 'COMPLETED',
            finalScore: 5,
          }),
        }),
      );
      expect(gradeProbe).not.toHaveBeenCalled();
    });

    it("404s another user's attempt", async () => {
      prisma.repAttempt.findUnique.mockResolvedValue({
        ...PROBING_ATTEMPT,
        userId: 'someone-else',
      });
      await expect(
        service.submitProbe('user-1', 'attempt-1', DTO),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('getDrills', () => {
    it('filters by category (over track and group) and reports hasMore', async () => {
      prisma.interviewQuestion.findMany.mockResolvedValue([
        {
          id: 'q-1',
          slug: 'url-shortener',
          title: 'Design a URL shortener',
          difficulty: 'easy',
          estimatedMinutes: 25,
          interviewCategory: 'SYSTEM_DESIGN',
        },
      ]);
      prisma.interviewQuestion.count.mockResolvedValue(120);

      const result = await service.getDrills('user-1', {
        category: LearnCategory.SYSTEM_DESIGN,
        track: LearningTrack.WEB_DEVELOPMENT,
        group: 'product',
        page: 1,
        limit: 50,
      });

      const { where } = prisma.interviewQuestion.findMany.mock.calls[0][0];
      expect(where.interviewCategory).toBe(LearnCategory.SYSTEM_DESIGN);
      expect(result.hasMore).toBe(true);
      expect(result.questions[0]).toMatchObject({
        estimatedSeconds: REP_TARGET_SECONDS,
        estimatedMinutes: 25,
        category: 'SYSTEM_DESIGN',
      });
    });

    it('expands a track filter to its branch categories (plus fundamentals)', async () => {
      await service.getDrills('user-1', { track: LearningTrack.SYSTEM_DESIGN });
      const { where } = prisma.interviewQuestion.findMany.mock.calls[0][0];
      expect(where.interviewCategory.in).toEqual(
        expect.arrayContaining(['SYSTEM_DESIGN', 'PROBLEM_SOLVING']),
      );
    });

    it('reports hasMore=false on the last page', async () => {
      prisma.interviewQuestion.count.mockResolvedValue(120);
      const result = await service.getDrills('user-1', { page: 3, limit: 50 });
      expect(result.hasMore).toBe(false);
    });
  });

  describe('getTracks', () => {
    it('returns every track with per-branch progress and drill counts', async () => {
      prisma.user.findUnique.mockResolvedValue({
        primaryTrack: 'SYSTEM_DESIGN',
        additionalTracks: ['FUNDAMENTALS'],
      });
      prisma.learnerProfile.findMany.mockResolvedValue([
        { category: 'SYSTEM_DESIGN', completedTopics: ['t1', 't2'] },
        { category: 'PROBLEM_SOLVING', completedTopics: ['t3'] },
      ]);
      prisma.learnTopic.groupBy.mockResolvedValue([
        { category: 'SYSTEM_DESIGN', _count: 10 },
        { category: 'MICROSERVICES', _count: 5 },
        { category: 'PROBLEM_SOLVING', _count: 4 },
      ]);
      prisma.interviewQuestion.groupBy.mockResolvedValue([
        { interviewCategory: 'SYSTEM_DESIGN', _count: 42 },
        { interviewCategory: 'PROBLEM_SOLVING', _count: 7 },
      ]);

      const payload = await service.getTracks('user-1');
      const { tracks } = payload;

      expect(payload.primaryTrack).toBe('SYSTEM_DESIGN');
      expect(payload.additionalTracks).toEqual(['FUNDAMENTALS']);
      expect(tracks).toHaveLength(Object.values(LearningTrack).length);
      const systemDesign = tracks.find((t) => t.track === 'SYSTEM_DESIGN');
      expect(systemDesign).toEqual({
        track: 'SYSTEM_DESIGN',
        label: 'Architecture',
        icon: 'Component',
        hex: '#3b82f6',
        isPrimary: true,
        isAdditional: false,
        topicsCompleted: 2,
        topicsTotal: 15,
        percentComplete: 13,
        drillCount: 42,
      });
      // FUNDAMENTALS is its own row — never folded into other tracks.
      const fundamentals = tracks.find((t) => t.track === 'FUNDAMENTALS');
      expect(fundamentals).toMatchObject({
        isPrimary: false,
        isAdditional: true,
        topicsCompleted: 1,
        topicsTotal: 4,
        percentComplete: 25,
        drillCount: 7,
      });
    });
  });

  describe('getTrackDetail', () => {
    it('returns category rows with topic and drill progress', async () => {
      prisma.learnerProfile.findMany.mockResolvedValue([
        {
          category: 'SYSTEM_DESIGN',
          completedTopics: ['t1'],
          currentTopicSlug: 'caching-basics',
        },
      ]);
      prisma.learnTopic.groupBy.mockResolvedValue([
        { category: 'SYSTEM_DESIGN', _count: 8 },
      ]);
      prisma.interviewQuestion.groupBy.mockResolvedValue([
        { interviewCategory: 'SYSTEM_DESIGN', _count: 12 },
      ]);
      prisma.repAttempt.findMany.mockResolvedValue([
        { questionId: 'q-1', question: { interviewCategory: 'SYSTEM_DESIGN' } },
        { questionId: 'q-2', question: { interviewCategory: 'SYSTEM_DESIGN' } },
      ]);

      const detail = await service.getTrackDetail(
        'user-1',
        LearningTrack.SYSTEM_DESIGN,
      );

      expect(detail.track).toBe('SYSTEM_DESIGN');
      expect(detail.label).toBe('Architecture');
      expect(detail.topicsCompleted).toBe(1);
      expect(detail.topicsTotal).toBe(8);
      expect(detail.percentComplete).toBe(13);
      const sd = detail.categories.find((c) => c.slug === 'SYSTEM_DESIGN');
      expect(sd).toEqual({
        slug: 'SYSTEM_DESIGN',
        name: 'System Design',
        icon: 'Server',
        topicsTotal: 8,
        topicsCompleted: 1,
        percentComplete: 13,
        currentTopicSlug: 'caching-basics',
        drillCount: 12,
        drillsDone: 2,
      });
      // Categories without any activity still appear, zeroed.
      const micro = detail.categories.find((c) => c.slug === 'MICROSERVICES');
      expect(micro).toMatchObject({
        topicsCompleted: 0,
        drillsDone: 0,
        currentTopicSlug: null,
      });
    });
  });

  describe('getHome continueTrack + session block', () => {
    beforeEach(() => {
      prisma.dailyRep.findUnique.mockResolvedValue({
        id: 'rep-1',
        questionId: QUESTION.id,
        attemptId: null,
        question: QUESTION,
        attempt: null,
      });
    });

    it('is null when the user has no primary track', async () => {
      const home = await service.getHome('user-1');
      expect(home.continueTrack).toBeNull();
    });

    it('surfaces the current topic and next unanswered drill', async () => {
      prisma.user.findUnique.mockResolvedValue({
        primaryTrack: 'SYSTEM_DESIGN',
        additionalTracks: [],
      });
      prisma.learnerProfile.findMany.mockResolvedValue([
        {
          category: 'SYSTEM_DESIGN',
          completedTopics: ['t1'],
          currentTopicSlug: 'caching-basics',
          lastActivityAt: new Date(),
        },
      ]);
      prisma.learnTopic.groupBy.mockResolvedValue([
        { category: 'SYSTEM_DESIGN', _count: 10 },
      ]);
      prisma.learnTopic.findUnique.mockResolvedValue({
        slug: 'caching-basics',
        title: 'Caching Basics',
        category: 'SYSTEM_DESIGN',
        isActive: true,
      });
      prisma.interviewQuestion.findFirst.mockResolvedValue({
        slug: 'design-a-cdn',
        title: 'Design a CDN',
        description: 'Serve content globally.',
        difficulty: 'medium',
        interviewCategory: 'SYSTEM_DESIGN',
      });

      const home = await service.getHome('user-1');

      expect(home.continueTrack).toEqual({
        track: 'SYSTEM_DESIGN',
        label: 'Architecture',
        icon: 'Component',
        hex: '#3b82f6',
        topicsCompleted: 1,
        topicsTotal: 10,
        percentComplete: 10,
        currentTopic: {
          slug: 'caching-basics',
          title: 'Caching Basics',
          category: 'SYSTEM_DESIGN',
        },
        nextDrill: {
          questionSlug: 'design-a-cdn',
          title: 'Design a CDN',
          prompt: 'Serve content globally.',
          difficulty: 'medium',
          category: 'SYSTEM_DESIGN',
        },
      });
      expect(home.dailyRep.estimatedSeconds).toBe(REP_TARGET_SECONDS);
    });

    it('falls back to the first uncompleted topic when nothing is in progress', async () => {
      prisma.user.findUnique.mockResolvedValue({
        primaryTrack: 'SYSTEM_DESIGN',
        additionalTracks: [],
      });
      prisma.learnTopic.groupBy.mockResolvedValue([
        { category: 'SYSTEM_DESIGN', _count: 10 },
      ]);
      prisma.learnTopic.findFirst.mockResolvedValue({
        slug: 'sd-intro',
        title: 'Intro to System Design',
        category: 'SYSTEM_DESIGN',
      });
      const home = await service.getHome('user-1');
      expect(home.continueTrack?.currentTopic?.slug).toBe('sd-intro');
    });

    it('exposes the probing session block on the daily attempt', async () => {
      prisma.dailyRep.findUnique.mockResolvedValue({
        id: 'rep-1',
        questionId: QUESTION.id,
        attemptId: 'attempt-1',
        question: QUESTION,
        attempt: {
          id: 'attempt-1',
          status: 'PROBING',
          maxProbes: 2,
          finalScore: null,
          finalVerdict: null,
          createdAt: new Date(),
          verdict: 'v',
          score: 5,
          scoreLabel: 'almost',
          covered: [],
          missed: ['Caching'],
          xpEarned: 35,
          followUpQuestion: null,
          followUpAnsweredAt: null,
          probes: [
            { index: 1, question: 'Q1', targetGap: 'Caching', answeredAt: null },
          ],
        },
      });
      const home = await service.getHome('user-1');
      expect(home.dailyRep.attempt?.session).toEqual({
        status: 'probing',
        probesUsed: 0,
        maxProbes: 2,
        probe: { index: 1, question: 'Q1', targetGap: 'Caching' },
        finalScore: null,
        finalVerdict: null,
      });
    });

    it('omits the session block on legacy single-shot attempts', async () => {
      prisma.dailyRep.findUnique.mockResolvedValue({
        id: 'rep-1',
        questionId: QUESTION.id,
        attemptId: 'attempt-1',
        question: QUESTION,
        attempt: {
          id: 'attempt-1',
          status: 'COMPLETED',
          maxProbes: 0,
          finalScore: null,
          finalVerdict: null,
          createdAt: new Date(),
          verdict: 'v',
          score: 7,
          scoreLabel: 'almost',
          covered: [],
          missed: [],
          xpEarned: 35,
          followUpQuestion: 'What about overflow?',
          followUpAnsweredAt: null,
          probes: [],
        },
      });
      const home = await service.getHome('user-1');
      expect(home.dailyRep.attempt).not.toHaveProperty('session');
      expect(home.dailyRep.attempt?.followUp).toEqual({
        id: 'attempt-1',
        question: 'What about overflow?',
        xpBonus: FOLLOW_UP_XP,
      });
    });

    it('lazily finalizes a stale probing daily attempt on read', async () => {
      const stale = {
        id: 'attempt-1',
        status: 'PROBING',
        maxProbes: 2,
        finalScore: null,
        finalVerdict: null,
        createdAt: new Date(Date.now() - 25 * 3600000),
        verdict: 'v',
        score: 5,
        scoreLabel: 'almost',
        covered: [],
        missed: ['Caching'],
        xpEarned: 35,
        followUpQuestion: null,
        followUpAnsweredAt: null,
        probes: [{ index: 1, question: 'Q1', answeredAt: null }],
      };
      prisma.dailyRep.findUnique.mockResolvedValue({
        id: 'rep-1',
        questionId: QUESTION.id,
        attemptId: 'attempt-1',
        question: QUESTION,
        attempt: stale,
      });
      prisma.repAttempt.findUnique.mockResolvedValue({
        ...stale,
        status: 'COMPLETED',
        finalScore: 5,
        finalVerdict: 'v',
        completedAt: new Date(),
      });

      const home = await service.getHome('user-1');

      expect(prisma.repAttempt.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            id: 'attempt-1',
            status: 'PROBING',
          }),
        }),
      );
      expect(home.dailyRep.attempt?.session).toMatchObject({
        status: 'complete',
        finalScore: 5,
      });
    });
  });

  describe('getStats probing consistency', () => {
    it('counts probe XP + mastery bonus and reports the improved final score', async () => {
      // A probing daily: initial score 5 / 20 XP, then probes added probeXp
      // (2×15 + 10 bonus = 40) and lifted the score to finalScore 8.
      const attempt = {
        id: 'a-1',
        createdAt: new Date(),
        source: 'DAILY',
        score: 5,
        finalScore: 8,
        scoreLabel: 'almost',
        xpEarned: 20,
        followUpXp: 0,
        probeXp: 40,
        question: { title: 'Design a URL shortener' },
      };
      prisma.repAttempt.count
        .mockResolvedValueOnce(1) // total reps
        .mockResolvedValueOnce(0); // drills
      prisma.repAttempt.findMany
        .mockResolvedValueOnce([{ score: 5, finalScore: 8 }]) // effective scores
        .mockResolvedValueOnce([attempt]); // recent rows

      const stats = await service.getStats('user-1');

      expect(stats.totals.averageScore).toBe(8);
      expect(stats.totals.bestScore).toBe(8);
      const [recent] = stats.recent;
      expect(recent.score).toBe(8);
      expect(recent.scoreLabel).toBe('strong');
      expect(recent.xpEarned).toBe(60); // 20 + 0 + 40
      expect(stats.history[0].xpEarned).toBe(60);
      expect(stats.history[0].bestScore).toBe(8);
    });
  });
});
