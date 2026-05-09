import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { WhiteboardService } from './whiteboard.service';
import { PrismaService } from '../prisma/prisma.service';

describe('WhiteboardService', () => {
  let service: WhiteboardService;

  const mockPrisma = {
    teamWhiteboard: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    teamMember: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    whiteboardAccess: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      upsert: jest.fn(),
      update: jest.fn(),
      deleteMany: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WhiteboardService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<WhiteboardService>(WhiteboardService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // Helper: set up team membership
  const setupTeamMember = (role = 'MEMBER') => {
    mockPrisma.teamMember.findUnique.mockResolvedValue({
      teamId: 'team-1',
      userId: 'user-1',
      role,
    });
  };

  describe('createWhiteboard', () => {
    it('should create a whiteboard for a team member', async () => {
      setupTeamMember();
      const expected = {
        id: 'wb-1',
        teamId: 'team-1',
        title: 'My Board',
        createdBy: 'user-1',
        access: [{ userId: 'user-1', permission: 'EDIT' }],
      };
      mockPrisma.teamWhiteboard.create.mockResolvedValue(expected);

      const result = await service.createWhiteboard(
        'team-1',
        'user-1',
        'My Board',
      );

      expect(result).toEqual(expected);
      expect(mockPrisma.teamWhiteboard.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            teamId: 'team-1',
            title: 'My Board',
            createdBy: 'user-1',
          }),
        }),
      );
    });

    it('should throw ForbiddenException if not a team member', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue(null);

      await expect(
        service.createWhiteboard('team-1', 'outsider', 'Board'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('getTeamWhiteboards', () => {
    it('should return whiteboards for a team', async () => {
      setupTeamMember();
      mockPrisma.teamWhiteboard.findMany.mockResolvedValue([
        { id: 'wb-1', title: 'Board 1' },
        { id: 'wb-2', title: 'Board 2' },
      ]);

      const result = await service.getTeamWhiteboards('team-1', 'user-1');

      expect(result).toHaveLength(2);
    });

    it('should throw ForbiddenException if not a team member', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue(null);

      await expect(
        service.getTeamWhiteboards('team-1', 'outsider'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('getWhiteboard', () => {
    it('should return a whiteboard by id', async () => {
      const wb = {
        id: 'wb-1',
        teamId: 'team-1',
        createdBy: 'user-1',
        access: [],
      };
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue(wb);
      setupTeamMember();

      const result = await service.getWhiteboard('wb-1', 'user-1');

      expect(result).toEqual(wb);
    });

    it('should throw NotFoundException when whiteboard does not exist', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue(null);

      await expect(
        service.getWhiteboard('nonexistent', 'user-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if user is not a team member', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        id: 'wb-1',
        teamId: 'team-1',
        access: [],
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue(null);

      await expect(service.getWhiteboard('wb-1', 'outsider')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('updateWhiteboard', () => {
    it('should update whiteboard title when user has EDIT permission', async () => {
      const wb = {
        id: 'wb-1',
        teamId: 'team-1',
        createdBy: 'user-1',
        access: [],
      };
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue(wb);
      setupTeamMember();
      mockPrisma.whiteboardAccess.findUnique.mockResolvedValue({
        permission: 'EDIT',
      });
      mockPrisma.teamWhiteboard.update.mockResolvedValue({
        ...wb,
        title: 'Updated',
      });

      const result = await service.updateWhiteboard(
        'wb-1',
        'user-1',
        'Updated',
      );

      expect(result.title).toBe('Updated');
    });

    it('should throw ForbiddenException when user has VIEW permission only', async () => {
      const wb = {
        id: 'wb-1',
        teamId: 'team-1',
        createdBy: 'user-1',
        access: [],
      };
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue(wb);
      setupTeamMember();
      mockPrisma.whiteboardAccess.findUnique.mockResolvedValue({
        permission: 'VIEW',
      });

      await expect(
        service.updateWhiteboard('wb-1', 'user-1', 'Updated'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('saveWhiteboardData', () => {
    it('should save whiteboard data when user has EDIT permission', async () => {
      mockPrisma.whiteboardAccess.findUnique.mockResolvedValue({
        permission: 'EDIT',
      });
      mockPrisma.teamWhiteboard.update.mockResolvedValue({
        id: 'wb-1',
        data: { elements: [] },
      });

      const result = await service.saveWhiteboardData('wb-1', 'user-1', {
        elements: [],
      });

      expect(mockPrisma.teamWhiteboard.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ updatedBy: 'user-1' }),
        }),
      );
    });

    it('should throw ForbiddenException without EDIT permission', async () => {
      mockPrisma.whiteboardAccess.findUnique.mockResolvedValue({
        permission: 'VIEW',
      });

      await expect(
        service.saveWhiteboardData('wb-1', 'user-1', {}),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw ForbiddenException when no access record exists and not a team member', async () => {
      mockPrisma.whiteboardAccess.findUnique.mockResolvedValue(null);
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        id: 'wb-1',
        teamId: 'team-1',
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue(null);

      await expect(
        service.saveWhiteboardData('wb-1', 'outsider', {}),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('deleteWhiteboard', () => {
    it('should allow creator to delete whiteboard', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        id: 'wb-1',
        teamId: 'team-1',
        createdBy: 'user-1',
      });
      setupTeamMember('MEMBER');
      mockPrisma.teamWhiteboard.delete.mockResolvedValue({});

      const result = await service.deleteWhiteboard('wb-1', 'user-1');

      expect(result.message).toBe('Whiteboard deleted');
    });

    it('should allow team OWNER to delete any whiteboard', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        id: 'wb-1',
        teamId: 'team-1',
        createdBy: 'other-user',
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        teamId: 'team-1',
        userId: 'owner-1',
        role: 'OWNER',
      });
      mockPrisma.teamWhiteboard.delete.mockResolvedValue({});

      const result = await service.deleteWhiteboard('wb-1', 'owner-1');

      expect(result.message).toBe('Whiteboard deleted');
    });

    it('should allow team ADMIN to delete any whiteboard', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        id: 'wb-1',
        teamId: 'team-1',
        createdBy: 'other-user',
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        teamId: 'team-1',
        userId: 'admin-1',
        role: 'ADMIN',
      });
      mockPrisma.teamWhiteboard.delete.mockResolvedValue({});

      const result = await service.deleteWhiteboard('wb-1', 'admin-1');

      expect(result.message).toBe('Whiteboard deleted');
    });

    it('should throw NotFoundException when whiteboard does not exist', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue(null);

      await expect(
        service.deleteWhiteboard('nonexistent', 'user-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when non-creator MEMBER tries to delete', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        id: 'wb-1',
        teamId: 'team-1',
        createdBy: 'other-user',
      });
      setupTeamMember('MEMBER');

      await expect(service.deleteWhiteboard('wb-1', 'user-1')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw ForbiddenException when not a team member', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        id: 'wb-1',
        teamId: 'team-1',
        createdBy: 'other-user',
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue(null);

      await expect(
        service.deleteWhiteboard('wb-1', 'outsider'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('setAccess', () => {
    const whiteboard = { id: 'wb-1', teamId: 'team-1', createdBy: 'user-1' };

    it('should set access for a target user', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue(whiteboard);
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: 'OWNER',
        userId: 'user-1',
      });
      mockPrisma.whiteboardAccess.findFirst.mockResolvedValue(null);
      mockPrisma.whiteboardAccess.upsert.mockResolvedValue({
        whiteboardId: 'wb-1',
        userId: 'target-1',
        permission: 'VIEW',
      });

      const result = await service.setAccess(
        'wb-1',
        'user-1',
        'target-1',
        'VIEW' as any,
      );

      expect(result.access.permission).toBe('VIEW');
      expect(result.demotedUserId).toBeNull();
    });

    it('should demote current editor when granting EDIT to another user', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue(whiteboard);
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: 'OWNER',
        userId: 'user-1',
      });
      mockPrisma.whiteboardAccess.findFirst.mockResolvedValue({
        id: 'access-old',
        userId: 'old-editor',
        permission: 'EDIT',
      });
      mockPrisma.whiteboardAccess.update.mockResolvedValue({});
      mockPrisma.whiteboardAccess.upsert.mockResolvedValue({
        whiteboardId: 'wb-1',
        userId: 'target-1',
        permission: 'EDIT',
      });

      const result = await service.setAccess(
        'wb-1',
        'user-1',
        'target-1',
        'EDIT' as any,
      );

      expect(result.demotedUserId).toBe('old-editor');
      expect(mockPrisma.whiteboardAccess.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'access-old' },
          data: { permission: 'VIEW' },
        }),
      );
    });

    it('should not demote when current editor is same as target', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue(whiteboard);
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: 'OWNER',
        userId: 'user-1',
      });
      mockPrisma.whiteboardAccess.findFirst.mockResolvedValue({
        id: 'access-1',
        userId: 'target-1',
        permission: 'EDIT',
      });
      mockPrisma.whiteboardAccess.upsert.mockResolvedValue({
        whiteboardId: 'wb-1',
        userId: 'target-1',
        permission: 'EDIT',
      });

      const result = await service.setAccess(
        'wb-1',
        'user-1',
        'target-1',
        'EDIT' as any,
      );

      expect(result.demotedUserId).toBeNull();
      expect(mockPrisma.whiteboardAccess.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when whiteboard not found', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue(null);

      await expect(
        service.setAccess('nonexistent', 'user-1', 'target-1', 'VIEW' as any),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when non-creator MEMBER tries to set access', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        ...whiteboard,
        createdBy: 'other-user',
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        role: 'MEMBER',
        userId: 'user-1',
      });

      await expect(
        service.setAccess('wb-1', 'user-1', 'target-1', 'VIEW' as any),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('revokeAccess', () => {
    it('should revoke access for a target user', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        id: 'wb-1',
        teamId: 'team-1',
        createdBy: 'user-1',
      });
      setupTeamMember('OWNER');
      mockPrisma.whiteboardAccess.deleteMany.mockResolvedValue({ count: 1 });

      const result = await service.revokeAccess('wb-1', 'user-1', 'target-1');

      expect(result.message).toBe('Access revoked');
    });

    it('should throw NotFoundException when whiteboard not found', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue(null);

      await expect(
        service.revokeAccess('nonexistent', 'user-1', 'target-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when non-creator MEMBER tries to revoke', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        id: 'wb-1',
        teamId: 'team-1',
        createdBy: 'other-user',
      });
      setupTeamMember('MEMBER');

      await expect(
        service.revokeAccess('wb-1', 'user-1', 'target-1'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('getCurrentEditor', () => {
    it('should return userId of current editor', async () => {
      mockPrisma.whiteboardAccess.findFirst.mockResolvedValue({
        userId: 'editor-1',
        permission: 'EDIT',
      });

      const result = await service.getCurrentEditor('wb-1');

      expect(result).toBe('editor-1');
    });

    it('should return null when no editor exists', async () => {
      mockPrisma.whiteboardAccess.findFirst.mockResolvedValue(null);

      const result = await service.getCurrentEditor('wb-1');

      expect(result).toBeNull();
    });
  });

  describe('checkPermission', () => {
    it('should return explicit permission when access record exists', async () => {
      mockPrisma.whiteboardAccess.findUnique.mockResolvedValue({
        permission: 'EDIT',
      });

      const result = await service.checkPermission('wb-1', 'user-1');

      expect(result).toBe('EDIT');
    });

    it('should return VIEW for team member without explicit access', async () => {
      mockPrisma.whiteboardAccess.findUnique.mockResolvedValue(null);
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        teamId: 'team-1',
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue({ userId: 'user-1' });

      const result = await service.checkPermission('wb-1', 'user-1');

      expect(result).toBe('VIEW');
    });

    it('should return null when whiteboard not found', async () => {
      mockPrisma.whiteboardAccess.findUnique.mockResolvedValue(null);
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue(null);

      const result = await service.checkPermission('wb-1', 'user-1');

      expect(result).toBeNull();
    });

    it('should return null for non-team member without explicit access', async () => {
      mockPrisma.whiteboardAccess.findUnique.mockResolvedValue(null);
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        teamId: 'team-1',
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue(null);

      const result = await service.checkPermission('wb-1', 'outsider');

      expect(result).toBeNull();
    });
  });

  describe('getUserBasicInfo', () => {
    it('should return user basic info', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 'user-1',
        name: 'John',
        avatarUrl: 'https://example.com/avatar.jpg',
      });

      const result = await service.getUserBasicInfo('user-1');

      expect(result.name).toBe('John');
    });

    it('should throw NotFoundException when user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(service.getUserBasicInfo('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('isWhiteboardAdmin', () => {
    it('should return true for whiteboard creator', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        createdBy: 'user-1',
        teamId: 'team-1',
      });

      const result = await service.isWhiteboardAdmin('wb-1', 'user-1');

      expect(result).toBe(true);
    });

    it('should return true for team OWNER', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        createdBy: 'other-user',
        teamId: 'team-1',
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'OWNER' });

      const result = await service.isWhiteboardAdmin('wb-1', 'owner-1');

      expect(result).toBe(true);
    });

    it('should return true for team ADMIN', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        createdBy: 'other-user',
        teamId: 'team-1',
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'ADMIN' });

      const result = await service.isWhiteboardAdmin('wb-1', 'admin-1');

      expect(result).toBe(true);
    });

    it('should return false for regular member who is not creator', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        createdBy: 'other-user',
        teamId: 'team-1',
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue({ role: 'MEMBER' });

      const result = await service.isWhiteboardAdmin('wb-1', 'user-1');

      expect(result).toBe(false);
    });

    it('should return false when whiteboard not found', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue(null);

      const result = await service.isWhiteboardAdmin('nonexistent', 'user-1');

      expect(result).toBe(false);
    });

    it('should return false when user is not a team member', async () => {
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue({
        createdBy: 'other-user',
        teamId: 'team-1',
      });
      mockPrisma.teamMember.findUnique.mockResolvedValue(null);

      const result = await service.isWhiteboardAdmin('wb-1', 'outsider');

      expect(result).toBe(false);
    });
  });

  describe('getWhiteboardTeamMembers', () => {
    it('should return team members with whiteboard permissions', async () => {
      const wb = {
        id: 'wb-1',
        teamId: 'team-1',
        createdBy: 'user-1',
        access: [],
      };
      mockPrisma.teamWhiteboard.findUnique.mockResolvedValue(wb);
      setupTeamMember();
      mockPrisma.teamMember.findMany.mockResolvedValue([
        {
          userId: 'user-1',
          role: 'OWNER',
          user: {
            id: 'user-1',
            name: 'Alice',
            email: 'alice@test.com',
            avatarUrl: null,
          },
        },
        {
          userId: 'user-2',
          role: 'MEMBER',
          user: {
            id: 'user-2',
            name: 'Bob',
            email: 'bob@test.com',
            avatarUrl: null,
          },
        },
      ]);
      mockPrisma.whiteboardAccess.findMany.mockResolvedValue([
        { userId: 'user-1', permission: 'EDIT' },
      ]);

      const result = await service.getWhiteboardTeamMembers('wb-1', 'user-1');

      expect(result).toHaveLength(2);
      expect(result[0].whiteboardPermission).toBe('EDIT');
      expect(result[1].whiteboardPermission).toBe('VIEW'); // default
      expect(result[0].isCreator).toBe(true);
      expect(result[1].isCreator).toBe(false);
    });
  });
});
