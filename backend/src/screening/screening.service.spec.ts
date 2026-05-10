import { Test, TestingModule } from '@nestjs/testing';
import { ScreeningService } from './screening.service';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { MailService } from '../mail/mail.service';
import { UploadService } from '../upload/upload.service';
import { CodeExecutionService } from '../code-execution/code-execution.service';
import { ConfigService } from '@nestjs/config';
import {
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { ScreeningStatus, ScreeningMode } from '@prisma/client';

describe('ScreeningService', () => {
  let service: ScreeningService;
  let prisma: any;
  let aiService: any;
  let creditsService: any;
  let planLimitService: any;
  let mailService: any;
  let uploadService: any;
  let configService: any;

  const mockPrisma = {
    interviewBlueprint: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
    },
    candidateScreening: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
    },
    teamMember: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    pipelineConfig: {
      upsert: jest.fn(),
      findUnique: jest.fn(),
    },
    companyStandards: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    screeningBatch: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    team: {
      findUnique: jest.fn(),
    },
  };

  const mockAiService = {
    generateText: jest.fn(),
    generateTextWithDocument: jest.fn(),
    streamWithCustomPrompt: jest.fn(),
  };

  const mockCreditsService = {
    checkBalance: jest.fn(),
    deductCredits: jest.fn(),
  };

  const mockPlanLimitService = {
    checkFeatureAccess: jest.fn(),
  };

  const mockMailService = {
    sendScreeningInviteEmail: jest.fn().mockResolvedValue(undefined),
    sendScreeningPassedEmail: jest.fn().mockResolvedValue(undefined),
    sendScreeningRejectedEmail: jest.fn().mockResolvedValue(undefined),
    sendScreeningCompletedNotification: jest.fn().mockResolvedValue(undefined),
  };

  const mockUploadService = {
    getFileAsBase64: jest.fn(),
    getFile: jest.fn(),
  };

  const mockCodeExecutionService = {
    executeCode: jest.fn(),
    runTests: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue('http://localhost:5173'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScreeningService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: AiService, useValue: mockAiService },
        { provide: CreditsService, useValue: mockCreditsService },
        { provide: PlanLimitService, useValue: mockPlanLimitService },
        { provide: MailService, useValue: mockMailService },
        { provide: UploadService, useValue: mockUploadService },
        { provide: CodeExecutionService, useValue: mockCodeExecutionService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<ScreeningService>(ScreeningService);
    prisma = module.get(PrismaService);
    aiService = module.get(AiService);
    creditsService = module.get(CreditsService);
    planLimitService = module.get(PlanLimitService);
    mailService = module.get(MailService);
    uploadService = module.get(UploadService);
    configService = module.get(ConfigService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ─── createBlueprint ──────────────────────────────────────────

  describe('createBlueprint', () => {
    it('should create a blueprint with AI-generated config', async () => {
      mockPlanLimitService.checkFeatureAccess.mockResolvedValue(undefined);
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockAiService.generateText.mockResolvedValue({
        text: '{"phases":[{"durationMinutes":15}],"scoringCriteria":{"technical":5},"redFlags":["no experience"],"focusAreas":["backend"]}',
        usage: {
          creditsUsed: 1,
          inputTokens: 100,
          outputTokens: 200,
          model: 'claude',
          creditMultiplier: 1,
        },
      });
      mockCreditsService.deductCredits.mockResolvedValue(undefined);
      const blueprint = { id: 'bp-1', title: 'Senior Backend' };
      mockPrisma.interviewBlueprint.create.mockResolvedValue(blueprint);

      const result = await service.createBlueprint('user-1', 'team-1', {
        title: 'Senior Backend',
        industry: 'TECHNOLOGY' as any,
        role: 'Senior Backend Engineer',
        level: 'senior',
      });

      expect(result).toEqual(blueprint);
      expect(mockPrisma.interviewBlueprint.create).toHaveBeenCalled();
    });

    it('should handle AI returning invalid JSON gracefully', async () => {
      mockPlanLimitService.checkFeatureAccess.mockResolvedValue(undefined);
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockAiService.generateText.mockResolvedValue({
        text: 'Not valid JSON at all',
        usage: null,
      });
      mockPrisma.interviewBlueprint.create.mockResolvedValue({ id: 'bp-1' });

      const result = await service.createBlueprint('user-1', 'team-1', {
        title: 'Test',
        industry: 'TECHNOLOGY' as any,
        role: 'Engineer',
        level: 'senior',
      });

      expect(result).toBeDefined();
    });

    it('should throw ForbiddenException if not a team member', async () => {
      mockPlanLimitService.checkFeatureAccess.mockResolvedValue(undefined);
      mockPrisma.teamMember.findUnique.mockResolvedValue(null);

      await expect(
        service.createBlueprint('user-1', 'team-1', {
          title: 'Test',
          industry: 'TECHNOLOGY' as any,
          role: 'Engineer',
          level: 'senior',
        }),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  // ─── listBlueprints ───────────────────────────────────────────

  describe('listBlueprints', () => {
    it('should return active blueprints', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      const blueprints = [{ id: 'bp-1', title: 'Blueprint' }];
      mockPrisma.interviewBlueprint.findMany.mockResolvedValue(blueprints);

      const result = await service.listBlueprints('user-1', 'team-1');

      expect(result).toEqual(blueprints);
    });
  });

  // ─── getBlueprint ─────────────────────────────────────────────

  describe('getBlueprint', () => {
    it('should return a blueprint by id', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      const blueprint = { id: 'bp-1', title: 'Blueprint' };
      mockPrisma.interviewBlueprint.findFirst.mockResolvedValue(blueprint);

      const result = await service.getBlueprint('user-1', 'team-1', 'bp-1');

      expect(result).toEqual(blueprint);
    });

    it('should throw NotFoundException if blueprint not found', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.interviewBlueprint.findFirst.mockResolvedValue(null);

      await expect(
        service.getBlueprint('user-1', 'team-1', 'bad'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─── addCandidate ─────────────────────────────────────────────

  describe('addCandidate', () => {
    it('should create a candidate screening', async () => {
      mockPlanLimitService.checkFeatureAccess.mockResolvedValue(undefined);
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.interviewBlueprint.findFirst.mockResolvedValue({
        id: 'bp-1',
        industry: 'TECHNOLOGY',
        role: 'Engineer',
        steps: [],
      });
      const candidate = {
        id: 'c-1',
        candidateName: 'John',
        cvUrl: 'http://s3/cv.pdf',
      };
      mockPrisma.candidateScreening.create.mockResolvedValue(candidate);
      mockPrisma.candidateScreening.findUnique.mockResolvedValue({
        ...candidate,
        cvFitScore: null,
      });
      mockPrisma.companyStandards.findUnique.mockResolvedValue(null);
      mockUploadService.getFileAsBase64.mockRejectedValue(
        new Error('skip CV in test'),
      );

      const result = await service.addCandidate('user-1', 'team-1', {
        blueprintId: 'bp-1',
        candidateName: 'John',
        candidateEmail: 'john@test.com',
        cvUrl: 'http://s3/cv.pdf',
      });

      expect(result).toEqual({ ...candidate, cvFitScore: null });
    });

    it('should throw NotFoundException if blueprint not found', async () => {
      mockPlanLimitService.checkFeatureAccess.mockResolvedValue(undefined);
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.interviewBlueprint.findFirst.mockResolvedValue(null);

      await expect(
        service.addCandidate('user-1', 'team-1', {
          blueprintId: 'bad',
          candidateName: 'John',
          candidateEmail: 'john@test.com',
          cvUrl: 'http://s3/cv.pdf',
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─── listCandidates ───────────────────────────────────────────

  describe('listCandidates', () => {
    it('should return paginated candidate list', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.candidateScreening.findMany.mockResolvedValue([{ id: 'c-1' }]);
      mockPrisma.candidateScreening.count.mockResolvedValue(1);

      const result = await service.listCandidates('user-1', 'team-1');

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should filter by status', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.candidateScreening.findMany.mockResolvedValue([]);
      mockPrisma.candidateScreening.count.mockResolvedValue(0);

      await service.listCandidates('user-1', 'team-1', 'SCORED');

      const findCall = mockPrisma.candidateScreening.findMany.mock.calls[0][0];
      expect(findCall.where.status).toBe('SCORED');
    });
  });

  // ─── getCandidate ─────────────────────────────────────────────

  describe('getCandidate', () => {
    it('should return candidate with blueprint', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      const candidate = { id: 'c-1', blueprint: { title: 'Blueprint' } };
      mockPrisma.candidateScreening.findFirst.mockResolvedValue(candidate);

      const result = await service.getCandidate('user-1', 'team-1', 'c-1');

      expect(result).toEqual(candidate);
    });

    it('should throw NotFoundException if candidate not found', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.candidateScreening.findFirst.mockResolvedValue(null);

      await expect(
        service.getCandidate('user-1', 'team-1', 'bad'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─── inviteCandidate ──────────────────────────────────────────

  describe('inviteCandidate', () => {
    it('should send invite email and update status', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.candidateScreening.findFirst.mockResolvedValue({
        id: 'c-1',
        candidateEmail: 'john@test.com',
        candidateName: 'John',
        interviewToken: 'token-123',
        blueprint: { role: 'Engineer' },
      });
      mockPrisma.candidateScreening.update.mockResolvedValue({
        id: 'c-1',
        status: ScreeningStatus.INVITED,
      });

      const result = await service.inviteCandidate('user-1', 'team-1', 'c-1');

      expect(mockMailService.sendScreeningInviteEmail).toHaveBeenCalled();
      expect(result.status).toBe(ScreeningStatus.INVITED);
    });
  });

  // ─── scoreCandidate ───────────────────────────────────────────

  describe('scoreCandidate', () => {
    it('should score a candidate with quiz data', async () => {
      mockPlanLimitService.checkFeatureAccess.mockResolvedValue(undefined);
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.candidateScreening.findFirst.mockResolvedValue({
        id: 'c-1',
        interviewData: { responses: [] },
        chatTranscript: null,
        blueprint: {
          industry: 'TECHNOLOGY',
          role: 'Engineer',
          scoringCriteria: {},
          redFlags: [],
        },
      });
      mockAiService.generateText.mockResolvedValue({
        text: '{"overallScore":85,"recommendation":"YES"}',
        usage: {
          creditsUsed: 1,
          inputTokens: 100,
          outputTokens: 200,
          model: 'claude',
          creditMultiplier: 1,
        },
      });
      mockCreditsService.deductCredits.mockResolvedValue(undefined);
      mockPrisma.candidateScreening.update.mockResolvedValue({
        id: 'c-1',
        status: ScreeningStatus.SCORED,
      });

      const result = await service.scoreCandidate('user-1', 'team-1', 'c-1');

      expect(result.status).toBe(ScreeningStatus.SCORED);
    });

    it('should throw NotFoundException if no interview data', async () => {
      mockPlanLimitService.checkFeatureAccess.mockResolvedValue(undefined);
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.candidateScreening.findFirst.mockResolvedValue({
        id: 'c-1',
        interviewData: null,
        chatTranscript: null,
        blueprint: {},
      });

      await expect(
        service.scoreCandidate('user-1', 'team-1', 'c-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─── getInterviewByToken ──────────────────────────────────────

  describe('getInterviewByToken', () => {
    it('should return interview details for valid token', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue({
        candidateName: 'John',
        expiresAt: new Date(Date.now() + 86400000),
        status: ScreeningStatus.INVITED,
        startedAt: null,
        currentStep: 'quiz',
        chatTranscript: null,
        blueprint: {
          title: 'Senior Engineer',
          role: 'Engineer',
          industry: 'TECHNOLOGY',
          level: 'senior',
          phases: [{ durationMinutes: 15 }, { durationMinutes: 20 }],
          screeningMode: ScreeningMode.QUIZ,
          steps: [],
          teamId: 'team-1',
        },
      });
      mockPrisma.team.findUnique.mockResolvedValue({
        companyLogoUrl: null,
        brandColor: null,
      });

      const result = await service.getInterviewByToken('token-123');

      expect(result.candidateName).toBe('John');
      expect(result.totalDurationMinutes).toBe(35);
    });

    it('should throw NotFoundException for invalid token', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue(null);

      await expect(service.getInterviewByToken('bad')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if expired', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue({
        candidateName: 'John',
        expiresAt: new Date(Date.now() - 86400000),
        blueprint: { phases: [], screeningMode: ScreeningMode.QUIZ },
      });

      await expect(service.getInterviewByToken('expired')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  // ─── startInterview ───────────────────────────────────────────

  describe('startInterview', () => {
    it('should start an invited interview', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue({
        id: 'c-1',
        status: ScreeningStatus.INVITED,
      });
      mockPrisma.candidateScreening.update.mockResolvedValue({
        id: 'c-1',
        status: ScreeningStatus.IN_PROGRESS,
      });

      const result = await service.startInterview('token-123');

      expect(result.status).toBe(ScreeningStatus.IN_PROGRESS);
    });

    it('should throw NotFoundException for invalid token', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue(null);

      await expect(service.startInterview('bad')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if already completed', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue({
        id: 'c-1',
        status: ScreeningStatus.COMPLETED,
      });

      await expect(service.startInterview('token')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should return existing record if already in progress', async () => {
      const existing = { id: 'c-1', status: ScreeningStatus.IN_PROGRESS };
      mockPrisma.candidateScreening.findUnique.mockResolvedValue(existing);

      const result = await service.startInterview('token');

      expect(result).toEqual(existing);
      expect(mockPrisma.candidateScreening.update).not.toHaveBeenCalled();
    });

    it('should throw ForbiddenException if status is PENDING (not INVITED)', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue({
        id: 'c-1',
        status: ScreeningStatus.PENDING,
      });

      await expect(service.startInterview('token')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  // ─── completeInterview ────────────────────────────────────────

  describe('completeInterview', () => {
    it('should complete a quiz-only interview', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue({
        id: 'c-1',
        teamId: 'team-1',
        candidateName: 'John',
        candidateEmail: 'john@test.com',
        status: ScreeningStatus.IN_PROGRESS,
        blueprint: {
          role: 'Engineer',
          industry: 'TECHNOLOGY',
          screeningMode: ScreeningMode.QUIZ,
          pipelineConfig: null,
        },
      });
      mockPrisma.candidateScreening.update.mockResolvedValue({
        id: 'c-1',
        status: ScreeningStatus.COMPLETED,
      });
      mockPrisma.teamMember.findMany.mockResolvedValue([]);

      const result = await service.completeInterview('token', {
        responses: [],
      });

      expect(result.status).toBe(ScreeningStatus.COMPLETED);
    });

    it('should throw NotFoundException for invalid token', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue(null);

      await expect(service.completeInterview('bad', {})).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if already completed', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue({
        id: 'c-1',
        status: ScreeningStatus.COMPLETED,
        blueprint: {},
      });

      await expect(service.completeInterview('token', {})).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  // ─── completeChatInterview ────────────────────────────────────

  describe('completeChatInterview', () => {
    it('should mark chat interview as completed', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue({
        id: 'c-1',
        teamId: 'team-1',
        candidateName: 'John',
        candidateEmail: 'john@test.com',
        chatTranscript: [{ role: 'user', content: 'Hello' }],
        blueprint: {
          role: 'Engineer',
          industry: 'TECH',
          pipelineConfig: null,
        },
      });
      mockPrisma.candidateScreening.update.mockResolvedValue({
        id: 'c-1',
        status: ScreeningStatus.COMPLETED,
      });
      mockPrisma.teamMember.findMany.mockResolvedValue([]);

      const result = await service.completeChatInterview('token');

      expect(result.status).toBe(ScreeningStatus.COMPLETED);
    });

    it('should throw NotFoundException for invalid token', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue(null);

      await expect(service.completeChatInterview('bad')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ─── Pipeline Config ──────────────────────────────────────────

  describe('createOrUpdatePipelineConfig', () => {
    it('should upsert pipeline config', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.interviewBlueprint.findFirst.mockResolvedValue({ id: 'bp-1' });
      mockPrisma.pipelineConfig.upsert.mockResolvedValue({
        blueprintId: 'bp-1',
        autoScore: true,
      });

      const result = await service.createOrUpdatePipelineConfig(
        'user-1',
        'team-1',
        'bp-1',
        {
          autoScore: true,
        } as any,
      );

      expect(result.autoScore).toBe(true);
    });

    it('should throw NotFoundException if blueprint not found', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.interviewBlueprint.findFirst.mockResolvedValue(null);

      await expect(
        service.createOrUpdatePipelineConfig(
          'user-1',
          'team-1',
          'bad',
          {} as any,
        ),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─── Company Standards ────────────────────────────────────────

  describe('getCompanyStandards', () => {
    it('should return company standards', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.companyStandards.findUnique.mockResolvedValue({
        teamId: 'team-1',
        companyName: 'Acme',
      });

      const result = await service.getCompanyStandards('user-1', 'team-1');

      expect(result?.companyName).toBe('Acme');
    });
  });

  describe('updateCompanyStandards', () => {
    it('should upsert company standards', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.companyStandards.upsert.mockResolvedValue({
        teamId: 'team-1',
        companyName: 'NewCo',
      });

      const result = await service.updateCompanyStandards('user-1', 'team-1', {
        companyName: 'NewCo',
      } as any);

      expect(result.companyName).toBe('NewCo');
    });
  });

  // ─── Batches ──────────────────────────────────────────────────

  describe('createBatch', () => {
    it('should create a screening batch', async () => {
      mockPlanLimitService.checkFeatureAccess.mockResolvedValue(undefined);
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.interviewBlueprint.findFirst.mockResolvedValue({ id: 'bp-1' });
      const batch = { id: 'batch-1', title: 'Q1 Hiring' };
      mockPrisma.screeningBatch.create.mockResolvedValue(batch);

      const result = await service.createBatch('user-1', 'team-1', {
        blueprintId: 'bp-1',
        title: 'Q1 Hiring',
      });

      expect(result).toEqual(batch);
    });

    it('should throw NotFoundException if blueprint not found', async () => {
      mockPlanLimitService.checkFeatureAccess.mockResolvedValue(undefined);
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.interviewBlueprint.findFirst.mockResolvedValue(null);

      await expect(
        service.createBatch('user-1', 'team-1', {
          blueprintId: 'bad',
          title: 'Test',
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('listBatches', () => {
    it('should return batches for a team', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.screeningBatch.findMany.mockResolvedValue([{ id: 'batch-1' }]);

      const result = await service.listBatches('user-1', 'team-1');

      expect(result).toHaveLength(1);
    });
  });

  describe('getBatch', () => {
    it('should return batch with candidates', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.screeningBatch.findFirst.mockResolvedValue({
        id: 'batch-1',
        candidates: [],
      });

      const result = await service.getBatch('user-1', 'team-1', 'batch-1');

      expect(result.id).toBe('batch-1');
    });

    it('should throw NotFoundException if batch not found', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.screeningBatch.findFirst.mockResolvedValue(null);

      await expect(service.getBatch('user-1', 'team-1', 'bad')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ─── promoteCandidate ─────────────────────────────────────────

  describe('promoteCandidate', () => {
    it('should promote candidate to next status', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.candidateScreening.findFirst.mockResolvedValue({
        id: 'c-1',
        status: ScreeningStatus.SCORED,
        candidateEmail: 'john@test.com',
        candidateName: 'John',
        teamId: 'team-1',
        interviewToken: 'token',
        blueprint: { role: 'Engineer', title: 'Test', industry: 'TECH' },
      });
      mockPrisma.candidateScreening.update.mockResolvedValue({
        id: 'c-1',
        status: ScreeningStatus.PASSED,
        blueprint: { title: 'Test', role: 'Engineer', industry: 'TECH' },
      });
      mockPrisma.team.findUnique.mockResolvedValue({ name: 'Acme' });

      const result = await service.promoteCandidate('user-1', 'team-1', 'c-1');

      expect(result.status).toBe(ScreeningStatus.PASSED);
    });
  });

  // ─── rejectCandidate ──────────────────────────────────────────

  describe('rejectCandidate', () => {
    it('should reject a candidate', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.candidateScreening.findFirst.mockResolvedValue({
        id: 'c-1',
        candidateEmail: 'john@test.com',
        candidateName: 'John',
        teamId: 'team-1',
        blueprint: { role: 'Engineer', title: 'Test', industry: 'TECH' },
      });
      mockPrisma.candidateScreening.update.mockResolvedValue({
        id: 'c-1',
        status: ScreeningStatus.REJECTED,
        blueprint: { title: 'Test', role: 'Engineer', industry: 'TECH' },
      });
      mockPrisma.team.findUnique.mockResolvedValue({ name: 'Acme' });

      const result = await service.rejectCandidate('user-1', 'team-1', 'c-1');

      expect(result.status).toBe(ScreeningStatus.REJECTED);
    });
  });

  // ─── getChatScreening ─────────────────────────────────────────

  describe('getChatScreening', () => {
    it('should return screening with chat prompt', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue({
        id: 'c-1',
        expiresAt: new Date(Date.now() + 86400000),
        blueprint: {
          chatSystemPrompt: 'You are an interviewer',
          screeningMode: ScreeningMode.CHAT,
        },
      });

      const result = await service.getChatScreening('token');

      expect(result.id).toBe('c-1');
    });

    it('should throw NotFoundException for invalid token', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue(null);

      await expect(service.getChatScreening('bad')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if expired', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue({
        expiresAt: new Date(Date.now() - 86400000),
        blueprint: { chatSystemPrompt: 'prompt' },
      });

      await expect(service.getChatScreening('expired')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw ForbiddenException if no chat system prompt', async () => {
      mockPrisma.candidateScreening.findUnique.mockResolvedValue({
        expiresAt: new Date(Date.now() + 86400000),
        blueprint: { chatSystemPrompt: null },
      });

      await expect(service.getChatScreening('token')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  // ─── reanalyzeCv ───────────────────────────────────────────────

  describe('reanalyzeCv', () => {
    it('should re-run CV analysis using company standards and update fitScore', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      const baseCandidate = {
        id: 'c-1',
        cvUrl: 'http://s3/cv.pdf',
        teamId: 'team-1',
        blueprintId: 'bp-1',
        blueprint: {
          industry: 'TECHNOLOGY',
          role: 'Engineer',
          pipelineConfig: null,
        },
      };
      mockPrisma.candidateScreening.findFirst.mockResolvedValue(baseCandidate);
      mockPrisma.candidateScreening.findUnique
        .mockResolvedValueOnce(baseCandidate)
        .mockResolvedValueOnce({ ...baseCandidate, cvFitScore: 85 })
        .mockResolvedValueOnce({ ...baseCandidate, cvFitScore: 85 });
      mockPrisma.companyStandards.findUnique.mockResolvedValue(null);
      mockUploadService.getFileAsBase64.mockResolvedValue({
        base64: 'abc',
        mediaType: 'application/pdf',
      });
      mockAiService.generateTextWithDocument.mockResolvedValue({
        text: '{"fitScore":85,"strengths":["Python"],"concerns":[],"summary":"Good"}',
        usage: {
          creditsUsed: 1,
          inputTokens: 100,
          outputTokens: 200,
          model: 'claude',
          creditMultiplier: 1,
        },
      });
      mockCreditsService.deductCredits.mockResolvedValue(undefined);
      mockPrisma.candidateScreening.update.mockResolvedValue({});

      const result = await service.reanalyzeCv('user-1', 'team-1', 'c-1');

      expect(mockPrisma.candidateScreening.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ cvFitScore: 85 }),
        }),
      );
      expect(result?.cvFitScore).toBe(85);
    });

    it('should throw BadRequestException if candidate has no CV URL', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.candidateScreening.findFirst.mockResolvedValue({
        id: 'c-1',
        cvUrl: null,
        blueprint: { industry: 'TECHNOLOGY', role: 'Engineer' },
      });

      await expect(
        service.reanalyzeCv('user-1', 'team-1', 'c-1'),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
