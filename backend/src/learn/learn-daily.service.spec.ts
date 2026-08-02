import { Test } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { LearningTrack, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { LearnService } from './learn.service';
import { LearnGamificationService } from './learn-gamification.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';
import { LearnDailyService } from './learn-daily.service';
import {
  userDateKey,
  stripMarkdownForSpeech,
  normalizeLessonLanguage,
} from './learn-daily.config';

// A Pro plan (price > 0) exempts the topic-browse gate; a free plan (price 0)
// is what triggers UPGRADE_REQUIRED. See assertProForBrowse.
const PRO_PLAN = { slug: 'pro', price: 2900 };
const FREE_PLAN = { slug: 'free', price: 0 };

// A valid lesson the LLM would return.
const validRaw = {
  title: 'Caching Basics',
  hook: 'Ever wondered why some pages load instantly?',
  body: Array.from({ length: 320 }, (_, i) => `word${i}`).join(' '),
  keyPoints: [
    'Caches trade freshness for speed',
    'TTLs bound staleness',
    'Invalidation is hard',
  ],
  questions: [
    {
      question: 'What does a cache primarily improve?',
      options: ['Latency', 'Correctness', 'Security', 'Storage'],
      correctIndex: 0,
      explanation: 'Caches serve hot data faster.',
    },
    {
      question: 'What bounds cache staleness?',
      options: ['TTL', 'CPU', 'RAM', 'Disk'],
      correctIndex: 0,
      explanation: 'A TTL caps how old a cached value can be.',
    },
    {
      question: 'Which is famously hard?',
      options: ['Reading', 'Invalidation', 'Writing', 'Logging'],
      correctIndex: 1,
      explanation: 'Cache invalidation is a classic hard problem.',
    },
  ],
};

// The DB row shape our sanitizer/grader read from.
const STORED_LESSON = {
  id: 'lesson-1',
  topicSlug: 'caching',
  language: 'en',
  version: 1,
  title: validRaw.title,
  hook: validRaw.hook,
  body: validRaw.body,
  keyPoints: validRaw.keyPoints,
  questions: validRaw.questions.map((q, i) => ({
    id: `q${i + 1}`,
    question: q.question,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
  })),
  model: 'claude-haiku',
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const STREAK = {
  currentStreak: 4,
  longestStreak: 7,
  lastActiveDay: null,
  freezesAvailable: 1,
  activeToday: false,
};

const mockPrisma = () => {
  const tx = {
    microLesson: {
      findFirst: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue(STORED_LESSON),
    },
  };
  return {
    user: {
      findUnique: jest.fn().mockResolvedValue({
        primaryTrack: LearningTrack.SYSTEM_DESIGN,
        timezone: 'UTC',
      }),
    },
    microLessonAttempt: {
      findUnique: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue({ id: 'attempt-1' }),
    },
    microLesson: {
      findFirst: jest.fn().mockResolvedValue(null),
      findUnique: jest.fn().mockResolvedValue(STORED_LESSON),
    },
    learnTopic: {
      findUnique: jest.fn().mockResolvedValue({
        slug: 'caching',
        title: 'Caching',
        description: 'How caches work.',
        learningObjectives: ['Understand TTLs'],
        category: 'SYSTEM_DESIGN',
        isActive: true,
      }),
      findFirst: jest.fn().mockResolvedValue({
        slug: 'caching',
        title: 'Caching',
        category: 'SYSTEM_DESIGN',
      }),
      groupBy: jest
        .fn()
        .mockResolvedValue([{ category: 'SYSTEM_DESIGN', _count: 10 }]),
    },
    learnerProfile: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn().mockResolvedValue(null),
    },
    $transaction: jest.fn().mockImplementation(async (fn) => fn(tx)),
    __tx: tx,
  };
};

describe('LearnDailyService', () => {
  let service: LearnDailyService;
  let prisma: ReturnType<typeof mockPrisma>;
  let generateText: jest.Mock;
  let completeTopic: jest.Mock;
  let getGlobalStreak: jest.Mock;
  let tickGlobalStreak: jest.Mock;
  let getUserPlan: jest.Mock;

  beforeEach(async () => {
    prisma = mockPrisma();
    generateText = jest.fn().mockResolvedValue({
      text: JSON.stringify(validRaw),
      usage: { model: 'claude-haiku' },
    });
    completeTopic = jest.fn().mockResolvedValue({ nextTopic: null });
    getGlobalStreak = jest.fn().mockResolvedValue(STREAK);
    tickGlobalStreak = jest.fn().mockResolvedValue({});
    // Default Pro so the existing topic-browse tests pass the gate; the gate
    // tests below override this to FREE_PLAN.
    getUserPlan = jest.fn().mockResolvedValue(PRO_PLAN);

    const moduleRef = await Test.createTestingModule({
      providers: [
        LearnDailyService,
        { provide: PrismaService, useValue: prisma },
        { provide: AiService, useValue: { generateText } },
        { provide: LearnService, useValue: { completeTopic } },
        {
          provide: LearnGamificationService,
          useValue: { getGlobalStreak, tickGlobalStreak },
        },
        { provide: PlanLimitService, useValue: { getUserPlan } },
      ],
    }).compile();
    service = moduleRef.get(LearnDailyService);
  });

  // ── config helpers ──────────────────────────────────────────────────

  describe('userDateKey', () => {
    it('rolls forward for east-of-UTC timezones at the same instant', () => {
      const instant = new Date('2026-07-30T16:30:00Z');
      expect(userDateKey(instant, 'Asia/Tokyo')).toBe('2026-07-31');
      expect(userDateKey(instant, 'America/Los_Angeles')).toBe('2026-07-30');
    });
    it('falls back to UTC for an invalid timezone', () => {
      const instant = new Date('2026-07-30T16:30:00Z');
      expect(userDateKey(instant, 'Not/AZone')).toBe('2026-07-30');
    });
  });

  describe('stripMarkdownForSpeech', () => {
    it('removes headings, bold, code fences and links', () => {
      const md =
        '## Title\nThis is **bold** and `code`.\n```js\nx=1\n```\nSee [docs](http://x).';
      const out = stripMarkdownForSpeech(md);
      expect(out).not.toContain('##');
      expect(out).not.toContain('**');
      expect(out).not.toContain('`');
      expect(out).not.toContain('http');
      expect(out).toContain('bold');
      expect(out).toContain('docs');
    });
  });

  describe('normalizeLessonLanguage', () => {
    it('strips region and clamps junk to en', () => {
      expect(normalizeLessonLanguage('ar-eg')).toBe('ar');
      expect(normalizeLessonLanguage('xx')).toBe('en');
      expect(normalizeLessonLanguage(undefined)).toBe('en');
    });
  });

  // ── topic selection ─────────────────────────────────────────────────

  describe('pickTodaysTopic', () => {
    it('prefers the most-recently-active uncompleted currentTopicSlug', async () => {
      prisma.learnerProfile.findMany.mockResolvedValue([
        {
          completedTopics: [],
          currentTopicSlug: 'load-balancing',
          lastActivityAt: new Date('2026-07-29'),
        },
        {
          completedTopics: [],
          currentTopicSlug: 'sharding',
          lastActivityAt: new Date('2026-07-30'),
        },
      ]);
      prisma.learnTopic.findUnique.mockResolvedValue({
        slug: 'sharding',
        title: 'Sharding',
        category: 'SYSTEM_DESIGN',
        isActive: true,
      });
      const topic = await service.pickTodaysTopic(
        userId(),
        LearningTrack.SYSTEM_DESIGN,
      );
      expect(topic?.slug).toBe('sharding');
    });

    it('skips a completed currentTopicSlug and falls through to first uncompleted', async () => {
      prisma.learnerProfile.findMany.mockResolvedValue([
        {
          completedTopics: ['sharding'],
          currentTopicSlug: 'sharding',
          lastActivityAt: new Date('2026-07-30'),
        },
      ]);
      prisma.learnTopic.findUnique.mockResolvedValue({
        slug: 'sharding',
        title: 'Sharding',
        category: 'SYSTEM_DESIGN',
        isActive: true,
      });
      prisma.learnTopic.findFirst.mockResolvedValue({
        slug: 'caching',
        title: 'Caching',
        category: 'SYSTEM_DESIGN',
      });
      const topic = await service.pickTodaysTopic(
        userId(),
        LearningTrack.SYSTEM_DESIGN,
      );
      expect(topic?.slug).toBe('caching');
      // ordered by level then order
      const orderBy = prisma.learnTopic.findFirst.mock.calls[0][0].orderBy;
      expect(orderBy).toEqual([{ level: 'asc' }, { order: 'asc' }]);
    });

    it('returns null when every topic is completed (track_complete)', async () => {
      prisma.learnerProfile.findMany.mockResolvedValue([
        {
          completedTopics: ['caching'],
          currentTopicSlug: null,
          lastActivityAt: null,
        },
      ]);
      prisma.learnTopic.findFirst.mockResolvedValue(null);
      const topic = await service.pickTodaysTopic(
        userId(),
        LearningTrack.SYSTEM_DESIGN,
      );
      expect(topic).toBeNull();
    });
  });

  // ── getDaily ────────────────────────────────────────────────────────

  describe('getDaily', () => {
    it('serves a ready lesson without leaking correctIndex/explanation', async () => {
      prisma.microLesson.findFirst.mockResolvedValue(STORED_LESSON);
      const res = await service.getDaily(
        userId(),
        LearningTrack.SYSTEM_DESIGN,
        'en',
      );
      expect(res.status).toBe('ready');
      expect(res.lesson?.lessonId).toBe('lesson-1');
      expect(res.questions).toHaveLength(3);
      const q = res.questions![0] as Record<string, unknown>;
      expect(Object.keys(q).sort()).toEqual(['id', 'options', 'question']);
      expect(q).not.toHaveProperty('correctIndex');
      expect(q).not.toHaveProperty('explanation');
    });

    it('returns completed with the attempt when today is already done', async () => {
      prisma.microLessonAttempt.findUnique.mockResolvedValue({
        topicSlug: 'caching',
        track: LearningTrack.SYSTEM_DESIGN,
        score: 2,
        total: 3,
        completedAt: new Date('2026-07-30T09:00:00Z'),
        lesson: STORED_LESSON,
      });
      const res = await service.getDaily(
        userId(),
        LearningTrack.SYSTEM_DESIGN,
        'en',
      );
      expect(res.status).toBe('completed');
      expect(res.attempt).toEqual({
        score: 2,
        total: 3,
        completedAt: '2026-07-30T09:00:00.000Z',
      });
    });

    it('returns track_complete when no topic remains', async () => {
      prisma.learnerProfile.findMany.mockResolvedValue([]);
      prisma.learnTopic.findFirst.mockResolvedValue(null);
      const res = await service.getDaily(
        userId(),
        LearningTrack.SYSTEM_DESIGN,
        'en',
      );
      expect(res.status).toBe('track_complete');
      expect(res.lesson).toBeNull();
    });
  });

  // ── generation ──────────────────────────────────────────────────────

  describe('lesson generation', () => {
    it('returns the cached lesson without calling the AI', async () => {
      prisma.microLesson.findFirst.mockResolvedValue(STORED_LESSON);
      await service.getDaily(userId(), LearningTrack.SYSTEM_DESIGN, 'en');
      expect(generateText).not.toHaveBeenCalled();
    });

    it('generates and persists when there is no cache', async () => {
      await service.getDaily(userId(), LearningTrack.SYSTEM_DESIGN, 'en');
      expect(generateText).toHaveBeenCalledTimes(1);
      expect(prisma.__tx.microLesson.create).toHaveBeenCalled();
    });

    it('retries once on invalid JSON then succeeds', async () => {
      generateText
        .mockResolvedValueOnce({ text: 'not json', usage: { model: 'm' } })
        .mockResolvedValueOnce({
          text: JSON.stringify(validRaw),
          usage: { model: 'm' },
        });
      await service.getDaily(userId(), LearningTrack.SYSTEM_DESIGN, 'en');
      expect(generateText).toHaveBeenCalledTimes(2);
    });

    it('throws after two failed generations', async () => {
      generateText.mockResolvedValue({
        text: 'garbage',
        usage: { model: 'm' },
      });
      await expect(
        service.getDaily(userId(), LearningTrack.SYSTEM_DESIGN, 'en'),
      ).rejects.toBeInstanceOf(InternalServerErrorException);
      expect(generateText).toHaveBeenCalledTimes(2);
    });

    it('rejects a lesson with the wrong option count', async () => {
      const bad = {
        ...validRaw,
        questions: [
          { ...validRaw.questions[0], options: ['A', 'B', 'C'] },
          validRaw.questions[1],
          validRaw.questions[2],
        ],
      };
      generateText.mockResolvedValue({
        text: JSON.stringify(bad),
        usage: { model: 'm' },
      });
      await expect(
        service.getDaily(userId(), LearningTrack.SYSTEM_DESIGN, 'en'),
      ).rejects.toBeInstanceOf(InternalServerErrorException);
    });

    it('re-reads the winner on a P2002 persist race', async () => {
      prisma.__tx.microLesson.create.mockRejectedValueOnce(
        new Prisma.PrismaClientKnownRequestError('dup', {
          code: 'P2002',
          clientVersion: '5',
        }),
      );
      // First findFirst (cache check) null; the post-race re-read returns winner.
      prisma.microLesson.findFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(STORED_LESSON);
      const res = await service.getDaily(
        userId(),
        LearningTrack.SYSTEM_DESIGN,
        'en',
      );
      expect(res.lesson?.lessonId).toBe('lesson-1');
    });
  });

  // ── submitDaily ─────────────────────────────────────────────────────

  describe('submitDaily', () => {
    const baseDto = {
      track: LearningTrack.SYSTEM_DESIGN,
      topicSlug: 'caching',
      lessonId: 'lesson-1',
    };

    it('grades correctly, awards XP, and marks the topic complete', async () => {
      const res = await service.submitDaily(userId(), {
        ...baseDto,
        answers: { q1: 0, q2: 0, q3: 1 }, // all correct
      });
      expect(res.score).toBe(3);
      expect(res.total).toBe(3);
      expect(res.xpEarned).toBe(50 + 5 * 3);
      expect(res.results.every((r) => r.correct)).toBe(true);
      // correctIndex + explanation ARE present post-submit
      expect(res.results[0]).toHaveProperty('correctIndex', 0);
      expect(res.results[0]).toHaveProperty('explanation');
      expect(completeTopic).toHaveBeenCalledWith(
        expect.any(String),
        'caching',
        65,
        'SYSTEM_DESIGN',
        5, // 3/3 correct → top performance rating
      );
    });

    it('counts unanswered questions as wrong', async () => {
      const res = await service.submitDaily(userId(), {
        ...baseDto,
        answers: { q1: 0 }, // only 1 of 3
      });
      expect(res.score).toBe(1);
      expect(res.total).toBe(3);
      // 1/3 accuracy → round(1 + 4/3) = 2, feeding Track B level progression.
      expect(completeTopic).toHaveBeenCalledWith(
        expect.any(String),
        'caching',
        expect.any(Number),
        'SYSTEM_DESIGN',
        2,
      );
    });

    it('reports streak.extended=true when the user was not active today', async () => {
      const res = await service.submitDaily(userId(), {
        ...baseDto,
        answers: { q1: 0 },
      });
      expect(res.streak.extended).toBe(true);
    });

    it('rejects an out-of-range option index', async () => {
      await expect(
        service.submitDaily(userId(), { ...baseDto, answers: { q1: 9 } }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('rejects an unknown question id', async () => {
      await expect(
        service.submitDaily(userId(), { ...baseDto, answers: { q99: 0 } }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('throws 409 on a second submit the same day (P2002)', async () => {
      prisma.microLessonAttempt.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('dup', {
          code: 'P2002',
          clientVersion: '5',
        }),
      );
      await expect(
        service.submitDaily(userId(), { ...baseDto, answers: { q1: 0 } }),
      ).rejects.toBeInstanceOf(ConflictException);
      // completeTopic must NOT run when the gate rejects.
      expect(completeTopic).not.toHaveBeenCalled();
    });
  });

  // ── getTopicLesson (Learn-tab browse, off the daily dose) ────────────

  describe('getTopicLesson', () => {
    it('serves a ready lesson without leaking correctIndex/explanation', async () => {
      const res = await service.getTopicLesson(userId(), 'caching', 'en');
      expect(res.status).toBe('ready');
      expect(res.topic?.slug).toBe('caching');
      expect(res.attempt).toBeNull();
      expect(res.questions?.[0]).not.toHaveProperty('correctIndex');
      expect(res.questions?.[0]).not.toHaveProperty('explanation');
      // Browsing must NOT consult the once-per-day dose record.
      expect(prisma.microLessonAttempt.findUnique).not.toHaveBeenCalled();
    });

    it('marks status completed when the topic is already in completedTopics', async () => {
      prisma.learnerProfile.findUnique.mockResolvedValue({
        completedTopics: ['caching'],
      });
      const res = await service.getTopicLesson(userId(), 'caching', 'en');
      expect(res.status).toBe('completed');
    });

    it('rejects an unknown or inactive topic with 404', async () => {
      prisma.learnTopic.findUnique.mockResolvedValue(null);
      await expect(
        service.getTopicLesson(userId(), 'nope', 'en'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('lets a FREE user re-open a topic they already completed (review)', async () => {
      getUserPlan.mockResolvedValue(FREE_PLAN);
      prisma.learnerProfile.findUnique.mockResolvedValue({
        completedTopics: ['caching'],
      });
      const res = await service.getTopicLesson(userId(), 'caching', 'en');
      expect(res.status).toBe('completed');
      // The Pro gate must NOT have been consulted for a completed review.
      expect(getUserPlan).not.toHaveBeenCalled();
    });
  });

  // ── submitTopicLesson (grades + completes, but never spends the dose) ─

  describe('submitTopicLesson', () => {
    it('grades, awards XP, completes the topic, and does NOT create a dose attempt', async () => {
      const res = await service.submitTopicLesson(userId(), 'caching', {
        lessonId: 'lesson-1',
        answers: { q1: 0, q2: 0, q3: 1 }, // all correct
      });
      expect(res.score).toBe(3);
      expect(res.total).toBe(3);
      expect(res.xpEarned).toBe(50 + 5 * 3);
      expect(res.results[0]).toHaveProperty('correctIndex', 0);
      expect(completeTopic).toHaveBeenCalledWith(
        expect.any(String),
        'caching',
        65,
        'SYSTEM_DESIGN',
        5, // 3/3 correct → top performance rating
      );
      // The defining difference from submitDaily: no once-per-day gate row.
      expect(prisma.microLessonAttempt.create).not.toHaveBeenCalled();
    });

    it('reports streak.extended=true when the user was not active today', async () => {
      const res = await service.submitTopicLesson(userId(), 'caching', {
        lessonId: 'lesson-1',
        answers: { q1: 0 },
      });
      expect(res.streak.extended).toBe(true);
    });

    it('rejects an out-of-range option index', async () => {
      await expect(
        service.submitTopicLesson(userId(), 'caching', {
          lessonId: 'lesson-1',
          answers: { q1: 9 },
        }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('awards no XP and skips re-completion when the topic is already done', async () => {
      prisma.learnerProfile.findUnique.mockResolvedValue({
        completedTopics: ['caching'],
      });
      const res = await service.submitTopicLesson(userId(), 'caching', {
        lessonId: 'lesson-1',
        answers: { q1: 0, q2: 0, q3: 1 }, // all correct
      });
      expect(res.score).toBe(3); // still graded for review
      expect(res.xpEarned).toBe(0); // but no farmable XP
      expect(res.streak.extended).toBe(false);
      expect(completeTopic).not.toHaveBeenCalled();
    });
  });

  // ── topic-browse Pro gate (free = daily dose only; browse is Pro) ────
  //
  // Everyone gets one auto-picked daily dose free (getDaily/submitDaily are
  // untouched); browsing any topic on demand is the unlimited path, so it is
  // Pro-only. Free users get UPGRADE_REQUIRED (403) BEFORE any lesson
  // generation or XP award.
  describe('topic-browse Pro gate', () => {
    it('blocks a FREE user from getTopicLesson before generating anything', async () => {
      getUserPlan.mockResolvedValue(FREE_PLAN);
      await expect(
        service.getTopicLesson(userId(), 'caching', 'en'),
      ).rejects.toBeInstanceOf(UpgradeRequiredException);
      expect(generateText).not.toHaveBeenCalled();
    });

    it('blocks a FREE user from submitTopicLesson before awarding XP', async () => {
      getUserPlan.mockResolvedValue(FREE_PLAN);
      await expect(
        service.submitTopicLesson(userId(), 'caching', {
          lessonId: 'lesson-1',
          answers: { q1: 0, q2: 0, q3: 1 },
        }),
      ).rejects.toBeInstanceOf(UpgradeRequiredException);
      expect(completeTopic).not.toHaveBeenCalled();
      expect(prisma.microLessonAttempt.create).not.toHaveBeenCalled();
    });

    it('lets a PRO user browse and submit unlimited topic lessons', async () => {
      getUserPlan.mockResolvedValue(PRO_PLAN);
      const lesson = await service.getTopicLesson(userId(), 'caching', 'en');
      expect(lesson.status).toBe('ready');
      const graded = await service.submitTopicLesson(userId(), 'caching', {
        lessonId: 'lesson-1',
        answers: { q1: 0, q2: 0, q3: 1 },
      });
      expect(graded.score).toBe(3);
      expect(completeTopic).toHaveBeenCalled();
    });

    it('does not gate the free daily dose (getDaily/submitDaily) for a FREE user', async () => {
      getUserPlan.mockResolvedValue(FREE_PLAN);
      prisma.microLesson.findFirst.mockResolvedValue(STORED_LESSON);
      const dose = await service.getDaily(
        userId(),
        LearningTrack.SYSTEM_DESIGN,
        'en',
      );
      expect(dose.status).toBe('ready');
      const submitted = await service.submitDaily(userId(), {
        track: LearningTrack.SYSTEM_DESIGN,
        topicSlug: 'caching',
        lessonId: 'lesson-1',
        answers: { q1: 0 },
      });
      expect(submitted.total).toBe(3);
    });
  });
});

function userId(): string {
  return 'user-1';
}
