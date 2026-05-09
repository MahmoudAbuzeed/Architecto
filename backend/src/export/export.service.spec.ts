import { Test, TestingModule } from '@nestjs/testing';
import {
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { ExportService } from './export.service';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';

describe('ExportService', () => {
  let service: ExportService;
  let prisma: Record<string, any>;
  let aiService: Record<string, any>;
  let creditsService: Record<string, any>;

  const mockDesign = {
    id: 'design-1',
    summary: 'Test design',
    components: [],
    diagrams: {},
    databaseDesign: {},
    apiContracts: [],
    scalingNotes: {},
    tradeoffs: [],
    techStack: {},
    updatedAt: new Date('2024-01-01'),
  };

  const mockSession = {
    id: 'session-1',
    userId: 'user-1',
    title: 'My Architecture',
    description: 'A test session',
    mode: 'DESIGN',
    createdAt: new Date(),
    design: mockDesign,
    messages: [
      { role: 'USER', content: 'Design a chat app', createdAt: new Date() },
      {
        role: 'ASSISTANT',
        content: 'Here is the design...',
        createdAt: new Date(),
      },
    ],
  };

  beforeEach(async () => {
    prisma = {
      designSession: {
        findUnique: jest.fn(),
      },
      designExport: {
        findUnique: jest.fn(),
        upsert: jest.fn(),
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
        ExportService,
        { provide: PrismaService, useValue: prisma },
        { provide: AiService, useValue: aiService },
        { provide: CreditsService, useValue: creditsService },
      ],
    }).compile();

    service = module.get<ExportService>(ExportService);
  });

  describe('generateDesignPdf', () => {
    it('should generate HTML report for a valid session', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);

      const result = await service.generateDesignPdf('session-1', 'user-1');

      expect(result.html).toContain('My Architecture');
      expect(result.html).toContain('Architecto Design Report');
      expect(result.filename).toBe('my-architecture-report.html');
    });

    it('should throw NotFoundException when session not found', async () => {
      prisma.designSession.findUnique.mockResolvedValue(null);

      await expect(
        service.generateDesignPdf('nonexistent', 'user-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when user does not own session', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);

      await expect(
        service.generateDesignPdf('session-1', 'other-user'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should handle session without design', async () => {
      prisma.designSession.findUnique.mockResolvedValue({
        ...mockSession,
        design: null,
      });

      const result = await service.generateDesignPdf('session-1', 'user-1');

      expect(result.html).not.toContain('Architecture Overview');
    });

    it('should sanitize title for filename', async () => {
      prisma.designSession.findUnique.mockResolvedValue({
        ...mockSession,
        title: 'My App! @#$ Design (v2)',
      });

      const result = await service.generateDesignPdf('session-1', 'user-1');

      expect(result.filename).toBe('my-app------design--v2--report.html');
    });
  });

  describe('exportDesign', () => {
    it('should throw BadRequestException for invalid format', async () => {
      await expect(
        service.exportDesign('session-1', 'user-1', 'invalid-format'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when session not found', async () => {
      prisma.designSession.findUnique.mockResolvedValue(null);

      await expect(
        service.exportDesign('session-1', 'user-1', 'docker-compose'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when user does not own session', async () => {
      prisma.designSession.findUnique.mockResolvedValue({
        ...mockSession,
        userId: 'other-user',
      });

      await expect(
        service.exportDesign('session-1', 'user-1', 'docker-compose'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException when design not generated', async () => {
      prisma.designSession.findUnique.mockResolvedValue({
        ...mockSession,
        design: null,
      });

      await expect(
        service.exportDesign('session-1', 'user-1', 'docker-compose'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should return cached export when available and not stale', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      prisma.designExport.findUnique.mockResolvedValue({
        code: 'version: "3"\nservices:...',
        createdAt: new Date('2024-06-01'), // after design.updatedAt
      });

      const result = await service.exportDesign(
        'session-1',
        'user-1',
        'docker-compose',
      );

      expect(result).toEqual({
        format: 'docker-compose',
        code: 'version: "3"\nservices:...',
        filename: 'docker-compose.yml',
      });
      expect(aiService.chatWithCustomPrompt).not.toHaveBeenCalled();
    });

    it('should generate fresh export when cache is stale', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      prisma.designExport.findUnique.mockResolvedValue({
        code: 'old code',
        createdAt: new Date('2023-01-01'), // before design.updatedAt
      });
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: 'new docker-compose code',
        usage: {
          creditsUsed: 50,
          inputTokens: 100,
          outputTokens: 200,
          model: 'claude',
          creditMultiplier: 1,
        },
      });
      prisma.designExport.upsert.mockResolvedValue({});

      const result = await service.exportDesign(
        'session-1',
        'user-1',
        'docker-compose',
      );

      expect(result.code).toBe('new docker-compose code');
      expect(creditsService.checkBalance).toHaveBeenCalledWith('user-1');
      expect(creditsService.deductCredits).toHaveBeenCalled();
    });

    it('should generate export when no cache exists', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      prisma.designExport.findUnique.mockResolvedValue(null);
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: 'resource "aws_instance" {}',
        usage: {
          creditsUsed: 50,
          inputTokens: 100,
          outputTokens: 200,
          model: 'claude',
          creditMultiplier: 1,
        },
      });
      prisma.designExport.upsert.mockResolvedValue({});

      const result = await service.exportDesign(
        'session-1',
        'user-1',
        'terraform',
      );

      expect(result).toEqual({
        format: 'terraform',
        code: 'resource "aws_instance" {}',
        filename: 'main.tf',
      });
    });

    it('should handle all valid formats with correct filenames', async () => {
      const formats = [
        { format: 'docker-compose', filename: 'docker-compose.yml' },
        { format: 'terraform', filename: 'main.tf' },
        { format: 'kubernetes', filename: 'k8s-manifests.yaml' },
        { format: 'github-actions', filename: 'ci-cd.yml' },
      ];

      for (const { format, filename } of formats) {
        prisma.designSession.findUnique.mockResolvedValue(mockSession);
        prisma.designExport.findUnique.mockResolvedValue(null);
        aiService.chatWithCustomPrompt.mockResolvedValue({
          text: 'code',
          usage: {
            creditsUsed: 10,
            inputTokens: 50,
            outputTokens: 50,
            model: 'claude',
            creditMultiplier: 1,
          },
        });
        prisma.designExport.upsert.mockResolvedValue({});

        const result = await service.exportDesign(
          'session-1',
          'user-1',
          format,
        );
        expect(result.filename).toBe(filename);
      }
    });

    it('should not deduct credits when usage is null', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      prisma.designExport.findUnique.mockResolvedValue(null);
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: 'code',
        usage: null,
      });
      prisma.designExport.upsert.mockResolvedValue({});

      await service.exportDesign('session-1', 'user-1', 'docker-compose');

      expect(creditsService.deductCredits).not.toHaveBeenCalled();
    });
  });
});
