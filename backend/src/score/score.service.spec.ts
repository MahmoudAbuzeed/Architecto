import { Test, TestingModule } from '@nestjs/testing';
import {
  NotFoundException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ScoreService } from './score.service';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';

describe('ScoreService', () => {
  let service: ScoreService;
  let prisma: Record<string, any>;
  let aiService: Record<string, any>;
  let creditsService: Record<string, any>;

  const mockDesign = {
    id: 'design-1',
    summary: 'Test',
    components: [],
    diagrams: {},
    databaseDesign: {},
    apiContracts: [],
    scalingNotes: {},
    tradeoffs: [],
    techStack: {},
  };

  const mockSession = {
    id: 'session-1',
    userId: 'user-1',
    design: mockDesign,
  };

  const validScoreJson = JSON.stringify({
    overallScore: 8,
    reliability: 7,
    scalability: 9,
    security: 6,
    costEfficiency: 8,
    maintainability: 7,
    performance: 8,
    feedback: {
      reliability: 'Good redundancy',
      scalability: 'Horizontally scalable',
      security: 'Needs improvement',
      costEfficiency: 'Well optimized',
      maintainability: 'Clean architecture',
      performance: 'Fast response times',
    },
    recommendations: ['Add rate limiting', 'Implement caching'],
  });

  beforeEach(async () => {
    prisma = {
      designSession: {
        findUnique: jest.fn(),
      },
      designScore: {
        create: jest.fn(),
        findMany: jest.fn(),
      },
    };

    aiService = {
      chatWithCustomPrompt: jest.fn(),
    };

    creditsService = {
      checkBalance: jest.fn().mockResolvedValue(undefined),
      deductCredits: jest.fn().mockResolvedValue(100),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScoreService,
        { provide: PrismaService, useValue: prisma },
        { provide: AiService, useValue: aiService },
        { provide: CreditsService, useValue: creditsService },
      ],
    }).compile();

    service = module.get<ScoreService>(ScoreService);
  });

  describe('scoreDesign', () => {
    it('should score a design and persist the result', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: validScoreJson,
        usage: {
          creditsUsed: 100,
          inputTokens: 500,
          outputTokens: 300,
          model: 'claude',
          creditMultiplier: 1,
        },
      });
      const createdScore = { id: 'score-1', overallScore: 8 };
      prisma.designScore.create.mockResolvedValue(createdScore);

      const result = await service.scoreDesign('session-1', 'user-1');

      expect(result).toEqual(createdScore);
      expect(creditsService.checkBalance).toHaveBeenCalledWith('user-1');
      expect(creditsService.deductCredits).toHaveBeenCalledWith(
        'user-1',
        100,
        expect.objectContaining({ feature: 'score', sessionId: 'session-1' }),
      );
      expect(prisma.designScore.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            designId: 'design-1',
            overallScore: 8,
            reliability: 7,
            scalability: 9,
          }),
        }),
      );
    });

    it('should throw NotFoundException when session not found', async () => {
      prisma.designSession.findUnique.mockResolvedValue(null);

      await expect(
        service.scoreDesign('nonexistent', 'user-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when user does not own session', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);

      await expect(
        service.scoreDesign('session-1', 'other-user'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException when design not generated', async () => {
      prisma.designSession.findUnique.mockResolvedValue({
        ...mockSession,
        design: null,
      });

      await expect(service.scoreDesign('session-1', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should handle AI response with markdown code fences', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: '```json\n' + validScoreJson + '\n```',
        usage: {
          creditsUsed: 100,
          inputTokens: 500,
          outputTokens: 300,
          model: 'claude',
          creditMultiplier: 1,
        },
      });
      prisma.designScore.create.mockResolvedValue({ id: 'score-1' });

      await expect(
        service.scoreDesign('session-1', 'user-1'),
      ).resolves.toBeDefined();
    });

    it('should throw InternalServerErrorException for invalid AI response', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: 'This is not valid JSON',
        usage: {
          creditsUsed: 100,
          inputTokens: 500,
          outputTokens: 300,
          model: 'claude',
          creditMultiplier: 1,
        },
      });

      await expect(service.scoreDesign('session-1', 'user-1')).rejects.toThrow(
        InternalServerErrorException,
      );
    });

    it('should throw InternalServerErrorException when score is out of range', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      const invalidScore = JSON.parse(validScoreJson);
      invalidScore.overallScore = 15; // out of 0-10 range
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: JSON.stringify(invalidScore),
        usage: {
          creditsUsed: 100,
          inputTokens: 500,
          outputTokens: 300,
          model: 'claude',
          creditMultiplier: 1,
        },
      });

      await expect(service.scoreDesign('session-1', 'user-1')).rejects.toThrow(
        InternalServerErrorException,
      );
    });

    it('should throw InternalServerErrorException when feedback is missing', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      const invalidScore = JSON.parse(validScoreJson);
      delete invalidScore.feedback;
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: JSON.stringify(invalidScore),
        usage: {
          creditsUsed: 100,
          inputTokens: 500,
          outputTokens: 300,
          model: 'claude',
          creditMultiplier: 1,
        },
      });

      await expect(service.scoreDesign('session-1', 'user-1')).rejects.toThrow(
        InternalServerErrorException,
      );
    });

    it('should throw InternalServerErrorException when recommendations is empty', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      const invalidScore = JSON.parse(validScoreJson);
      invalidScore.recommendations = [];
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: JSON.stringify(invalidScore),
        usage: {
          creditsUsed: 100,
          inputTokens: 500,
          outputTokens: 300,
          model: 'claude',
          creditMultiplier: 1,
        },
      });

      await expect(service.scoreDesign('session-1', 'user-1')).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('getScores', () => {
    it('should return scores for a valid session', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      const scores = [{ id: 'score-1', overallScore: 8 }];
      prisma.designScore.findMany.mockResolvedValue(scores);

      const result = await service.getScores('session-1', 'user-1');

      expect(result).toEqual(scores);
      expect(prisma.designScore.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { designId: 'design-1' },
          orderBy: { createdAt: 'desc' },
        }),
      );
    });

    it('should throw NotFoundException when session not found', async () => {
      prisma.designSession.findUnique.mockResolvedValue(null);

      await expect(service.getScores('nonexistent', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException when user does not own session', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);

      await expect(
        service.getScores('session-1', 'other-user'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException when design not generated', async () => {
      prisma.designSession.findUnique.mockResolvedValue({
        ...mockSession,
        design: null,
      });

      await expect(service.getScores('session-1', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
