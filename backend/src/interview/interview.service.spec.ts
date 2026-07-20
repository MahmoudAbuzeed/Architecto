import { Test, TestingModule } from '@nestjs/testing';
import { InterviewService } from './interview.service';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';
import { NotFoundException } from '@nestjs/common';

describe('InterviewService', () => {
  let service: InterviewService;
  let prisma: any;
  let mailService: any;

  const mockPrisma = {
    interviewQuestion: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
    },
    interviewResult: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    interviewLeaderboard: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
      upsert: jest.fn(),
      groupBy: jest.fn(),
    },
    designSession: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    message: {
      create: jest.fn(),
      findFirst: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
  };

  const mockMailService = {
    sendInterviewCompleteEmail: jest.fn().mockResolvedValue(undefined),
  };

  const mockPlanLimitService = {
    checkUsageLimit: jest.fn(),
    isFreeInterviewPrepLocked: jest.fn().mockResolvedValue(false),
    claimFreeTaste: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InterviewService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: MailService, useValue: mockMailService },
        { provide: PlanLimitService, useValue: mockPlanLimitService },
      ],
    }).compile();

    service = module.get<InterviewService>(InterviewService);
    prisma = module.get(PrismaService);
    mailService = module.get(MailService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ─── getQuestions ─────────────────────────────────────────────

  describe('getQuestions', () => {
    it('should return paginated questions with status', async () => {
      const questions = [
        {
          slug: 'design-url-shortener',
          title: 'Design URL Shortener',
          description: 'Design a URL shortening service',
          difficulty: 'easy',
          category: 'System Design',
          interviewCategory: 'SYSTEM_DESIGN',
          estimatedMinutes: 45,
          keyTopics: ['hashing'],
          interviewerNotes: 'Focus on scalability',
          isCodingQuestion: false,
          functionSignature: null,
          constraints: null,
          examples: null,
          starterCode: null,
        },
      ];
      mockPrisma.interviewQuestion.findMany.mockResolvedValue(questions);
      mockPrisma.interviewQuestion.count
        .mockResolvedValueOnce(1) // total
        .mockResolvedValueOnce(1) // easy
        .mockResolvedValueOnce(0) // medium
        .mockResolvedValueOnce(0); // hard
      mockPrisma.interviewResult.findMany.mockResolvedValue([]);

      const result = await service.getQuestions('user-1');

      expect(result.questions).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.questions[0].attemptsCount).toBe(0);
      expect(result.countsByDifficulty.easy).toBe(1);
    });

    it('should merge user attempt stats with questions', async () => {
      const questions = [
        {
          slug: 'q1',
          title: 'Q1',
          description: 'Desc',
          difficulty: 'medium',
          category: 'cat',
          interviewCategory: 'SYSTEM_DESIGN',
          estimatedMinutes: 30,
          keyTopics: [],
          interviewerNotes: '',
          isCodingQuestion: false,
          functionSignature: null,
          constraints: null,
          examples: null,
          starterCode: null,
        },
      ];
      mockPrisma.interviewQuestion.findMany.mockResolvedValue(questions);
      mockPrisma.interviewQuestion.count.mockResolvedValue(1);
      mockPrisma.interviewResult.findMany.mockResolvedValue([
        { questionSlug: 'q1', overallScore: 8, createdAt: new Date() },
        { questionSlug: 'q1', overallScore: 6, createdAt: new Date() },
      ]);

      const result = await service.getQuestions('user-1');

      expect(result.questions[0].attemptsCount).toBe(2);
      expect(result.questions[0].bestScore).toBe(8);
    });

    it('should filter by category and difficulty', async () => {
      mockPrisma.interviewQuestion.findMany.mockResolvedValue([]);
      mockPrisma.interviewQuestion.count.mockResolvedValue(0);
      mockPrisma.interviewResult.findMany.mockResolvedValue([]);

      await service.getQuestions('user-1', 'SYSTEM_DESIGN', 'hard', 1, 10);

      const findManyCall =
        mockPrisma.interviewQuestion.findMany.mock.calls[0][0];
      expect(findManyCall.where.difficulty).toBe('hard');
    });
  });

  // ─── startInterview ───────────────────────────────────────────

  describe('startInterview', () => {
    const mockQuestion = {
      slug: 'design-chat',
      title: 'Design Chat System',
      description: 'Design a real-time chat',
      difficulty: 'medium',
      category: 'System Design',
      interviewCategory: 'SYSTEM_DESIGN',
      estimatedMinutes: 45,
      keyTopics: ['websockets'],
      interviewerNotes: 'Check scalability',
      isCodingQuestion: false,
      functionSignature: null,
      constraints: null,
      examples: null,
      starterCode: null,
    };

    it('should create a session and return question info', async () => {
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue(mockQuestion);
      mockPrisma.designSession.create.mockResolvedValue({ id: 'session-1' });
      mockPrisma.message.create.mockResolvedValue({});
      mockPrisma.interviewResult.create.mockResolvedValue({});
      mockPrisma.interviewQuestion.update.mockResolvedValue({});

      const result = await service.startInterview('user-1', 'design-chat');

      expect(result.sessionId).toBe('session-1');
      expect(result.question.slug).toBe('design-chat');
      expect(mockPrisma.interviewQuestion.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { usageCount: { increment: 1 } } }),
      );
    });

    it('should throw NotFoundException if question not found', async () => {
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue(null);

      await expect(
        service.startInterview('user-1', 'nonexistent'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw UpgradeRequiredException when free interview-prep is locked', async () => {
      mockPlanLimitService.isFreeInterviewPrepLocked.mockResolvedValueOnce(
        true,
      );

      await expect(
        service.startInterview('user-1', 'design-chat'),
      ).rejects.toThrow(UpgradeRequiredException);
      // Gate runs before any session/question work.
      expect(mockPrisma.interviewQuestion.findUnique).not.toHaveBeenCalled();
    });

    it('should pass language to session creation', async () => {
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue(mockQuestion);
      mockPrisma.designSession.create.mockResolvedValue({ id: 'session-1' });
      mockPrisma.message.create.mockResolvedValue({});
      mockPrisma.interviewResult.create.mockResolvedValue({});
      mockPrisma.interviewQuestion.update.mockResolvedValue({});

      await service.startInterview('user-1', 'design-chat', 'ar');

      const createCall = mockPrisma.designSession.create.mock.calls[0][0];
      expect(createCall.data.language).toBe('ar');
    });
  });

  // ─── completeInterview ────────────────────────────────────────

  describe('completeInterview', () => {
    const scores = {
      overallScore: 8,
      requirements: 7,
      highLevelDesign: 8,
      deepDive: 9,
      tradeoffs: 7,
      communication: 8,
      feedback: { req: 'Good' },
      strengths: ['Clear communication'],
      improvements: ['More diagrams'],
      summary: 'Good interview',
    };

    it('should update result and session status', async () => {
      mockPrisma.designSession.findUnique.mockResolvedValue({
        createdAt: new Date(Date.now() - 3600000),
      });
      mockPrisma.interviewResult.update.mockResolvedValue({});
      mockPrisma.designSession.update.mockResolvedValue({});
      mockPrisma.interviewResult.findUnique.mockResolvedValue({
        userId: 'user-1',
        questionSlug: 'q1',
        interviewCategory: 'SYSTEM_DESIGN',
      });
      mockPrisma.user.findUnique.mockResolvedValue({
        email: 'test@test.com',
        name: 'User',
      });
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue({
        title: 'Q1',
      });
      // Mock leaderboard refresh chain
      mockPrisma.interviewResult.findMany.mockResolvedValue([]);

      await service.completeInterview('session-1', scores);

      expect(mockPrisma.interviewResult.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { sessionId: 'session-1' },
          data: expect.objectContaining({ overallScore: 8 }),
        }),
      );
      expect(mockPrisma.designSession.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { status: 'COMPLETED' },
        }),
      );
    });

    it('should handle null session gracefully (durationSeconds = null)', async () => {
      mockPrisma.designSession.findUnique.mockResolvedValue(null);
      mockPrisma.interviewResult.update.mockResolvedValue({});
      mockPrisma.designSession.update.mockResolvedValue({});
      mockPrisma.interviewResult.findUnique.mockResolvedValue(null);

      await service.completeInterview('session-1', scores);

      const updateCall = mockPrisma.interviewResult.update.mock.calls[0][0];
      expect(updateCall.data.durationSeconds).toBeNull();
    });
  });

  // ─── getSessionQuestion ───────────────────────────────────────

  describe('getSessionQuestion', () => {
    it('should return the question for a session', async () => {
      mockPrisma.interviewResult.findFirst.mockResolvedValue({
        questionSlug: 'q1',
      });
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue({
        slug: 'q1',
        title: 'Q1',
        description: 'Desc',
        difficulty: 'easy',
        category: 'cat',
        interviewCategory: 'SYSTEM_DESIGN',
        estimatedMinutes: 30,
        keyTopics: [],
        interviewerNotes: '',
        isCodingQuestion: false,
        functionSignature: null,
        constraints: null,
        examples: null,
        starterCode: null,
      });

      const result = await service.getSessionQuestion('session-1', 'user-1');

      expect(result).not.toBeNull();
      expect(result!.slug).toBe('q1');
    });

    it('should return null if no result found', async () => {
      mockPrisma.interviewResult.findFirst.mockResolvedValue(null);

      const result = await service.getSessionQuestion('session-1', 'user-1');

      expect(result).toBeNull();
    });

    it('should return null if question not found', async () => {
      mockPrisma.interviewResult.findFirst.mockResolvedValue({
        questionSlug: 'q1',
      });
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue(null);

      const result = await service.getSessionQuestion('session-1', 'user-1');

      expect(result).toBeNull();
    });
  });

  // ─── getResults ───────────────────────────────────────────────

  describe('getResults', () => {
    it('should return completed interview results', async () => {
      const results = [{ id: 'r1', overallScore: 8 }];
      mockPrisma.interviewResult.findMany.mockResolvedValue(results);

      const result = await service.getResults('user-1');

      expect(result).toEqual(results);
    });

    it('should filter by category when provided', async () => {
      mockPrisma.interviewResult.findMany.mockResolvedValue([]);

      await service.getResults('user-1', 'SYSTEM_DESIGN');

      const findCall = mockPrisma.interviewResult.findMany.mock.calls[0][0];
      expect(findCall.where.interviewCategory).toBe('SYSTEM_DESIGN');
    });
  });

  // ─── getResult ────────────────────────────────────────────────

  describe('getResult', () => {
    it('should return a result with session and messages', async () => {
      const result = { id: 'r1', userId: 'user-1', session: { messages: [] } };
      mockPrisma.interviewResult.findUnique.mockResolvedValue(result);

      const res = await service.getResult('r1', 'user-1');

      expect(res).toEqual(result);
    });

    it('should throw NotFoundException if result not found', async () => {
      mockPrisma.interviewResult.findUnique.mockResolvedValue(null);

      await expect(service.getResult('bad', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException if userId does not match', async () => {
      mockPrisma.interviewResult.findUnique.mockResolvedValue({
        id: 'r1',
        userId: 'other',
      });

      await expect(service.getResult('r1', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ─── getStats ─────────────────────────────────────────────────

  describe('getStats', () => {
    it('should return stats with zero values when no results', async () => {
      mockPrisma.interviewResult.findMany.mockResolvedValue([]);
      mockPrisma.interviewQuestion.findMany.mockResolvedValue([]);

      const result = await service.getStats('user-1');

      expect(result.totalInterviews).toBe(0);
      expect(result.averageScore).toBeNull();
      expect(result.bestScore).toBeNull();
      expect(result.recentScores).toEqual([]);
    });

    it('should compute avg and best scores correctly', async () => {
      mockPrisma.interviewResult.findMany.mockResolvedValue([
        { overallScore: 8, questionSlug: 'q1', createdAt: new Date() },
        { overallScore: 6, questionSlug: 'q2', createdAt: new Date() },
      ]);
      mockPrisma.interviewQuestion.findMany.mockResolvedValue([
        { slug: 'q1', difficulty: 'easy' },
        { slug: 'q2', difficulty: 'medium' },
      ]);

      const result = await service.getStats('user-1');

      expect(result.totalInterviews).toBe(2);
      expect(result.averageScore).toBe(7);
      expect(result.bestScore).toBe(8);
      expect(result.byDifficulty.easy.count).toBe(1);
      expect(result.byDifficulty.medium.count).toBe(1);
    });
  });

  // ─── saveWhiteboard ───────────────────────────────────────────

  describe('saveWhiteboard', () => {
    it('should save whiteboard data', async () => {
      mockPrisma.designSession.findUnique.mockResolvedValue({
        userId: 'user-1',
      });
      mockPrisma.interviewResult.findUnique.mockResolvedValue({ id: 'r1' });
      mockPrisma.interviewResult.update.mockResolvedValue({});

      const result = await service.saveWhiteboard('session-1', 'user-1', {
        nodes: [],
      });

      expect(result).toEqual({ ok: true });
    });

    it('should throw NotFoundException if session not found or wrong user', async () => {
      mockPrisma.designSession.findUnique.mockResolvedValue(null);

      await expect(service.saveWhiteboard('bad', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException if userId does not match session', async () => {
      mockPrisma.designSession.findUnique.mockResolvedValue({
        userId: 'other',
      });

      await expect(
        service.saveWhiteboard('session-1', 'user-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should return ok without update if no interview result exists', async () => {
      mockPrisma.designSession.findUnique.mockResolvedValue({
        userId: 'user-1',
      });
      mockPrisma.interviewResult.findUnique.mockResolvedValue(null);

      const result = await service.saveWhiteboard('session-1', 'user-1', {
        data: 1,
      });

      expect(result).toEqual({ ok: true });
      expect(mockPrisma.interviewResult.update).not.toHaveBeenCalled();
    });
  });

  // ─── loadWhiteboard ───────────────────────────────────────────

  describe('loadWhiteboard', () => {
    it('should load whiteboard data', async () => {
      mockPrisma.designSession.findUnique.mockResolvedValue({
        userId: 'user-1',
      });
      mockPrisma.interviewResult.findUnique.mockResolvedValue({
        whiteboardData: { nodes: [1] },
      });

      const result = await service.loadWhiteboard('session-1', 'user-1');

      expect(result.whiteboardData).toEqual({ nodes: [1] });
    });

    it('should return null whiteboard if no result', async () => {
      mockPrisma.designSession.findUnique.mockResolvedValue({
        userId: 'user-1',
      });
      mockPrisma.interviewResult.findUnique.mockResolvedValue(null);

      const result = await service.loadWhiteboard('session-1', 'user-1');

      expect(result.whiteboardData).toBeNull();
    });

    it('should throw NotFoundException for wrong user', async () => {
      mockPrisma.designSession.findUnique.mockResolvedValue({
        userId: 'other',
      });

      await expect(
        service.loadWhiteboard('session-1', 'user-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─── getInterviewSystemPrompt ─────────────────────────────────

  describe('getInterviewSystemPrompt', () => {
    it('should return the system prompt', async () => {
      mockPrisma.message.findFirst.mockResolvedValue({
        content: 'You are an interviewer.',
      });

      const result = await service.getInterviewSystemPrompt('session-1');

      expect(result).toBe('You are an interviewer.');
    });

    it('should return null if no system message', async () => {
      mockPrisma.message.findFirst.mockResolvedValue(null);

      const result = await service.getInterviewSystemPrompt('session-1');

      expect(result).toBeNull();
    });
  });

  // ─── getLeaderboard ───────────────────────────────────────────

  describe('getLeaderboard', () => {
    it('should return paginated leaderboard entries', async () => {
      const entries = [
        {
          userId: 'u1',
          user: { id: 'u1', name: 'User 1' },
          interviewCategory: 'SYSTEM_DESIGN',
          totalInterviews: 5,
          averageScore: 8.5,
          bestScore: 10,
          totalScore: 42.5,
          easyCount: 2,
          mediumCount: 2,
          hardCount: 1,
          currentStreak: 3,
          longestStreak: 5,
          problemsSolved: 5,
          acceptanceRate: 100,
          lastInterviewAt: new Date(),
        },
      ];
      mockPrisma.interviewLeaderboard.findMany.mockResolvedValue(entries);
      mockPrisma.interviewLeaderboard.count.mockResolvedValue(1);

      const result = await service.getLeaderboard();

      expect(result.entries).toHaveLength(1);
      expect(result.entries[0].rank).toBe(1);
      expect(result.total).toBe(1);
    });
  });

  // ─── getUserRank ──────────────────────────────────────────────

  describe('getUserRank', () => {
    it('should return null if user has no leaderboard entry', async () => {
      mockPrisma.interviewLeaderboard.findUnique.mockResolvedValue(null);

      const result = await service.getUserRank('user-1', 'SYSTEM_DESIGN');

      expect(result).toBeNull();
    });

    it('should return rank with category filter', async () => {
      const entry = {
        userId: 'user-1',
        averageScore: 8,
        user: { id: 'user-1', name: 'User' },
        totalInterviews: 3,
        bestScore: 9,
        totalScore: 24,
        easyCount: 1,
        mediumCount: 1,
        hardCount: 1,
        currentStreak: 2,
        longestStreak: 4,
        problemsSolved: 3,
        acceptanceRate: 100,
        lastInterviewAt: new Date(),
      };
      mockPrisma.interviewLeaderboard.findUnique.mockResolvedValue(entry);
      mockPrisma.interviewLeaderboard.count
        .mockResolvedValueOnce(2) // higherCount
        .mockResolvedValueOnce(10); // totalParticipants

      const result = await service.getUserRank('user-1', 'SYSTEM_DESIGN');

      expect(result).not.toBeNull();
      expect(result!.rank).toBe(3);
      expect(result!.totalParticipants).toBe(10);
    });

    it('should aggregate across categories when no category provided', async () => {
      const entries = [
        {
          userId: 'user-1',
          user: { id: 'user-1', name: 'User' },
          totalInterviews: 2,
          totalScore: 16,
          bestScore: 9,
          averageScore: 8,
          easyCount: 1,
          mediumCount: 1,
          hardCount: 0,
          currentStreak: 1,
          longestStreak: 2,
          problemsSolved: 2,
          acceptanceRate: 100,
          lastInterviewAt: new Date(),
        },
      ];
      mockPrisma.interviewLeaderboard.findMany.mockResolvedValue(entries);
      mockPrisma.interviewLeaderboard.groupBy.mockResolvedValue([
        { userId: 'u1' },
        { userId: 'u2' },
      ]);

      const result = await service.getUserRank('user-1');

      expect(result).not.toBeNull();
      expect(result!.rank).toBeNull();
      expect(result!.interviewCategory).toBe('ALL');
      expect(result!.totalParticipants).toBe(2);
    });

    it('should return null if no entries across categories', async () => {
      mockPrisma.interviewLeaderboard.findMany.mockResolvedValue([]);

      const result = await service.getUserRank('user-1');

      expect(result).toBeNull();
    });
  });
});
