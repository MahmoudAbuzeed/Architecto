import { Test, TestingModule } from '@nestjs/testing';
import { AuditService } from './audit.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AuditService', () => {
  let service: AuditService;
  let prisma: {
    auditLog: {
      create: jest.Mock;
      findMany: jest.Mock;
      count: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      auditLog: {
        create: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<AuditService>(AuditService);
  });

  describe('log', () => {
    it('should create an audit log entry', async () => {
      const params = {
        userId: 'user-1',
        action: 'login',
        resource: 'auth',
        resourceId: 'session-1',
        metadata: { ip: '127.0.0.1' },
        ipAddress: '127.0.0.1',
        userAgent: 'Mozilla/5.0',
      };

      const expected = { id: 'log-1', ...params, createdAt: new Date() };
      prisma.auditLog.create.mockResolvedValue(expected);

      const result = await service.log(params);

      expect(result).toEqual(expected);
      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: {
          userId: params.userId,
          action: params.action,
          resource: params.resource,
          resourceId: params.resourceId,
          metadata: params.metadata,
          ipAddress: params.ipAddress,
          userAgent: params.userAgent,
        },
      });
    });

    it('should handle undefined metadata by passing undefined', async () => {
      const params = { action: 'test' };
      prisma.auditLog.create.mockResolvedValue({ id: 'log-2', action: 'test' });

      await service.log(params);

      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ metadata: undefined }),
      });
    });

    it('should return null and not throw when create fails', async () => {
      prisma.auditLog.create.mockRejectedValue(new Error('DB error'));

      const result = await service.log({ action: 'test' });

      expect(result).toBeNull();
    });
  });

  describe('getAuditLogs', () => {
    it('should return paginated audit logs', async () => {
      const logs = [{ id: 'log-1', action: 'login' }];
      prisma.auditLog.findMany.mockResolvedValue(logs);
      prisma.auditLog.count.mockResolvedValue(1);

      const result = await service.getAuditLogs({ page: 1, limit: 50 });

      expect(result).toEqual({
        logs,
        total: 1,
        page: 1,
        limit: 50,
        totalPages: 1,
      });
    });

    it('should apply userId filter', async () => {
      prisma.auditLog.findMany.mockResolvedValue([]);
      prisma.auditLog.count.mockResolvedValue(0);

      await service.getAuditLogs({ userId: 'user-1' });

      expect(prisma.auditLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'user-1' },
        }),
      );
    });

    it('should apply action and resource filters', async () => {
      prisma.auditLog.findMany.mockResolvedValue([]);
      prisma.auditLog.count.mockResolvedValue(0);

      await service.getAuditLogs({ action: 'login', resource: 'auth' });

      expect(prisma.auditLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { action: 'login', resource: 'auth' },
        }),
      );
    });

    it('should use default page=1 and limit=50', async () => {
      prisma.auditLog.findMany.mockResolvedValue([]);
      prisma.auditLog.count.mockResolvedValue(0);

      await service.getAuditLogs({});

      expect(prisma.auditLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 50,
        }),
      );
    });

    it('should calculate skip correctly for page 3', async () => {
      prisma.auditLog.findMany.mockResolvedValue([]);
      prisma.auditLog.count.mockResolvedValue(150);

      const result = await service.getAuditLogs({ page: 3, limit: 10 });

      expect(prisma.auditLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 20, take: 10 }),
      );
      expect(result.totalPages).toBe(15);
    });
  });

  describe('getUserAuditTrail', () => {
    it('should return audit logs for a specific user', async () => {
      const logs = [{ id: 'log-1', action: 'login', userId: 'user-1' }];
      prisma.auditLog.findMany.mockResolvedValue(logs);

      const result = await service.getUserAuditTrail('user-1');

      expect(result).toEqual(logs);
      expect(prisma.auditLog.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });
    });

    it('should accept a custom limit', async () => {
      prisma.auditLog.findMany.mockResolvedValue([]);

      await service.getUserAuditTrail('user-1', 10);

      expect(prisma.auditLog.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ take: 10 }),
      );
    });

    it('should return empty array when user has no logs', async () => {
      prisma.auditLog.findMany.mockResolvedValue([]);

      const result = await service.getUserAuditTrail('nonexistent');

      expect(result).toEqual([]);
    });
  });
});
