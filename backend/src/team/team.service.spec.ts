import { Test, TestingModule } from '@nestjs/testing';
import { TeamService } from './team.service';
import { PrismaService } from '../prisma/prisma.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { MailService } from '../mail/mail.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { UploadService } from '../upload/upload.service';
import { ConfigService } from '@nestjs/config';
import {
  NotFoundException,
  ForbiddenException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { TeamRole, DecisionStatus, ReviewStatus } from '@prisma/client';

describe('TeamService', () => {
  let service: TeamService;
  let prisma: any;
  let planLimitService: any;
  let mailService: any;
  let aiService: any;
  let creditsService: any;
  let uploadService: any;
  let configService: any;

  const mockPrisma = {
    team: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
    },
    teamMember: {
      findUnique: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
    teamSession: {
      findUnique: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
    designSession: {
      findUnique: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn(),
    },
    designComment: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
    architectureDecision: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    teamActivityLog: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
    enterpriseAccount: {
      findUnique: jest.fn(),
    },
    subscription: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    learnerProfile: {
      aggregate: jest.fn(),
      findMany: jest.fn(),
    },
    learnTopic: {
      groupBy: jest.fn(),
    },
    teamSession: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
    learnLeaderboard: {
      findMany: jest.fn(),
    },
    teamImport: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
    },
  };

  const mockPlanLimitService = {
    checkFeatureAccess: jest.fn(),
    checkTeamSeatLimit: jest.fn(),
  };

  const mockMailService = {
    sendTeamInviteEmail: jest.fn().mockResolvedValue(undefined),
    sendTeamMemberJoinedEmail: jest.fn().mockResolvedValue(undefined),
    sendMemberRemovedEmail: jest.fn().mockResolvedValue(undefined),
    sendDesignSharedEmail: jest.fn().mockResolvedValue(undefined),
    sendCommentNotificationEmail: jest.fn().mockResolvedValue(undefined),
    sendReviewStatusEmail: jest.fn().mockResolvedValue(undefined),
  };

  const mockAiService = {
    generateText: jest.fn(),
    chatWithCustomPrompt: jest.fn(),
  };

  const mockCreditsService = {
    checkBalance: jest.fn(),
    deductCredits: jest.fn(),
    transferCredits: jest.fn(),
  };

  const mockUploadService = {
    deleteFile: jest.fn(),
    getFile: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue('http://localhost:5173'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TeamService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: PlanLimitService, useValue: mockPlanLimitService },
        { provide: MailService, useValue: mockMailService },
        { provide: AiService, useValue: mockAiService },
        { provide: CreditsService, useValue: mockCreditsService },
        { provide: UploadService, useValue: mockUploadService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<TeamService>(TeamService);
    prisma = module.get(PrismaService);
    planLimitService = module.get(PlanLimitService);
    mailService = module.get(MailService);
    aiService = module.get(AiService);
    creditsService = module.get(CreditsService);
    uploadService = module.get(UploadService);
    configService = module.get(ConfigService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ─── createTeam ───────────────────────────────────────────────

  describe('createTeam', () => {
    const userId = 'user-1';
    const teamName = 'My Team';

    it('should create a team with the owner as a member', async () => {
      mockPlanLimitService.checkFeatureAccess.mockResolvedValue(undefined);
      mockPrisma.team.findUnique.mockResolvedValue(null);
      const createdTeam = {
        id: 'team-1',
        name: teamName,
        slug: 'my-team',
        inviteCode: 'abc123',
        members: [
          {
            userId,
            user: { id: userId, name: 'User', email: 'user@test.com' },
          },
        ],
      };
      mockPrisma.team.create.mockResolvedValue(createdTeam);

      const result = await service.createTeam(userId, teamName);

      expect(result).toEqual(createdTeam);
      expect(mockPlanLimitService.checkFeatureAccess).toHaveBeenCalledWith(
        userId,
        'sharedWorkspace',
      );
      expect(mockPrisma.team.create).toHaveBeenCalled();
    });

    it('should append timestamp to slug if slug already exists', async () => {
      mockPlanLimitService.checkFeatureAccess.mockResolvedValue(undefined);
      mockPrisma.team.findUnique.mockResolvedValue({ id: 'existing' });
      mockPrisma.team.create.mockResolvedValue({
        id: 'team-2',
        name: teamName,
        slug: expect.stringContaining('my-team-'),
        members: [],
      });

      await service.createTeam(userId, teamName);

      expect(mockPrisma.team.create).toHaveBeenCalled();
      const createCall = mockPrisma.team.create.mock.calls[0][0];
      expect(createCall.data.slug).not.toBe('my-team');
    });

    it('should propagate if plan limit check fails', async () => {
      mockPlanLimitService.checkFeatureAccess.mockRejectedValue(
        new ForbiddenException('Feature not available'),
      );

      await expect(service.createTeam(userId, teamName)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  // ─── getMyTeams ───────────────────────────────────────────────

  describe('getMyTeams', () => {
    it('should return teams the user is a member of', async () => {
      const teams = [{ id: 'team-1', name: 'Team A' }];
      mockPrisma.team.findMany.mockResolvedValue(teams);

      const result = await service.getMyTeams('user-1');

      expect(result).toEqual(teams);
    });
  });

  // ─── getTeam ──────────────────────────────────────────────────

  describe('getTeam', () => {
    it('should return team details if user is a member', async () => {
      const team = { id: 'team-1', name: 'Team A', members: [] };
      mockPrisma.team.findUnique.mockResolvedValue(team);
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        userId: 'user-1',
        role: TeamRole.MEMBER,
      });

      const result = await service.getTeam('team-1', 'user-1');

      expect(result).toEqual(team);
    });

    it('should throw NotFoundException if team does not exist', async () => {
      mockPrisma.team.findUnique.mockResolvedValue(null);

      await expect(service.getTeam('nonexistent', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if user is not a member', async () => {
      mockPrisma.team.findUnique.mockResolvedValue({ id: 'team-1' });
      mockPrisma.teamMember.findUnique.mockResolvedValue(null);

      await expect(service.getTeam('team-1', 'non-member')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  // ─── deleteTeam ───────────────────────────────────────────────

  describe('deleteTeam', () => {
    it('should delete team if requester is the owner', async () => {
      mockPrisma.team.findUnique.mockResolvedValue({
        id: 'team-1',
        ownerId: 'user-1',
      });
      mockPrisma.team.delete.mockResolvedValue(undefined);

      const result = await service.deleteTeam('team-1', 'user-1');

      expect(result).toEqual({ message: 'Team deleted' });
    });

    it('should throw NotFoundException if team not found', async () => {
      mockPrisma.team.findUnique.mockResolvedValue(null);

      await expect(service.deleteTeam('team-1', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if requester is not the owner', async () => {
      mockPrisma.team.findUnique.mockResolvedValue({
        id: 'team-1',
        ownerId: 'other-user',
      });

      await expect(service.deleteTeam('team-1', 'user-1')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  // ─── joinByInvite ─────────────────────────────────────────────

  describe('joinByInvite', () => {
    it('should allow a user to join via invite code', async () => {
      mockPrisma.team.findUnique.mockResolvedValue({
        id: 'team-1',
        name: 'Team A',
        ownerId: 'owner-1',
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue(null);
      mockPlanLimitService.checkTeamSeatLimit.mockResolvedValue(undefined);
      mockPrisma.teamMember.create.mockResolvedValue({});
      mockPrisma.teamActivityLog.create.mockResolvedValue({});
      mockPrisma.enterpriseAccount.findUnique.mockResolvedValue(null);
      mockPrisma.user.findUnique.mockResolvedValue({
        name: 'New User',
        email: 'new@test.com',
      });

      const result = await service.joinByInvite('invite-code', 'user-2');

      expect(result).toEqual({ teamId: 'team-1', teamName: 'Team A' });
    });

    it('should throw NotFoundException for invalid invite code', async () => {
      mockPrisma.team.findUnique.mockResolvedValue(null);

      await expect(service.joinByInvite('bad-code', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ConflictException if already a member', async () => {
      mockPrisma.team.findUnique.mockResolvedValue({
        id: 'team-1',
        name: 'Team',
        ownerId: 'owner',
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue({ userId: 'user-1' });

      await expect(service.joinByInvite('code', 'user-1')).rejects.toThrow(
        ConflictException,
      );
    });
  });

  // ─── removeMember ─────────────────────────────────────────────

  describe('removeMember', () => {
    it('should remove a member if requester has permission', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.OWNER,
      });
      mockPrisma.team.findUnique.mockResolvedValue({ ownerId: 'owner-1' });
      mockPrisma.teamMember.delete.mockResolvedValue({});
      mockPrisma.user.findUnique.mockResolvedValue({
        email: 'removed@test.com',
        name: 'Removed',
      });

      const result = await service.removeMember(
        'team-1',
        'target-user',
        'owner-1',
      );

      expect(result).toEqual({ message: 'Member removed' });
    });

    it('should throw ForbiddenException when trying to remove the owner', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.OWNER,
      });
      mockPrisma.team.findUnique.mockResolvedValue({ ownerId: 'owner-1' });

      await expect(
        service.removeMember('team-1', 'owner-1', 'owner-1'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  // ─── shareSession ─────────────────────────────────────────────

  describe('shareSession', () => {
    it('should share a session with the team', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.MEMBER,
      });
      mockPlanLimitService.checkFeatureAccess.mockResolvedValue(undefined);
      mockPrisma.designSession.findUnique.mockResolvedValue({
        id: 'session-1',
        userId: 'user-1',
        title: 'Design',
      });
      mockPrisma.teamSession.findUnique.mockResolvedValue(null);
      mockPrisma.teamSession.create.mockResolvedValue({});
      mockPrisma.teamActivityLog.create.mockResolvedValue({});
      mockPrisma.user.findUnique.mockResolvedValue({ name: 'User' });
      mockPrisma.teamMember.findMany.mockResolvedValue([]);
      mockPrisma.team.findUnique.mockResolvedValue({ name: 'Team' });

      const result = await service.shareSession(
        'team-1',
        'session-1',
        'user-1',
      );

      expect(result).toEqual({ message: 'Session shared with team' });
    });

    it('should throw ForbiddenException if user does not own the session', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.MEMBER,
      });
      mockPlanLimitService.checkFeatureAccess.mockResolvedValue(undefined);
      mockPrisma.designSession.findUnique.mockResolvedValue({
        id: 'session-1',
        userId: 'other-user',
      });

      await expect(
        service.shareSession('team-1', 'session-1', 'user-1'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw ConflictException if session already shared', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.MEMBER,
      });
      mockPlanLimitService.checkFeatureAccess.mockResolvedValue(undefined);
      mockPrisma.designSession.findUnique.mockResolvedValue({
        id: 'session-1',
        userId: 'user-1',
      });
      mockPrisma.teamSession.findUnique.mockResolvedValue({ id: 'existing' });

      await expect(
        service.shareSession('team-1', 'session-1', 'user-1'),
      ).rejects.toThrow(ConflictException);
    });
  });

  // ─── addComment ───────────────────────────────────────────────

  describe('addComment', () => {
    it('should add a comment if user can access the session', async () => {
      mockPrisma.designSession.findUnique
        .mockResolvedValueOnce({ userId: 'user-1' })
        .mockResolvedValueOnce({ userId: 'user-1', title: 'Design' });
      const comment = {
        id: 'comment-1',
        content: 'Nice!',
        user: { id: 'user-1', name: 'User' },
      };
      mockPrisma.designComment.create.mockResolvedValue(comment);

      const result = await service.addComment('session-1', 'user-1', 'Nice!');

      expect(result).toEqual(comment);
    });

    it('should throw ForbiddenException if user cannot access session', async () => {
      mockPrisma.designSession.findUnique.mockResolvedValue({
        userId: 'other-user',
      });
      mockPrisma.teamSession.findFirst.mockResolvedValue(null);

      await expect(
        service.addComment('session-1', 'user-1', 'Test'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  // ─── deleteComment ────────────────────────────────────────────

  describe('deleteComment', () => {
    it('should delete a comment if user owns it', async () => {
      mockPrisma.designComment.findUnique.mockResolvedValue({
        id: 'c-1',
        userId: 'user-1',
      });
      mockPrisma.designComment.delete.mockResolvedValue({});

      const result = await service.deleteComment('c-1', 'user-1');

      expect(result).toEqual({ message: 'Comment deleted' });
    });

    it('should throw ForbiddenException if user does not own comment', async () => {
      mockPrisma.designComment.findUnique.mockResolvedValue({
        id: 'c-1',
        userId: 'other',
      });

      await expect(service.deleteComment('c-1', 'user-1')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  // ─── createDecision ───────────────────────────────────────────

  describe('createDecision', () => {
    it('should create an architecture decision', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.MEMBER,
      });
      mockPlanLimitService.checkFeatureAccess.mockResolvedValue(undefined);
      const decision = { id: 'dec-1', title: 'Use PostgreSQL' };
      mockPrisma.architectureDecision.create.mockResolvedValue(decision);

      const result = await service.createDecision('team-1', 'user-1', {
        title: 'Use PostgreSQL',
        context: 'We need a relational DB',
        decision: 'PostgreSQL',
        alternatives: ['MySQL'],
        consequences: ['Need PG expertise'],
      });

      expect(result).toEqual(decision);
    });
  });

  // ─── updateDecisionStatus ─────────────────────────────────────

  describe('updateDecisionStatus', () => {
    it('should update status if user has permission', async () => {
      mockPrisma.architectureDecision.findUnique.mockResolvedValue({
        id: 'dec-1',
        teamId: 'team-1',
        team: {},
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.OWNER,
      });
      mockPrisma.architectureDecision.update.mockResolvedValue({
        id: 'dec-1',
        status: DecisionStatus.ACCEPTED,
      });

      const result = await service.updateDecisionStatus(
        'dec-1',
        'user-1',
        DecisionStatus.ACCEPTED,
      );

      expect(result.status).toBe(DecisionStatus.ACCEPTED);
    });

    it('should throw NotFoundException if decision not found', async () => {
      mockPrisma.architectureDecision.findUnique.mockResolvedValue(null);

      await expect(
        service.updateDecisionStatus(
          'bad-id',
          'user-1',
          DecisionStatus.ACCEPTED,
        ),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─── updateDecision ───────────────────────────────────────────

  describe('updateDecision', () => {
    it('should update a decision if user is the author', async () => {
      mockPrisma.architectureDecision.findUnique.mockResolvedValue({
        id: 'dec-1',
        authorId: 'user-1',
      });
      mockPrisma.architectureDecision.update.mockResolvedValue({
        id: 'dec-1',
        title: 'Updated',
      });

      const result = await service.updateDecision('dec-1', 'user-1', {
        title: 'Updated',
      });

      expect(result.title).toBe('Updated');
    });

    it('should throw ForbiddenException if user is not the author', async () => {
      mockPrisma.architectureDecision.findUnique.mockResolvedValue({
        id: 'dec-1',
        authorId: 'other',
      });

      await expect(
        service.updateDecision('dec-1', 'user-1', { title: 'X' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException if decision not found', async () => {
      mockPrisma.architectureDecision.findUnique.mockResolvedValue(null);

      await expect(service.updateDecision('bad', 'user-1', {})).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ─── updateMemberRole ─────────────────────────────────────────

  describe('updateMemberRole', () => {
    it('should update a member role if requester is owner', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.OWNER,
      });
      mockPrisma.team.findUnique.mockResolvedValue({ ownerId: 'owner-1' });
      mockPrisma.teamMember.update.mockResolvedValue({ role: TeamRole.ADMIN });

      const result = await service.updateMemberRole(
        'team-1',
        'target-user',
        'owner-1',
        TeamRole.ADMIN,
      );

      expect(result.role).toBe(TeamRole.ADMIN);
    });

    it('should throw ForbiddenException when trying to change owner role', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.OWNER,
      });
      mockPrisma.team.findUnique.mockResolvedValue({ ownerId: 'owner-1' });

      await expect(
        service.updateMemberRole(
          'team-1',
          'owner-1',
          'owner-1',
          TeamRole.ADMIN,
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw ForbiddenException when assigning OWNER role', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.OWNER,
      });
      mockPrisma.team.findUnique.mockResolvedValue({ ownerId: 'owner-1' });

      await expect(
        service.updateMemberRole('team-1', 'target', 'owner-1', TeamRole.OWNER),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  // ─── leaveTeam ────────────────────────────────────────────────

  describe('leaveTeam', () => {
    it('should let a non-owner leave the team', async () => {
      mockPrisma.team.findUnique.mockResolvedValue({
        id: 'team-1',
        ownerId: 'owner-1',
      });
      mockPrisma.teamMember.delete.mockResolvedValue({});

      const result = await service.leaveTeam('team-1', 'member-1');

      expect(result).toEqual({ message: 'Left team successfully' });
    });

    it('should throw ForbiddenException if owner tries to leave', async () => {
      mockPrisma.team.findUnique.mockResolvedValue({
        id: 'team-1',
        ownerId: 'owner-1',
      });

      await expect(service.leaveTeam('team-1', 'owner-1')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw NotFoundException if team not found', async () => {
      mockPrisma.team.findUnique.mockResolvedValue(null);

      await expect(service.leaveTeam('bad', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ─── setParentTeam ────────────────────────────────────────────

  describe('setParentTeam', () => {
    it('should set the parent team', async () => {
      mockPrisma.team.findUnique
        .mockResolvedValueOnce({ id: 'child', ownerId: 'user-1' })
        .mockResolvedValueOnce({ parentId: null });
      mockPrisma.team.update.mockResolvedValue({
        id: 'child',
        parentId: 'parent',
      });

      const result = await service.setParentTeam('child', 'parent', 'user-1');

      expect(result.parentId).toBe('parent');
    });

    it('should throw ForbiddenException if not the owner', async () => {
      mockPrisma.team.findUnique.mockResolvedValue({
        id: 'child',
        ownerId: 'other',
      });

      await expect(
        service.setParentTeam('child', 'parent', 'user-1'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw BadRequestException for circular hierarchy', async () => {
      mockPrisma.team.findUnique
        .mockResolvedValueOnce({ id: 'child', ownerId: 'user-1' })
        .mockResolvedValueOnce({ parentId: 'child' });

      await expect(
        service.setParentTeam('child', 'parent', 'user-1'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ─── syncEnterpriseCredits ────────────────────────────────────

  describe('syncEnterpriseCredits', () => {
    it('should throw BadRequestException if no active enterprise', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.OWNER,
      });
      mockPrisma.enterpriseAccount.findUnique.mockResolvedValue(null);

      await expect(
        service.syncEnterpriseCredits('team-1', 'user-1'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if creditsPerSeat is 0', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.OWNER,
      });
      mockPrisma.enterpriseAccount.findUnique.mockResolvedValue({
        status: 'active',
        creditsPerSeat: 0,
      });

      await expect(
        service.syncEnterpriseCredits('team-1', 'user-1'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ─── importDiagram ────────────────────────────────────────────

  describe('importDiagram', () => {
    it('should create a team import', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.MEMBER,
      });
      const imported = { id: 'imp-1', title: 'Diagram' };
      mockPrisma.teamImport.create.mockResolvedValue(imported);
      mockPrisma.teamActivityLog.create.mockResolvedValue({});

      const result = await service.importDiagram('team-1', 'user-1', {
        title: 'Diagram',
        imageUrl: 'http://example.com/img.png',
      });

      expect(result).toEqual(imported);
    });
  });

  // ─── deleteImport ─────────────────────────────────────────────

  describe('deleteImport', () => {
    it('should delete an import and its S3 file', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.OWNER,
      });
      mockPrisma.teamImport.findFirst.mockResolvedValue({
        id: 'imp-1',
        imageUrl: 'http://s3/file.png',
      });
      mockUploadService.deleteFile.mockResolvedValue(undefined);
      mockPrisma.teamImport.delete.mockResolvedValue({});

      const result = await service.deleteImport('team-1', 'imp-1', 'user-1');

      expect(result).toEqual({ message: 'Import deleted' });
      expect(mockUploadService.deleteFile).toHaveBeenCalled();
    });

    it('should throw NotFoundException if import not found', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.OWNER,
      });
      mockPrisma.teamImport.findFirst.mockResolvedValue(null);

      await expect(
        service.deleteImport('team-1', 'bad', 'user-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─── logActivity ──────────────────────────────────────────────

  describe('logActivity', () => {
    it('should create an activity log entry', async () => {
      mockPrisma.teamActivityLog.create.mockResolvedValue({});

      await service.logActivity('team-1', 'user-1', 'test_action');

      expect(mockPrisma.teamActivityLog.create).toHaveBeenCalled();
    });

    it('should not throw if logging fails', async () => {
      mockPrisma.teamActivityLog.create.mockRejectedValue(
        new Error('DB error'),
      );

      await expect(
        service.logActivity('team-1', 'user-1', 'test_action'),
      ).resolves.toBeUndefined();
    });
  });

  // ─── getTeamSettings ──────────────────────────────────────────

  describe('getTeamSettings', () => {
    it('should return team settings', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.MEMBER,
      });
      mockPrisma.team.findUnique.mockResolvedValue({
        settings: { theme: 'dark' },
      });

      const result = await service.getTeamSettings('team-1', 'user-1');

      expect(result).toEqual({ theme: 'dark' });
    });

    it('should return empty object if settings is null', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.MEMBER,
      });
      mockPrisma.team.findUnique.mockResolvedValue({ settings: null });

      const result = await service.getTeamSettings('team-1', 'user-1');

      expect(result).toEqual({});
    });

    it('should throw NotFoundException if team not found', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: TeamRole.MEMBER,
      });
      mockPrisma.team.findUnique.mockResolvedValue(null);

      await expect(service.getTeamSettings('bad', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
