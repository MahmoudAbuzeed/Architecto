import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { CompanyPrepService } from './company-prep.service';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';

jest.mock('./company-prep-prompts', () => ({
  buildCompanyPrepPrompt: jest.fn().mockReturnValue('mocked prep prompt'),
}));

const mockPrisma = {
  companyPrepProfile: {
    create: jest.fn(),
    findMany: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
  },
};

const mockAiService = {
  generateText: jest.fn(),
};

const mockCreditsService = {
  checkBalance: jest.fn(),
  deductCredits: jest.fn(),
};

describe('CompanyPrepService', () => {
  let service: CompanyPrepService;

  const userId = 'user-1';
  const profileId = 'profile-1';

  const mockProfile = {
    id: profileId,
    userId,
    companyName: 'TechCorp',
    companyUrl: 'https://techcorp.com',
    jobDescription: 'Senior Engineer',
    industry: 'SAAS',
    status: 'active',
    prepPlan: null,
    focusAreas: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompanyPrepService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: AiService, useValue: mockAiService },
        { provide: CreditsService, useValue: mockCreditsService },
        {
          provide: PlanLimitService,
          useValue: {
            getUserPlan: jest.fn().mockResolvedValue({ price: 100 }),
          },
        },
      ],
    }).compile();

    service = module.get<CompanyPrepService>(CompanyPrepService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ─── create ────────────────────────────────────────────────────────

  describe('create', () => {
    it('should create a company prep profile', async () => {
      mockPrisma.companyPrepProfile.create.mockResolvedValue(mockProfile);

      const result = await service.create(userId, {
        companyName: 'TechCorp',
        companyUrl: 'https://techcorp.com',
        jobDescription: 'Senior Engineer',
        industry: 'SAAS',
      });

      expect(result.companyName).toBe('TechCorp');
      expect(mockPrisma.companyPrepProfile.create).toHaveBeenCalledWith({
        data: {
          userId,
          companyName: 'TechCorp',
          companyUrl: 'https://techcorp.com',
          jobDescription: 'Senior Engineer',
          industry: 'SAAS',
        },
      });
    });

    it('should create with only required fields', async () => {
      mockPrisma.companyPrepProfile.create.mockResolvedValue({
        ...mockProfile,
        companyUrl: null,
        jobDescription: null,
        industry: null,
      });

      await service.create(userId, { companyName: 'MinimalCorp' });

      expect(mockPrisma.companyPrepProfile.create).toHaveBeenCalledWith({
        data: {
          userId,
          companyName: 'MinimalCorp',
          companyUrl: undefined,
          jobDescription: undefined,
          industry: undefined,
        },
      });
    });
  });

  // ─── list ──────────────────────────────────────────────────────────

  describe('list', () => {
    it('should return active profiles for a user', async () => {
      mockPrisma.companyPrepProfile.findMany.mockResolvedValue([mockProfile]);

      const result = await service.list(userId);

      expect(result).toHaveLength(1);
      expect(mockPrisma.companyPrepProfile.findMany).toHaveBeenCalledWith({
        where: { userId, status: 'active' },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should return empty array when no profiles exist', async () => {
      mockPrisma.companyPrepProfile.findMany.mockResolvedValue([]);

      const result = await service.list(userId);
      expect(result).toEqual([]);
    });
  });

  // ─── get ───────────────────────────────────────────────────────────

  describe('get', () => {
    it('should return a profile by id and userId', async () => {
      mockPrisma.companyPrepProfile.findFirst.mockResolvedValue(mockProfile);

      const result = await service.get(profileId, userId);
      expect(result.id).toBe(profileId);
    });

    it('should throw NotFoundException when profile not found', async () => {
      mockPrisma.companyPrepProfile.findFirst.mockResolvedValue(null);

      await expect(service.get('bad-id', userId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should not return profile belonging to another user', async () => {
      mockPrisma.companyPrepProfile.findFirst.mockResolvedValue(null);

      await expect(service.get(profileId, 'other-user')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ─── generatePlan ─────────────────────────────────────────────────

  describe('generatePlan', () => {
    it('should generate a plan and update the profile', async () => {
      mockCreditsService.checkBalance.mockResolvedValue(undefined);
      mockPrisma.companyPrepProfile.findFirst.mockResolvedValue(mockProfile);
      mockAiService.generateText.mockResolvedValue({
        text: '```json\n{"focusAreas":[{"topic":"System Design"},{"topic":"API Design"}],"overview":"Plan overview"}\n```',
        usage: {
          creditsUsed: 50,
          inputTokens: 30,
          outputTokens: 20,
          model: 'haiku',
          creditMultiplier: 0.5,
        },
      });
      mockPrisma.companyPrepProfile.update.mockResolvedValue({
        ...mockProfile,
        prepPlan: { focusAreas: [{ topic: 'System Design' }] },
        focusAreas: ['System Design', 'API Design'],
      });

      const result = await service.generatePlan(profileId, userId);

      expect(mockCreditsService.checkBalance).toHaveBeenCalledWith(userId);
      expect(mockAiService.generateText).toHaveBeenCalledWith(
        'mocked prep prompt',
        { maxTokens: 4096 },
      );
      expect(mockCreditsService.deductCredits).toHaveBeenCalledWith(
        userId,
        50,
        expect.objectContaining({
          feature: 'company_prep',
          sessionId: profileId,
        }),
      );
      expect(mockPrisma.companyPrepProfile.update).toHaveBeenCalledWith({
        where: { id: profileId },
        data: {
          prepPlan: expect.any(Object),
          focusAreas: ['System Design', 'API Design'],
        },
      });
      expect(result.focusAreas).toEqual(['System Design', 'API Design']);
    });

    it('should handle AI response without valid JSON (fallback to raw)', async () => {
      mockCreditsService.checkBalance.mockResolvedValue(undefined);
      mockPrisma.companyPrepProfile.findFirst.mockResolvedValue(mockProfile);
      mockAiService.generateText.mockResolvedValue({
        text: 'This is not JSON at all',
        usage: {
          creditsUsed: 10,
          inputTokens: 5,
          outputTokens: 5,
          model: 'haiku',
          creditMultiplier: 0.5,
        },
      });
      mockPrisma.companyPrepProfile.update.mockResolvedValue({
        ...mockProfile,
        prepPlan: { raw: 'This is not JSON at all' },
        focusAreas: [],
      });

      await service.generatePlan(profileId, userId);

      expect(mockPrisma.companyPrepProfile.update).toHaveBeenCalledWith({
        where: { id: profileId },
        data: {
          prepPlan: { raw: 'This is not JSON at all' },
          focusAreas: [],
        },
      });
    });

    it('should handle JSON without focusAreas', async () => {
      mockCreditsService.checkBalance.mockResolvedValue(undefined);
      mockPrisma.companyPrepProfile.findFirst.mockResolvedValue(mockProfile);
      mockAiService.generateText.mockResolvedValue({
        text: '{"overview":"Plan without focus areas"}',
        usage: {
          creditsUsed: 10,
          inputTokens: 5,
          outputTokens: 5,
          model: 'haiku',
          creditMultiplier: 0.5,
        },
      });
      mockPrisma.companyPrepProfile.update.mockResolvedValue({
        ...mockProfile,
        prepPlan: { overview: 'Plan without focus areas' },
        focusAreas: [],
      });

      await service.generatePlan(profileId, userId);

      expect(mockPrisma.companyPrepProfile.update).toHaveBeenCalledWith({
        where: { id: profileId },
        data: expect.objectContaining({ focusAreas: [] }),
      });
    });

    it('should throw NotFoundException if profile does not exist', async () => {
      mockCreditsService.checkBalance.mockResolvedValue(undefined);
      mockPrisma.companyPrepProfile.findFirst.mockResolvedValue(null);

      await expect(service.generatePlan('bad-id', userId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should not deduct credits when usage is falsy', async () => {
      mockCreditsService.checkBalance.mockResolvedValue(undefined);
      mockPrisma.companyPrepProfile.findFirst.mockResolvedValue(mockProfile);
      mockAiService.generateText.mockResolvedValue({
        text: '{"overview":"test"}',
        usage: null,
      });
      mockPrisma.companyPrepProfile.update.mockResolvedValue(mockProfile);

      await service.generatePlan(profileId, userId);

      expect(mockCreditsService.deductCredits).not.toHaveBeenCalled();
    });
  });

  // ─── archive ──────────────────────────────────────────────────────

  describe('archive', () => {
    it('should archive an existing profile', async () => {
      mockPrisma.companyPrepProfile.findFirst.mockResolvedValue(mockProfile);
      mockPrisma.companyPrepProfile.update.mockResolvedValue({
        ...mockProfile,
        status: 'archived',
      });

      const result = await service.archive(profileId, userId);

      expect(result.status).toBe('archived');
      expect(mockPrisma.companyPrepProfile.update).toHaveBeenCalledWith({
        where: { id: profileId },
        data: { status: 'archived' },
      });
    });

    it('should throw NotFoundException if profile does not exist', async () => {
      mockPrisma.companyPrepProfile.findFirst.mockResolvedValue(null);

      await expect(service.archive('bad-id', userId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException if profile belongs to another user', async () => {
      mockPrisma.companyPrepProfile.findFirst.mockResolvedValue(null);

      await expect(service.archive(profileId, 'other-user')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
