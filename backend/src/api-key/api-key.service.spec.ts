import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { ApiKeyService } from './api-key.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ApiKeyService', () => {
  let service: ApiKeyService;
  let prisma: {
    apiKey: {
      create: jest.Mock;
      findUnique: jest.Mock;
      findMany: jest.Mock;
      findFirst: jest.Mock;
      update: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      apiKey: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [ApiKeyService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<ApiKeyService>(ApiKeyService);
  });

  describe('createKey', () => {
    it('should create an API key and return the raw key', async () => {
      const now = new Date();
      prisma.apiKey.create.mockResolvedValue({
        id: 'key-1',
        name: 'My Key',
        scopes: ['read', 'write'],
        createdAt: now,
        keyHash: 'some-hash',
        keyPrefix: 'arc_abcdef01',
      });

      const result = await service.createKey('user-1', 'My Key', [
        'read',
        'write',
      ]);

      expect(result.id).toBe('key-1');
      expect(result.name).toBe('My Key');
      expect(result.key).toMatch(/^arc_[a-f0-9]{64}$/);
      expect(result.scopes).toEqual(['read', 'write']);
      expect(result.createdAt).toBe(now);
      expect(prisma.apiKey.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          userId: 'user-1',
          name: 'My Key',
          scopes: ['read', 'write'],
        }),
      });
    });

    it('should store a hashed key, not the raw key', async () => {
      prisma.apiKey.create.mockResolvedValue({
        id: 'key-1',
        name: 'Test',
        scopes: [],
        createdAt: new Date(),
      });

      const result = await service.createKey('user-1', 'Test', []);

      const createCall = prisma.apiKey.create.mock.calls[0][0];
      expect(createCall.data.keyHash).toBeDefined();
      expect(createCall.data.keyHash).not.toEqual(result.key);
      expect(createCall.data.keyPrefix).toBe(result.key.slice(0, 12));
    });
  });

  describe('validateKey', () => {
    it('should return user when key is valid and active', async () => {
      const user = { id: 'user-1', email: 'test@test.com' };
      prisma.apiKey.findUnique.mockResolvedValue({
        id: 'key-1',
        isActive: true,
        expiresAt: null,
        user,
      });
      prisma.apiKey.update.mockResolvedValue({});

      const result = await service.validateKey('arc_validkey');

      expect(result).toEqual(user);
      expect(prisma.apiKey.update).toHaveBeenCalledWith({
        where: { id: 'key-1' },
        data: { lastUsedAt: expect.any(Date) },
      });
    });

    it('should throw UnauthorizedException for invalid key', async () => {
      prisma.apiKey.findUnique.mockResolvedValue(null);

      await expect(service.validateKey('arc_invalid')).rejects.toThrow(
        new UnauthorizedException('Invalid API key'),
      );
    });

    it('should throw UnauthorizedException for revoked key', async () => {
      prisma.apiKey.findUnique.mockResolvedValue({
        id: 'key-1',
        isActive: false,
        expiresAt: null,
        user: { id: 'user-1' },
      });

      await expect(service.validateKey('arc_revoked')).rejects.toThrow(
        new UnauthorizedException('API key has been revoked'),
      );
    });

    it('should throw UnauthorizedException for expired key', async () => {
      const pastDate = new Date('2020-01-01');
      prisma.apiKey.findUnique.mockResolvedValue({
        id: 'key-1',
        isActive: true,
        expiresAt: pastDate,
        user: { id: 'user-1' },
      });

      await expect(service.validateKey('arc_expired')).rejects.toThrow(
        new UnauthorizedException('API key has expired'),
      );
    });

    it('should accept a key with future expiration date', async () => {
      const futureDate = new Date('2099-01-01');
      const user = { id: 'user-1' };
      prisma.apiKey.findUnique.mockResolvedValue({
        id: 'key-1',
        isActive: true,
        expiresAt: futureDate,
        user,
      });
      prisma.apiKey.update.mockResolvedValue({});

      const result = await service.validateKey('arc_future');

      expect(result).toEqual(user);
    });
  });

  describe('listKeys', () => {
    it('should return keys for a user without exposing hashes', async () => {
      const keys = [
        {
          id: 'key-1',
          name: 'My Key',
          keyPrefix: 'arc_abcdef01',
          scopes: ['read'],
          lastUsedAt: null,
          expiresAt: null,
          isActive: true,
          createdAt: new Date(),
        },
      ];
      prisma.apiKey.findMany.mockResolvedValue(keys);

      const result = await service.listKeys('user-1');

      expect(result).toEqual(keys);
      expect(prisma.apiKey.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        select: {
          id: true,
          name: true,
          keyPrefix: true,
          scopes: true,
          lastUsedAt: true,
          expiresAt: true,
          isActive: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should return empty array when user has no keys', async () => {
      prisma.apiKey.findMany.mockResolvedValue([]);

      const result = await service.listKeys('user-no-keys');

      expect(result).toEqual([]);
    });
  });

  describe('revokeKey', () => {
    it('should revoke an existing key belonging to the user', async () => {
      prisma.apiKey.findFirst.mockResolvedValue({
        id: 'key-1',
        userId: 'user-1',
      });
      prisma.apiKey.update.mockResolvedValue({ id: 'key-1', isActive: false });

      const result = await service.revokeKey('user-1', 'key-1');

      expect(result).toEqual({ message: 'API key revoked successfully' });
      expect(prisma.apiKey.update).toHaveBeenCalledWith({
        where: { id: 'key-1' },
        data: { isActive: false },
      });
    });

    it('should throw UnauthorizedException when key not found', async () => {
      prisma.apiKey.findFirst.mockResolvedValue(null);

      await expect(service.revokeKey('user-1', 'nonexistent')).rejects.toThrow(
        new UnauthorizedException('API key not found'),
      );
    });

    it('should throw UnauthorizedException when key belongs to another user', async () => {
      prisma.apiKey.findFirst.mockResolvedValue(null); // findFirst with userId filter returns null

      await expect(service.revokeKey('user-2', 'key-1')).rejects.toThrow(
        new UnauthorizedException('API key not found'),
      );
    });
  });
});
