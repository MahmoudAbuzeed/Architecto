import { Test, TestingModule } from '@nestjs/testing';
import { MockInterviewService } from './mock-interview.service';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import {
  MockInterviewRole,
  MockInterviewLevel,
  MockInterviewPhaseType,
  MockInterviewStatus,
} from '@prisma/client';

// Mock the config modules
jest.mock('./mock-tracks.config', () => ({
  MOCK_TRACKS: [
    {
      role: 'BACKEND_ENGINEER',
      label: 'Backend Engineer',
      category: 'engineering',
      description: 'Backend engineering interview',
      validLevels: ['JUNIOR', 'MID', 'SENIOR'],
      phases: [
        { phaseType: 'BEHAVIORAL', durationMinutes: 15, weight: 1 },
        { phaseType: 'SYSTEM_DESIGN', durationMinutes: 25, weight: 2 },
      ],
    },
  ],
  getTrackConfig: jest.fn((role: string) => {
    if (role === 'BACKEND_ENGINEER') {
      return {
        role: 'BACKEND_ENGINEER',
        label: 'Backend Engineer',
        category: 'engineering',
        description: 'Backend engineering interview',
        validLevels: ['JUNIOR', 'MID', 'SENIOR'],
        phases: [
          { phaseType: 'BEHAVIORAL', durationMinutes: 15, weight: 1 },
          { phaseType: 'SYSTEM_DESIGN', durationMinutes: 25, weight: 2 },
        ],
      };
    }
    return null;
  }),
  isValidRoleLevel: jest.fn((role: string, level: string) => {
    if (role === 'BACKEND_ENGINEER')
      return ['JUNIOR', 'MID', 'SENIOR'].includes(level);
    return false;
  }),
  getPhaseLabel: jest.fn((phaseType: string) => phaseType.replace(/_/g, ' ')),
  getTotalDuration: jest.fn(() => 50),
  LEVEL_LABELS: {
    JUNIOR: 'Junior',
    MID: 'Mid-Level',
    SENIOR: 'Senior',
    STAFF: 'Staff',
    PRINCIPAL: 'Principal',
    DIRECTOR: 'Director',
    VP: 'VP',
  },
  LEVEL_DURATION_MULTIPLIER: {
    JUNIOR: 0.8,
    MID: 1.0,
    SENIOR: 1.2,
    STAFF: 1.3,
    PRINCIPAL: 1.4,
    DIRECTOR: 1.5,
    VP: 1.5,
  },
}));

jest.mock('./mock-interview-prompts', () => ({
  buildMockPhasePrompt: jest.fn(() => 'System prompt for mock phase'),
}));

jest.mock('../chat/chat.service', () => ({
  buildLanguageInstruction: jest.fn((lang: string) => ` [Language: ${lang}]`),
  SUPPORTED_LANGUAGE_CODES: ['en', 'ar', 'es', 'fr'],
}));

describe('MockInterviewService', () => {
  let service: MockInterviewService;
  let prisma: any;
  let aiService: any;
  let creditsService: any;

  const mockPrisma = {
    mockInterview: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
    },
    mockInterviewPhase: {
      findUnique: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    designSession: {
      create: jest.fn(),
      update: jest.fn(),
    },
    message: {
      create: jest.fn(),
      findFirst: jest.fn(),
    },
  };

  const mockAiService = {
    chatWithCustomPrompt: jest.fn(),
  };

  const mockCreditsService = {
    checkBalance: jest.fn(),
    deductCredits: jest.fn(),
  };

  const mockPlanLimitService = {
    checkUsageLimit: jest.fn(),
    isFreeMockInterviewLocked: jest.fn().mockResolvedValue(false),
    claimFreeTaste: jest.fn().mockResolvedValue(undefined),
    // Default to a paid tier so validateCustomRole stays on the metered path
    // that the credit assertions below expect.
    getLearnModelTier: jest.fn().mockResolvedValue('standard'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MockInterviewService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: AiService, useValue: mockAiService },
        { provide: CreditsService, useValue: mockCreditsService },
        { provide: PlanLimitService, useValue: mockPlanLimitService },
      ],
    }).compile();

    service = module.get<MockInterviewService>(MockInterviewService);
    prisma = module.get(PrismaService);
    aiService = module.get(AiService);
    creditsService = module.get(CreditsService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ─── getAvailableTracks ───────────────────────────────────────

  describe('getAvailableTracks', () => {
    it('should return formatted tracks with levels and phases', () => {
      const tracks = service.getAvailableTracks();

      expect(tracks).toHaveLength(1);
      expect(tracks[0].role).toBe('BACKEND_ENGINEER');
      expect(tracks[0].validLevels).toHaveLength(3);
      expect(tracks[0].phases).toHaveLength(2);
    });
  });

  // ─── validateCustomRole ───────────────────────────────────────

  describe('validateCustomRole', () => {
    it('should reject titles shorter than 3 characters', async () => {
      const result = await service.validateCustomRole('user-1', 'ab');

      expect(result.valid).toBe(false);
      expect(result.reason).toContain('between 3 and 100');
    });

    it('should reject empty titles', async () => {
      const result = await service.validateCustomRole('user-1', '  ');

      expect(result.valid).toBe(false);
    });

    it('should reject titles longer than 100 characters', async () => {
      const result = await service.validateCustomRole(
        'user-1',
        'x'.repeat(101),
      );

      expect(result.valid).toBe(false);
    });

    it('should return valid track for a legitimate role', async () => {
      mockCreditsService.checkBalance.mockResolvedValue(undefined);
      mockAiService.chatWithCustomPrompt.mockResolvedValue({
        text: '```json\n{"valid":true,"label":"DevRel Engineer","category":"engineering","description":"Developer relations","validLevels":["JUNIOR","MID","SENIOR"],"phases":[{"phaseType":"BEHAVIORAL","durationMinutes":15,"weight":1},{"phaseType":"SYSTEM_DESIGN","durationMinutes":20,"weight":2}]}\n```',
        usage: {
          creditsUsed: 1,
          inputTokens: 100,
          outputTokens: 200,
          model: 'claude',
          creditMultiplier: 1,
        },
      });
      mockCreditsService.deductCredits.mockResolvedValue(undefined);

      const result = await service.validateCustomRole(
        'user-1',
        'DevRel Engineer',
      );

      expect(result.valid).toBe(true);
      expect(result.track).toBeDefined();
      expect(result.track!.label).toBe('DevRel Engineer');
    });

    it('should return invalid if AI rejects the role', async () => {
      mockCreditsService.checkBalance.mockResolvedValue(undefined);
      mockAiService.chatWithCustomPrompt.mockResolvedValue({
        text: '```json\n{"valid":false,"reason":"Not a real role"}\n```',
        usage: null,
      });

      const result = await service.validateCustomRole('user-1', 'pizza lover');

      expect(result.valid).toBe(false);
    });

    it('should return invalid if AI returns no JSON', async () => {
      mockCreditsService.checkBalance.mockResolvedValue(undefined);
      mockAiService.chatWithCustomPrompt.mockResolvedValue({
        text: 'I cannot validate this role.',
        usage: null,
      });

      const result = await service.validateCustomRole('user-1', 'some role');

      expect(result.valid).toBe(false);
      expect(result.reason).toContain('Could not validate');
    });

    it('should return invalid if AI returns too few phases', async () => {
      mockCreditsService.checkBalance.mockResolvedValue(undefined);
      mockAiService.chatWithCustomPrompt.mockResolvedValue({
        text: '```json\n{"valid":true,"label":"Test","category":"engineering","description":"test","validLevels":["JUNIOR"],"phases":[{"phaseType":"BEHAVIORAL","durationMinutes":15,"weight":1}]}\n```',
        usage: null,
      });

      const result = await service.validateCustomRole('user-1', 'Test Role');

      expect(result.valid).toBe(false);
      expect(result.reason).toContain('valid interview structure');
    });

    it('should handle API errors gracefully', async () => {
      mockCreditsService.checkBalance.mockRejectedValue(
        new Error('No balance'),
      );

      const result = await service.validateCustomRole(
        'user-1',
        'DevRel Engineer',
      );

      expect(result.valid).toBe(false);
      expect(result.reason).toContain('Validation failed');
    });
  });

  // ─── startMockInterview ───────────────────────────────────────

  describe('startMockInterview', () => {
    it('should create a mock interview for a predefined role', async () => {
      mockPrisma.mockInterview.count.mockResolvedValue(0);
      mockPrisma.mockInterview.create.mockResolvedValue({
        id: 'mi-1',
        role: 'BACKEND_ENGINEER' as MockInterviewRole,
        level: 'SENIOR' as MockInterviewLevel,
        attemptNumber: 1,
        phases: [
          {
            id: 'p1',
            phaseType: 'BEHAVIORAL',
            phaseOrder: 1,
            durationMinutes: 18,
            status: 'IN_PROGRESS',
          },
          {
            id: 'p2',
            phaseType: 'SYSTEM_DESIGN',
            phaseOrder: 2,
            durationMinutes: 30,
            status: 'IN_PROGRESS',
          },
        ],
      });

      const result = await service.startMockInterview(
        'user-1',
        'BACKEND_ENGINEER' as MockInterviewRole,
        'SENIOR' as MockInterviewLevel,
      );

      expect(result.id).toBe('mi-1');
      expect(result.attemptNumber).toBe(1);
      expect(result.phases).toHaveLength(2);
    });

    it('should throw BadRequestException for invalid role/level combo', async () => {
      await expect(
        service.startMockInterview(
          'user-1',
          'BACKEND_ENGINEER' as MockInterviewRole,
          'DIRECTOR' as MockInterviewLevel,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw UpgradeRequiredException when free mock interview is locked', async () => {
      mockPlanLimitService.isFreeMockInterviewLocked.mockResolvedValueOnce(
        true,
      );

      await expect(
        service.startMockInterview(
          'user-1',
          'BACKEND_ENGINEER' as MockInterviewRole,
          'SENIOR' as MockInterviewLevel,
        ),
      ).rejects.toThrow(UpgradeRequiredException);
      // Gate runs before any mock-interview row is created.
      expect(mockPrisma.mockInterview.create).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException for CUSTOM role without custom track', async () => {
      await expect(
        service.startMockInterview(
          'user-1',
          'CUSTOM' as MockInterviewRole,
          'SENIOR' as MockInterviewLevel,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should create a custom role interview with custom track', async () => {
      mockPrisma.mockInterview.count.mockResolvedValue(0);
      mockPrisma.mockInterview.create.mockResolvedValue({
        id: 'mi-2',
        role: 'CUSTOM' as MockInterviewRole,
        level: 'MID' as MockInterviewLevel,
        attemptNumber: 1,
        phases: [
          {
            id: 'p1',
            phaseType: 'BEHAVIORAL',
            phaseOrder: 1,
            durationMinutes: 15,
            status: 'IN_PROGRESS',
          },
        ],
      });

      const result = await service.startMockInterview(
        'user-1',
        'CUSTOM' as MockInterviewRole,
        'MID' as MockInterviewLevel,
        'en',
        'DevRel Engineer',
        {
          label: 'DevRel Engineer',
          category: 'engineering',
          description: 'Developer relations',
          phases: [
            {
              phaseType: 'BEHAVIORAL' as MockInterviewPhaseType,
              durationMinutes: 15,
              weight: 1,
            },
          ],
        },
      );

      expect(result.id).toBe('mi-2');
    });
  });

  // ─── startPhase ───────────────────────────────────────────────

  describe('startPhase', () => {
    it('should create a session and link it to the phase', async () => {
      mockPrisma.mockInterview.findUnique.mockResolvedValue({
        id: 'mi-1',
        userId: 'user-1',
        role: 'BACKEND_ENGINEER',
        level: 'SENIOR',
        language: 'en',
        status: MockInterviewStatus.IN_PROGRESS,
        customRoleTitle: null,
        customRoleDesc: null,
        topicsUsed: [],
        phases: [
          {
            id: 'p1',
            phaseType: 'BEHAVIORAL',
            phaseOrder: 1,
            sessionId: null,
            status: MockInterviewStatus.IN_PROGRESS,
            durationMinutes: 15,
          },
        ],
      });
      mockPrisma.mockInterview.findMany.mockResolvedValue([]);
      mockPrisma.designSession.create.mockResolvedValue({ id: 'session-1' });
      mockPrisma.message.create.mockResolvedValue({});
      mockPrisma.mockInterviewPhase.update.mockResolvedValue({});
      mockPrisma.mockInterview.update.mockResolvedValue({});

      const result = await service.startPhase('user-1', 'mi-1', 1);

      expect(result.sessionId).toBe('session-1');
      expect(result.phaseId).toBe('p1');
    });

    it('should return existing session if phase already started', async () => {
      mockPrisma.mockInterview.findUnique.mockResolvedValue({
        id: 'mi-1',
        userId: 'user-1',
        status: MockInterviewStatus.IN_PROGRESS,
        phases: [
          {
            id: 'p1',
            phaseType: 'BEHAVIORAL',
            phaseOrder: 1,
            sessionId: 'existing-session',
            status: MockInterviewStatus.IN_PROGRESS,
          },
        ],
      });

      const result = await service.startPhase('user-1', 'mi-1', 1);

      expect(result.sessionId).toBe('existing-session');
    });

    it('should throw NotFoundException if mock interview not found', async () => {
      mockPrisma.mockInterview.findUnique.mockResolvedValue(null);

      await expect(service.startPhase('user-1', 'bad', 1)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException if wrong user', async () => {
      mockPrisma.mockInterview.findUnique.mockResolvedValue({
        id: 'mi-1',
        userId: 'other-user',
        status: MockInterviewStatus.IN_PROGRESS,
        phases: [],
      });

      await expect(service.startPhase('user-1', 'mi-1', 1)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException if interview is not in progress', async () => {
      mockPrisma.mockInterview.findUnique.mockResolvedValue({
        id: 'mi-1',
        userId: 'user-1',
        status: MockInterviewStatus.COMPLETED,
        phases: [],
      });

      await expect(service.startPhase('user-1', 'mi-1', 1)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw NotFoundException if phase not found', async () => {
      mockPrisma.mockInterview.findUnique.mockResolvedValue({
        id: 'mi-1',
        userId: 'user-1',
        status: MockInterviewStatus.IN_PROGRESS,
        phases: [{ id: 'p1', phaseOrder: 1, sessionId: null }],
      });

      await expect(service.startPhase('user-1', 'mi-1', 5)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException if previous phase not completed', async () => {
      mockPrisma.mockInterview.findUnique.mockResolvedValue({
        id: 'mi-1',
        userId: 'user-1',
        status: MockInterviewStatus.IN_PROGRESS,
        phases: [
          {
            id: 'p1',
            phaseOrder: 1,
            sessionId: 's1',
            status: MockInterviewStatus.IN_PROGRESS,
          },
          {
            id: 'p2',
            phaseOrder: 2,
            sessionId: null,
            status: MockInterviewStatus.IN_PROGRESS,
          },
        ],
      });

      await expect(service.startPhase('user-1', 'mi-1', 2)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  // ─── completePhase ────────────────────────────────────────────

  describe('completePhase', () => {
    const scores = {
      score: 8,
      topicCovered: 'API Design',
      feedback: { clarity: 'Good' },
      strengths: ['Communication'],
      improvements: ['Depth'],
    };

    it('should update phase, session, and check if interview is complete', async () => {
      mockPrisma.mockInterviewPhase.findUnique.mockResolvedValue({
        id: 'p1',
        phaseType: 'BEHAVIORAL',
        phaseOrder: 1,
        startedAt: new Date(Date.now() - 600000),
        mockInterviewId: 'mi-1',
        mockInterview: {
          phases: [{ id: 'p1', status: MockInterviewStatus.IN_PROGRESS }],
        },
      });
      mockPrisma.mockInterviewPhase.update.mockResolvedValue({});
      mockPrisma.designSession.update.mockResolvedValue({});
      mockPrisma.mockInterview.update.mockResolvedValue({});
      // completeMockInterview chain
      mockPrisma.mockInterview.findUnique.mockResolvedValue({
        id: 'mi-1',
        role: 'BACKEND_ENGINEER',
        level: 'SENIOR',
        phases: [{ phaseType: 'BEHAVIORAL', score: 8 }],
      });

      await service.completePhase('session-1', scores);

      expect(mockPrisma.mockInterviewPhase.update).toHaveBeenCalled();
      expect(mockPrisma.designSession.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { status: 'COMPLETED' } }),
      );
    });

    it('should do nothing if phase not found', async () => {
      mockPrisma.mockInterviewPhase.findUnique.mockResolvedValue(null);

      await service.completePhase('bad-session', scores);

      expect(mockPrisma.mockInterviewPhase.update).not.toHaveBeenCalled();
    });
  });

  // ─── getMockInterviews ────────────────────────────────────────

  describe('getMockInterviews', () => {
    it('should return formatted interviews list', async () => {
      mockPrisma.mockInterview.findMany.mockResolvedValue([
        {
          id: 'mi-1',
          role: 'BACKEND_ENGINEER',
          level: 'SENIOR',
          status: MockInterviewStatus.COMPLETED,
          attemptNumber: 1,
          currentPhase: 2,
          overallScore: 8.5,
          completedAt: new Date(),
          createdAt: new Date(),
          customRoleTitle: null,
          phases: [
            {
              id: 'p1',
              phaseType: 'BEHAVIORAL',
              phaseOrder: 1,
              status: MockInterviewStatus.COMPLETED,
              score: 8,
              durationMinutes: 15,
            },
          ],
        },
      ]);

      const result = await service.getMockInterviews('user-1');

      expect(result).toHaveLength(1);
      expect(result[0].roleLabel).toBe('Backend Engineer');
    });

    it('should apply filters', async () => {
      mockPrisma.mockInterview.findMany.mockResolvedValue([]);

      await service.getMockInterviews('user-1', {
        role: 'BACKEND_ENGINEER' as MockInterviewRole,
        status: MockInterviewStatus.COMPLETED,
      });

      const findCall = mockPrisma.mockInterview.findMany.mock.calls[0][0];
      expect(findCall.where.role).toBe('BACKEND_ENGINEER');
      expect(findCall.where.status).toBe(MockInterviewStatus.COMPLETED);
    });
  });

  // ─── getMockInterviewDetail ───────────────────────────────────

  describe('getMockInterviewDetail', () => {
    it('should return detailed interview with phases', async () => {
      mockPrisma.mockInterview.findUnique.mockResolvedValue({
        id: 'mi-1',
        userId: 'user-1',
        role: 'BACKEND_ENGINEER',
        level: 'SENIOR',
        status: MockInterviewStatus.COMPLETED,
        attemptNumber: 1,
        currentPhase: 2,
        overallScore: 8.5,
        overallFeedback: {},
        language: 'en',
        completedAt: new Date(),
        createdAt: new Date(),
        phases: [
          {
            id: 'p1',
            phaseType: 'BEHAVIORAL',
            phaseOrder: 1,
            durationMinutes: 15,
            status: MockInterviewStatus.COMPLETED,
            score: 8,
            feedback: {},
            strengths: [],
            improvements: [],
            topicFocus: 'leadership',
            durationSeconds: 900,
            sessionId: 's1',
            session: { id: 's1', title: 'Session', status: 'COMPLETED' },
            startedAt: new Date(),
            completedAt: new Date(),
          },
        ],
      });

      const result = await service.getMockInterviewDetail('mi-1', 'user-1');

      expect(result.id).toBe('mi-1');
      expect(result.phases).toHaveLength(1);
    });

    it('should throw NotFoundException if not found', async () => {
      mockPrisma.mockInterview.findUnique.mockResolvedValue(null);

      await expect(
        service.getMockInterviewDetail('bad', 'user-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if wrong user', async () => {
      mockPrisma.mockInterview.findUnique.mockResolvedValue({
        id: 'mi-1',
        userId: 'other',
      });

      await expect(
        service.getMockInterviewDetail('mi-1', 'user-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─── getMockInterviewStats ────────────────────────────────────

  describe('getMockInterviewStats', () => {
    it('should return stats with zero when no interviews', async () => {
      mockPrisma.mockInterview.findMany.mockResolvedValue([]);

      const result = await service.getMockInterviewStats('user-1');

      expect(result.totalCompleted).toBe(0);
      expect(result.averageScore).toBeNull();
      expect(result.bestScore).toBeNull();
    });

    it('should compute stats correctly', async () => {
      mockPrisma.mockInterview.findMany.mockResolvedValue([
        {
          role: 'BACKEND_ENGINEER',
          level: 'SENIOR',
          overallScore: 8,
          completedAt: new Date(),
        },
        {
          role: 'BACKEND_ENGINEER',
          level: 'SENIOR',
          overallScore: 6,
          completedAt: new Date(),
        },
      ]);

      const result = await service.getMockInterviewStats('user-1');

      expect(result.totalCompleted).toBe(2);
      expect(result.bestScore).toBe(8);
      expect(result.averageScore).toBe(7);
    });
  });

  // ─── abandonMockInterview ─────────────────────────────────────

  describe('abandonMockInterview', () => {
    it('should abandon an in-progress interview', async () => {
      mockPrisma.mockInterview.findUnique.mockResolvedValue({
        id: 'mi-1',
        userId: 'user-1',
        status: MockInterviewStatus.IN_PROGRESS,
      });
      mockPrisma.mockInterview.update.mockResolvedValue({});
      mockPrisma.mockInterviewPhase.updateMany.mockResolvedValue({});

      await service.abandonMockInterview('user-1', 'mi-1');

      expect(mockPrisma.mockInterview.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { status: MockInterviewStatus.ABANDONED },
        }),
      );
    });

    it('should throw NotFoundException if not found', async () => {
      mockPrisma.mockInterview.findUnique.mockResolvedValue(null);

      await expect(
        service.abandonMockInterview('user-1', 'bad'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if wrong user', async () => {
      mockPrisma.mockInterview.findUnique.mockResolvedValue({
        id: 'mi-1',
        userId: 'other',
        status: MockInterviewStatus.IN_PROGRESS,
      });

      await expect(
        service.abandonMockInterview('user-1', 'mi-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if not in progress', async () => {
      mockPrisma.mockInterview.findUnique.mockResolvedValue({
        id: 'mi-1',
        userId: 'user-1',
        status: MockInterviewStatus.COMPLETED,
      });

      await expect(
        service.abandonMockInterview('user-1', 'mi-1'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ─── isMockInterviewSession ───────────────────────────────────

  describe('isMockInterviewSession', () => {
    it('should return true if session belongs to a mock interview phase', async () => {
      mockPrisma.mockInterviewPhase.findUnique.mockResolvedValue({ id: 'p1' });

      const result = await service.isMockInterviewSession('session-1');

      expect(result).toBe(true);
    });

    it('should return false if session does not belong to any phase', async () => {
      mockPrisma.mockInterviewPhase.findUnique.mockResolvedValue(null);

      const result = await service.isMockInterviewSession('session-1');

      expect(result).toBe(false);
    });
  });

  // ─── getMockPhaseSystemPrompt ─────────────────────────────────

  describe('getMockPhaseSystemPrompt', () => {
    it('should return the system prompt content', async () => {
      mockPrisma.message.findFirst.mockResolvedValue({
        content: 'You are a mock interviewer.',
      });

      const result = await service.getMockPhaseSystemPrompt('session-1');

      expect(result).toBe('You are a mock interviewer.');
    });

    it('should return null if no system message found', async () => {
      mockPrisma.message.findFirst.mockResolvedValue(null);

      const result = await service.getMockPhaseSystemPrompt('session-1');

      expect(result).toBeNull();
    });
  });
});
