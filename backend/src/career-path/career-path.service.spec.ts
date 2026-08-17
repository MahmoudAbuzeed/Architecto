import { Test, TestingModule } from '@nestjs/testing';
import {
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { CareerPathService } from './career-path.service';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';

// Mock career-path-prompts
jest.mock('./career-path-prompts', () => ({
  buildPathGenerationPrompt: jest.fn().mockReturnValue('mocked prompt'),
  isValidLevelProgression: jest.fn().mockReturnValue(true),
  getCareerLevelLabel: jest.fn((level) => level),
  CAREER_PATH_PROMPT_VERSION: 'path-gen-test',
}));

import { isValidLevelProgression } from './career-path-prompts';

const mockPrisma = {
  careerPath: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  careerPathTopic: {
    deleteMany: jest.fn(),
    createMany: jest.fn(),
  },
  careerPathAssignment: {
    findUnique: jest.fn(),
    create: jest.fn(),
    upsert: jest.fn(),
    update: jest.fn(),
    deleteMany: jest.fn(),
  },
  teamMember: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
  },
  learnTopic: {
    findMany: jest.fn(),
  },
  generatedTopic: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  careerPathGenerationCache: {
    findUnique: jest.fn(),
    update: jest.fn(),
    upsert: jest.fn(),
  },
};

const mockAiService = {
  chatWithCustomPrompt: jest.fn(),
};

const mockCreditsService = {
  checkBalance: jest.fn(),
  deductCredits: jest.fn(),
};

describe('CareerPathService', () => {
  let service: CareerPathService;

  const userId = 'user-1';
  const pathId = 'path-1';
  const teamId = 'team-1';

  const mockCareerPath = {
    id: pathId,
    name: 'Test Path',
    slug: 'test-path',
    description: 'A test path',
    createdById: userId,
    teamId: null,
    isPersonal: true,
    topics: [],
    assignments: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CareerPathService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: AiService, useValue: mockAiService },
        { provide: CreditsService, useValue: mockCreditsService },
        {
          provide: PlanLimitService,
          useValue: {
            getUserPlan: jest.fn().mockResolvedValue({ price: 100 }),
            hasUsedFreeCareerPath: jest.fn().mockResolvedValue(false),
            claimFreeTaste: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get<CareerPathService>(CareerPathService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ─── createCareerPath ──────────────────────────────────────────────

  describe('createCareerPath', () => {
    it('should create a personal career path', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue(null);
      mockPrisma.careerPath.create.mockResolvedValue(mockCareerPath);
      mockPrisma.careerPathAssignment.create.mockResolvedValue({});

      const result = await service.createCareerPath(userId, {
        name: 'Test Path',
      });

      expect(result.name).toBe('Test Path');
      expect(mockPrisma.careerPathAssignment.create).toHaveBeenCalled();
    });

    it('should create a team career path and not auto-assign', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'OWNER' });
      mockPrisma.careerPath.findUnique.mockResolvedValue(null);
      mockPrisma.careerPath.create.mockResolvedValue({
        ...mockCareerPath,
        teamId,
        isPersonal: false,
      });

      await service.createCareerPath(userId, { name: 'Team Path', teamId });

      expect(mockPrisma.careerPathAssignment.create).not.toHaveBeenCalled();
    });

    it('should append timestamp to slug if slug already exists', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValueOnce({
        id: 'existing',
      }); // slug check
      mockPrisma.careerPath.create.mockResolvedValue(mockCareerPath);
      mockPrisma.careerPathAssignment.create.mockResolvedValue({});

      await service.createCareerPath(userId, { name: 'Test Path' });

      expect(mockPrisma.careerPath.create).toHaveBeenCalled();
    });

    it('should throw ForbiddenException if user is not team admin/owner', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });

      await expect(
        service.createCareerPath(userId, { name: 'Path', teamId }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should create with topics when provided', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue(null);
      mockPrisma.careerPath.create.mockResolvedValue({
        ...mockCareerPath,
        topics: [
          {
            id: 't1',
            topicSlug: 'slug-1',
            topicTitle: 'Title',
            topicCategory: 'SYSTEM_DESIGN',
            order: 0,
            isGenerated: false,
            careerPathId: pathId,
            createdAt: new Date(),
          },
        ],
      });
      mockPrisma.careerPathAssignment.create.mockResolvedValue({});

      const result = await service.createCareerPath(userId, {
        name: 'With Topics',
        topics: [
          {
            topicSlug: 'slug-1',
            topicTitle: 'Title',
            topicCategory: 'SYSTEM_DESIGN',
            order: 0,
          },
        ],
      });

      expect(result.topics).toHaveLength(1);
    });
  });

  // ─── getMyCareerPaths ──────────────────────────────────────────────

  describe('getMyCareerPaths', () => {
    it('should return career paths for user', async () => {
      mockPrisma.careerPath.findMany.mockResolvedValue([mockCareerPath]);

      const result = await service.getMyCareerPaths(userId);

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Test Path');
    });

    it('should return empty array when no paths exist', async () => {
      mockPrisma.careerPath.findMany.mockResolvedValue([]);

      const result = await service.getMyCareerPaths(userId);
      expect(result).toEqual([]);
    });
  });

  // ─── getTeamCareerPaths ────────────────────────────────────────────

  describe('getTeamCareerPaths', () => {
    it('should return team paths for a team member', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });
      mockPrisma.careerPath.findMany.mockResolvedValue([mockCareerPath]);

      const result = await service.getTeamCareerPaths(teamId, userId);
      expect(result).toHaveLength(1);
    });

    it('should throw ForbiddenException if not a team member', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue(null);

      await expect(service.getTeamCareerPaths(teamId, userId)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  // ─── getCareerPathById ─────────────────────────────────────────────

  describe('getCareerPathById', () => {
    it('should return a career path for the creator', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue(mockCareerPath);

      const result = await service.getCareerPathById(pathId, userId);
      expect(result.id).toBe(pathId);
    });

    it('should throw NotFoundException when path does not exist', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue(null);

      await expect(
        service.getCareerPathById('non-existent', userId),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException for non-creator, non-team, non-assigned user', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue({
        ...mockCareerPath,
        createdById: 'other-user',
      });
      mockPrisma.careerPathAssignment.findUnique.mockResolvedValue(null);

      await expect(service.getCareerPathById(pathId, userId)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should allow team members to view team paths', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue({
        ...mockCareerPath,
        createdById: 'other-user',
        teamId,
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });

      const result = await service.getCareerPathById(pathId, userId);
      expect(result.id).toBe(pathId);
    });
  });

  // ─── updateTopics ─────────────────────────────────────────────────

  describe('updateTopics', () => {
    it('should delete old topics and create new ones', async () => {
      mockPrisma.careerPath.findUnique
        .mockResolvedValueOnce(mockCareerPath) // initial find
        .mockResolvedValueOnce({ ...mockCareerPath, topics: [] }); // after update
      mockPrisma.careerPathTopic.deleteMany.mockResolvedValue({});
      mockPrisma.careerPathTopic.createMany.mockResolvedValue({});

      await service.updateTopics(pathId, userId, [
        {
          topicSlug: 'new',
          topicTitle: 'New',
          topicCategory: 'SYSTEM_DESIGN',
          order: 0,
        },
      ]);

      expect(mockPrisma.careerPathTopic.deleteMany).toHaveBeenCalledWith({
        where: { careerPathId: pathId },
      });
      expect(mockPrisma.careerPathTopic.createMany).toHaveBeenCalled();
    });

    it('should throw NotFoundException when path not found', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue(null);

      await expect(service.updateTopics('bad-id', userId, [])).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if user cannot edit', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue({
        ...mockCareerPath,
        createdById: 'other-user',
      });

      await expect(service.updateTopics(pathId, userId, [])).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  // ─── assignUsers ──────────────────────────────────────────────────

  describe('assignUsers', () => {
    it('should assign team members to a team path', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue({
        ...mockCareerPath,
        teamId,
        isPersonal: false,
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'ADMIN' });
      mockPrisma.teamMember.findMany.mockResolvedValue([
        { userId: 'user-2' },
        { userId: 'user-3' },
      ]);
      mockPrisma.careerPathAssignment.upsert.mockResolvedValue({});

      const result = await service.assignUsers(pathId, userId, [
        'user-2',
        'user-3',
      ]);

      expect(result.assigned).toBe(2);
    });

    it('should throw NotFoundException when path not found', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue(null);

      await expect(
        service.assignUsers('bad-id', userId, ['u1']),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException for personal paths', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue({
        ...mockCareerPath,
        teamId: null,
      });

      await expect(service.assignUsers(pathId, userId, ['u1'])).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should only assign valid team members', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue({
        ...mockCareerPath,
        teamId,
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'OWNER' });
      mockPrisma.teamMember.findMany.mockResolvedValue([{ userId: 'user-2' }]);
      mockPrisma.careerPathAssignment.upsert.mockResolvedValue({});

      const result = await service.assignUsers(pathId, userId, [
        'user-2',
        'nonmember',
      ]);

      expect(result.assigned).toBe(1);
    });
  });

  // ─── unassignUser ─────────────────────────────────────────────────

  describe('unassignUser', () => {
    it('should unassign a user from a team path', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue({
        ...mockCareerPath,
        teamId,
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'ADMIN' });
      mockPrisma.careerPathAssignment.deleteMany.mockResolvedValue({});

      await service.unassignUser(pathId, userId, 'user-2');

      expect(mockPrisma.careerPathAssignment.deleteMany).toHaveBeenCalledWith({
        where: { careerPathId: pathId, userId: 'user-2' },
      });
    });

    it('should throw NotFoundException when path not found', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue(null);

      await expect(
        service.unassignUser('bad-id', userId, 'u1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException for personal path if not creator', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue({
        ...mockCareerPath,
        createdById: 'other-user',
        teamId: null,
      });

      await expect(service.unassignUser(pathId, userId, 'u1')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  // ─── updateProgress ───────────────────────────────────────────────

  describe('updateProgress', () => {
    it('should add a completed topic to progress', async () => {
      mockPrisma.careerPathAssignment.findUnique.mockResolvedValue({
        id: 'assign-1',
        careerPathId: pathId,
        userId,
        progress: { completedTopics: ['topic-1'] },
        assignedAt: new Date(),
        updatedAt: new Date(),
      });
      mockPrisma.careerPathAssignment.update.mockResolvedValue({
        id: 'assign-1',
        careerPathId: pathId,
        userId,
        progress: {
          completedTopics: ['topic-1', 'topic-2'],
          currentTopicSlug: 'topic-2',
        },
        assignedAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await service.updateProgress(pathId, userId, 'topic-2');

      expect(result.progress?.completedTopics).toContain('topic-2');
    });

    it('should throw NotFoundException if not assigned', async () => {
      mockPrisma.careerPathAssignment.findUnique.mockResolvedValue(null);

      await expect(
        service.updateProgress(pathId, userId, 'topic-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should not duplicate already-completed topics', async () => {
      mockPrisma.careerPathAssignment.findUnique.mockResolvedValue({
        id: 'a1',
        careerPathId: pathId,
        userId,
        progress: { completedTopics: ['topic-1'] },
        assignedAt: new Date(),
        updatedAt: new Date(),
      });
      mockPrisma.careerPathAssignment.update.mockResolvedValue({
        id: 'a1',
        careerPathId: pathId,
        userId,
        progress: { completedTopics: ['topic-1'], currentTopicSlug: 'topic-1' },
        assignedAt: new Date(),
        updatedAt: new Date(),
      });

      await service.updateProgress(pathId, userId, 'topic-1');

      const updateCall =
        mockPrisma.careerPathAssignment.update.mock.calls[0][0];
      const progress = updateCall.data.progress as {
        completedTopics: string[];
      };
      // Set ensures uniqueness
      expect(
        progress.completedTopics.filter((t: string) => t === 'topic-1'),
      ).toHaveLength(1);
    });
  });

  // ─── getCareerPathProgress ────────────────────────────────────────

  describe('getCareerPathProgress', () => {
    it('should return progress for an assigned user', async () => {
      mockPrisma.careerPathAssignment.findUnique.mockResolvedValue({
        id: 'a1',
        careerPathId: pathId,
        userId,
        progress: { completedTopics: ['t1'] },
        assignedAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await service.getCareerPathProgress(pathId, userId);
      expect(result).not.toBeNull();
      expect(result?.progress?.completedTopics).toEqual(['t1']);
    });

    it('should return null when not assigned', async () => {
      mockPrisma.careerPathAssignment.findUnique.mockResolvedValue(null);

      const result = await service.getCareerPathProgress(pathId, userId);
      expect(result).toBeNull();
    });
  });

  // ─── deleteCareerPath ─────────────────────────────────────────────

  describe('deleteCareerPath', () => {
    it('should delete a path owned by the user', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue(mockCareerPath);
      mockPrisma.careerPath.delete.mockResolvedValue({});

      await service.deleteCareerPath(pathId, userId);

      expect(mockPrisma.careerPath.delete).toHaveBeenCalledWith({
        where: { id: pathId },
      });
    });

    it('should throw NotFoundException when path does not exist', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue(null);

      await expect(service.deleteCareerPath('bad-id', userId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException for personal path if not creator', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue({
        ...mockCareerPath,
        createdById: 'other-user',
        teamId: null,
      });

      await expect(service.deleteCareerPath(pathId, userId)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should allow team admin to delete team path', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue({
        ...mockCareerPath,
        createdById: 'other-user',
        teamId,
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'ADMIN' });
      mockPrisma.careerPath.delete.mockResolvedValue({});

      await service.deleteCareerPath(pathId, userId);

      expect(mockPrisma.careerPath.delete).toHaveBeenCalled();
    });
  });

  // ─── updateCareerPath ─────────────────────────────────────────────

  describe('updateCareerPath', () => {
    it('should update name and description', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue(mockCareerPath);
      mockPrisma.careerPath.update.mockResolvedValue({
        ...mockCareerPath,
        name: 'Updated',
        description: 'New desc',
      });

      const result = await service.updateCareerPath(pathId, userId, {
        name: 'Updated',
        description: 'New desc',
      });

      expect(result.name).toBe('Updated');
    });

    it('should throw NotFoundException when path not found', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue(null);

      await expect(
        service.updateCareerPath('bad-id', userId, { name: 'X' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if user cannot edit', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue({
        ...mockCareerPath,
        createdById: 'other-user',
        teamId: null,
      });

      await expect(
        service.updateCareerPath(pathId, userId, { name: 'X' }),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  // ─── generatePath ─────────────────────────────────────────────────

  describe('generatePath', () => {
    it('should generate a path with AI', async () => {
      (isValidLevelProgression as jest.Mock).mockReturnValue(true);
      mockPrisma.learnTopic.findMany.mockResolvedValue([]);
      mockCreditsService.checkBalance.mockResolvedValue(undefined);
      mockAiService.chatWithCustomPrompt.mockResolvedValue({
        text: '```json\n{"pathName":"Test","description":"Desc","estimatedWeeks":8,"phases":[{"name":"Phase 1","topics":[]}]}\n```',
        usage: {
          creditsUsed: 100,
          inputTokens: 50,
          outputTokens: 50,
          model: 'sonnet',
          creditMultiplier: 1,
        },
      });
      mockCreditsService.deductCredits.mockResolvedValue(undefined);

      const result = await service.generatePath(
        userId,
        'SYSTEM_DESIGN' as any,
        'JUNIOR' as any,
        'SENIOR' as any,
        'Become a senior',
      );

      expect(result.pathName).toBe('Test');
      expect(result.phases).toHaveLength(1);
      expect(mockCreditsService.deductCredits).toHaveBeenCalled();
    });

    it('should throw BadRequestException for invalid level progression', async () => {
      (isValidLevelProgression as jest.Mock).mockReturnValue(false);

      await expect(
        service.generatePath(
          userId,
          'SYSTEM_DESIGN' as any,
          'SENIOR' as any,
          'JUNIOR' as any,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when AI response has no JSON', async () => {
      (isValidLevelProgression as jest.Mock).mockReturnValue(true);
      mockPrisma.learnTopic.findMany.mockResolvedValue([]);
      mockCreditsService.checkBalance.mockResolvedValue(undefined);
      mockAiService.chatWithCustomPrompt.mockResolvedValue({
        text: 'No JSON here',
        usage: {
          creditsUsed: 10,
          inputTokens: 5,
          outputTokens: 5,
          model: 'sonnet',
          creditMultiplier: 1,
        },
      });
      mockCreditsService.deductCredits.mockResolvedValue(undefined);

      await expect(
        service.generatePath(
          userId,
          'SYSTEM_DESIGN' as any,
          'JUNIOR' as any,
          'SENIOR' as any,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when JSON has no phases array', async () => {
      (isValidLevelProgression as jest.Mock).mockReturnValue(true);
      mockPrisma.learnTopic.findMany.mockResolvedValue([]);
      mockCreditsService.checkBalance.mockResolvedValue(undefined);
      mockAiService.chatWithCustomPrompt.mockResolvedValue({
        text: '```json\n{"pathName":"Bad","description":"no phases"}\n```',
        usage: {
          creditsUsed: 10,
          inputTokens: 5,
          outputTokens: 5,
          model: 'sonnet',
          creditMultiplier: 1,
        },
      });
      mockCreditsService.deductCredits.mockResolvedValue(undefined);

      await expect(
        service.generatePath(
          userId,
          'SYSTEM_DESIGN' as any,
          'JUNIOR' as any,
          'SENIOR' as any,
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ─── generation cache ─────────────────────────────────────────────

  describe('generatePath cache', () => {
    const validText =
      '```json\n{"pathName":"Cached Path","description":"Desc","estimatedWeeks":8,"phases":[{"name":"Phase 1","topics":[]}]}\n```';
    const cachedRow = {
      id: 'cache-1',
      responseText: validText,
      inputTokens: 40,
      outputTokens: 60,
      totalTokens: 100,
      creditsUsed: 100,
      creditMultiplier: 1,
      modelUsed: 'sonnet',
      hitCount: 3,
    };

    beforeEach(() => {
      (isValidLevelProgression as jest.Mock).mockReturnValue(true);
      mockPrisma.learnTopic.findMany.mockResolvedValue([]);
      mockCreditsService.checkBalance.mockResolvedValue(undefined);
      mockCreditsService.deductCredits.mockResolvedValue(undefined);
      mockPrisma.careerPathGenerationCache.findUnique.mockResolvedValue(null);
      mockPrisma.careerPathGenerationCache.update.mockResolvedValue({});
      mockPrisma.careerPathGenerationCache.upsert.mockResolvedValue({});
    });

    it('serves a goal-less request from cache without calling the AI, charging replayed usage', async () => {
      mockPrisma.careerPathGenerationCache.findUnique.mockResolvedValue(
        cachedRow,
      );

      const result = await service.generatePath(
        userId,
        'SYSTEM_DESIGN' as any,
        'JUNIOR' as any,
        'SENIOR' as any,
      );

      expect(result.pathName).toBe('Cached Path');
      expect(mockAiService.chatWithCustomPrompt).not.toHaveBeenCalled();
      expect(mockCreditsService.deductCredits).toHaveBeenCalledWith(
        userId,
        100,
        expect.objectContaining({
          feature: 'career_path_generation',
          inputTokens: 40,
          outputTokens: 60,
          model: 'sonnet',
        }),
      );
      // Hit bookkeeping
      expect(mockPrisma.careerPathGenerationCache.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'cache-1' },
          data: expect.objectContaining({ hitCount: { increment: 1 } }),
        }),
      );
    });

    it('stores a goal-less generation in the cache on a miss', async () => {
      mockAiService.chatWithCustomPrompt.mockResolvedValue({
        text: validText,
        usage: {
          creditsUsed: 100,
          inputTokens: 40,
          outputTokens: 60,
          totalTokens: 100,
          model: 'sonnet',
          creditMultiplier: 1,
        },
      });

      const result = await service.generatePath(
        userId,
        'SYSTEM_DESIGN' as any,
        'JUNIOR' as any,
        'SENIOR' as any,
      );

      expect(result.pathName).toBe('Cached Path');
      expect(mockAiService.chatWithCustomPrompt).toHaveBeenCalled();
      expect(mockPrisma.careerPathGenerationCache.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          create: expect.objectContaining({
            track: 'SYSTEM_DESIGN',
            currentLevel: 'JUNIOR',
            targetLevel: 'SENIOR',
            responseText: validText,
            creditsUsed: 100,
            modelUsed: 'sonnet',
          }),
        }),
      );
    });

    it('bypasses the cache entirely when a goal is provided', async () => {
      mockAiService.chatWithCustomPrompt.mockResolvedValue({
        text: validText,
        usage: {
          creditsUsed: 100,
          inputTokens: 40,
          outputTokens: 60,
          totalTokens: 100,
          model: 'sonnet',
          creditMultiplier: 1,
        },
      });

      await service.generatePath(
        userId,
        'SYSTEM_DESIGN' as any,
        'JUNIOR' as any,
        'SENIOR' as any,
        'Become a senior',
      );

      expect(
        mockPrisma.careerPathGenerationCache.findUnique,
      ).not.toHaveBeenCalled();
      expect(
        mockPrisma.careerPathGenerationCache.upsert,
      ).not.toHaveBeenCalled();
    });

    it('does not cache malformed AI output', async () => {
      mockAiService.chatWithCustomPrompt.mockResolvedValue({
        text: 'No JSON here',
        usage: {
          creditsUsed: 10,
          inputTokens: 5,
          outputTokens: 5,
          totalTokens: 10,
          model: 'sonnet',
          creditMultiplier: 1,
        },
      });

      await expect(
        service.generatePath(
          userId,
          'SYSTEM_DESIGN' as any,
          'JUNIOR' as any,
          'SENIOR' as any,
        ),
      ).rejects.toThrow(BadRequestException);

      expect(
        mockPrisma.careerPathGenerationCache.upsert,
      ).not.toHaveBeenCalled();
    });

    it('does not let a failed cache write break the generation', async () => {
      mockAiService.chatWithCustomPrompt.mockResolvedValue({
        text: validText,
        usage: {
          creditsUsed: 100,
          inputTokens: 40,
          outputTokens: 60,
          totalTokens: 100,
          model: 'sonnet',
          creditMultiplier: 1,
        },
      });
      mockPrisma.careerPathGenerationCache.upsert.mockRejectedValue(
        new Error('db down'),
      );

      const result = await service.generatePath(
        userId,
        'SYSTEM_DESIGN' as any,
        'JUNIOR' as any,
        'SENIOR' as any,
      );

      expect(result.pathName).toBe('Cached Path');
    });

    it('streamGeneratePath serves a cache hit as an immediate done event', async () => {
      mockPrisma.careerPathGenerationCache.findUnique.mockResolvedValue(
        cachedRow,
      );

      const events: any[] = [];
      for await (const event of service.streamGeneratePath(
        userId,
        'SYSTEM_DESIGN' as any,
        'JUNIOR' as any,
        'SENIOR' as any,
      )) {
        events.push(event);
      }

      expect(events).toHaveLength(1);
      expect(events[0].type).toBe('done');
      expect(events[0].path.pathName).toBe('Cached Path');
      expect(mockCreditsService.deductCredits).toHaveBeenCalledWith(
        userId,
        100,
        expect.objectContaining({ feature: 'career_path_generation' }),
      );
    });
  });

  // ─── saveGeneratedPath ────────────────────────────────────────────

  describe('saveGeneratedPath', () => {
    const pathData = {
      pathName: 'My Path',
      description: 'Desc',
      estimatedWeeks: 12,
      track: 'SYSTEM_DESIGN' as any,
      currentLevel: 'JUNIOR' as any,
      targetLevel: 'SENIOR' as any,
      goal: 'Grow',
      phases: [
        {
          name: 'Phase 1',
          topics: [
            { slug: 'existing-topic', title: 'Existing', isExisting: true },
            {
              slug: 'new-topic',
              title: 'New Topic',
              isExisting: false,
              description: 'desc',
              estimatedMinutes: 30,
            },
          ],
        },
      ],
    };

    it('should save a personal path with auto-assignment', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue(null); // slug check
      mockPrisma.generatedTopic.findUnique.mockResolvedValue(null);
      mockPrisma.generatedTopic.create.mockResolvedValue({});
      mockPrisma.careerPath.create.mockResolvedValue({
        id: 'new-path',
        name: 'My Path',
        slug: 'my-path',
        description: 'Desc',
        topics: [],
      });

      const result = await service.saveGeneratedPath(userId, pathData);

      expect(result.name).toBe('My Path');
      expect(mockPrisma.generatedTopic.create).toHaveBeenCalled();
    });

    it('should save a team path with user assignments', async () => {
      const teamPathData = {
        ...pathData,
        teamId,
        assignUserIds: ['user-2'],
        phases: [
          {
            name: 'P1',
            topics: [{ slug: 'topic-1', title: 'T1', isExisting: true }],
          },
        ],
      };

      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'OWNER' });
      mockPrisma.careerPath.findUnique.mockResolvedValue(null);
      mockPrisma.teamMember.findMany.mockResolvedValue([{ userId: 'user-2' }]);
      mockPrisma.careerPath.create.mockResolvedValue({
        id: 'team-path',
        name: 'My Path',
        slug: 'my-path',
        description: 'Desc',
        topics: [],
      });

      const result = await service.saveGeneratedPath(userId, teamPathData);
      expect(result.id).toBe('team-path');
    });

    it('should throw ForbiddenException if user is not team admin', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });

      await expect(
        service.saveGeneratedPath(userId, { ...pathData, teamId }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should append timestamp to slug if it already exists', async () => {
      mockPrisma.careerPath.findUnique.mockResolvedValue({ id: 'exists' }); // slug collision
      mockPrisma.generatedTopic.findUnique.mockResolvedValue(null);
      mockPrisma.generatedTopic.create.mockResolvedValue({});
      mockPrisma.careerPath.create.mockResolvedValue({
        id: 'new',
        name: 'My Path',
        slug: 'my-path-abc',
        description: 'Desc',
        topics: [],
      });

      const result = await service.saveGeneratedPath(userId, pathData);
      expect(result).toBeDefined();
    });
  });
});
