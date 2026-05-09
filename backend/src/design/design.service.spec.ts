import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { DesignService } from './design.service';
import { PrismaService } from '../prisma/prisma.service';

describe('DesignService', () => {
  let service: DesignService;
  let prisma: Record<string, any>;

  const mockDesign = {
    id: 'design-1',
    summary: 'Test summary',
    components: [],
    diagrams: {},
    createdAt: new Date(),
  };

  const mockSession = {
    id: 'session-1',
    userId: 'user-1',
    design: mockDesign,
  };

  beforeEach(async () => {
    prisma = {
      designSession: {
        findUnique: jest.fn(),
      },
      design: {
        findMany: jest.fn(),
        update: jest.fn(),
      },
      designVersion: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [DesignService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<DesignService>(DesignService);
  });

  describe('getDesign', () => {
    it('should return the design for a valid session and owner', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);

      const result = await service.getDesign('session-1', 'user-1');

      expect(result).toEqual(mockDesign);
    });

    it('should throw NotFoundException when session does not exist', async () => {
      prisma.designSession.findUnique.mockResolvedValue(null);

      await expect(service.getDesign('nonexistent', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException when user does not own session', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);

      await expect(
        service.getDesign('session-1', 'other-user'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException when design not yet generated', async () => {
      prisma.designSession.findUnique.mockResolvedValue({
        ...mockSession,
        design: null,
      });

      await expect(service.getDesign('session-1', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getUserDesigns', () => {
    it('should return all designs for a user', async () => {
      const designs = [mockDesign];
      prisma.design.findMany.mockResolvedValue(designs);

      const result = await service.getUserDesigns('user-1');

      expect(result).toEqual(designs);
      expect(prisma.design.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { session: { userId: 'user-1' } },
          orderBy: { createdAt: 'desc' },
        }),
      );
    });

    it('should return empty array when user has no designs', async () => {
      prisma.design.findMany.mockResolvedValue([]);

      const result = await service.getUserDesigns('user-1');

      expect(result).toEqual([]);
    });
  });

  describe('getVersions', () => {
    it('should return versions for a valid design', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      const versions = [{ id: 'v-1', version: 1, label: 'Initial' }];
      prisma.designVersion.findMany.mockResolvedValue(versions);

      const result = await service.getVersions('session-1', 'user-1');

      expect(result).toEqual(versions);
      expect(prisma.designVersion.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { designId: 'design-1' },
          orderBy: { version: 'desc' },
        }),
      );
    });

    it('should throw when session not found', async () => {
      prisma.designSession.findUnique.mockResolvedValue(null);

      await expect(
        service.getVersions('nonexistent', 'user-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getVersion', () => {
    it('should return a specific version', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      const version = { id: 'v-1', version: 1, designId: 'design-1' };
      prisma.designVersion.findFirst.mockResolvedValue(version);

      const result = await service.getVersion('session-1', 'v-1', 'user-1');

      expect(result).toEqual(version);
    });

    it('should throw NotFoundException when version does not exist', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      prisma.designVersion.findFirst.mockResolvedValue(null);

      await expect(
        service.getVersion('session-1', 'nonexistent', 'user-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('restoreVersion', () => {
    const mockVersion = {
      id: 'v-1',
      version: 2,
      label: 'Snapshot',
      designJson: {
        summary: 'Restored summary',
        components: [{ name: 'API' }],
        diagrams: {},
        databaseDesign: {},
        apiContracts: [],
        scalingNotes: {},
        tradeoffs: [],
        techStack: {},
      },
    };

    it('should restore design from a version and create new version record', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      prisma.designVersion.findFirst
        .mockResolvedValueOnce(mockVersion) // version lookup
        .mockResolvedValueOnce({ version: 3 }); // lastVersion lookup
      prisma.design.update.mockResolvedValue({});
      prisma.designVersion.create.mockResolvedValue({});

      const result = await service.restoreVersion('session-1', 'v-1', 'user-1');

      expect(result).toEqual({ message: 'Restored to version 2' });
      expect(prisma.design.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'design-1' },
          data: expect.objectContaining({
            summary: 'Restored summary',
            components: [{ name: 'API' }],
          }),
        }),
      );
      expect(prisma.designVersion.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            version: 4,
            label: 'Restored from v2',
          }),
        }),
      );
    });

    it('should throw when version not found', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      prisma.designVersion.findFirst.mockResolvedValue(null);

      await expect(
        service.restoreVersion('session-1', 'nonexistent', 'user-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should handle restore when no previous versions exist', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      prisma.designVersion.findFirst
        .mockResolvedValueOnce(mockVersion)
        .mockResolvedValueOnce(null); // no last version
      prisma.design.update.mockResolvedValue({});
      prisma.designVersion.create.mockResolvedValue({});

      await service.restoreVersion('session-1', 'v-1', 'user-1');

      expect(prisma.designVersion.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ version: 1 }),
        }),
      );
    });
  });
});
