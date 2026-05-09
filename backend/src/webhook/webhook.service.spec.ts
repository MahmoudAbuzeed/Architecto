import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { WebhookService } from './webhook.service';
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('WebhookService', () => {
  let service: WebhookService;
  let prisma: Record<string, any>;

  beforeEach(async () => {
    prisma = {
      webhookEndpoint: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        delete: jest.fn(),
      },
      webhookDelivery: {
        create: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [WebhookService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<WebhookService>(WebhookService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ─── createEndpoint ────────────────────────────────────────────────────────

  describe('createEndpoint', () => {
    it('should create an endpoint with a generated secret', async () => {
      const mockEndpoint = {
        id: 'ep-1',
        url: 'https://example.com/webhook',
        secret: 'generated-secret-hex',
        events: ['design.created', 'design.updated'],
        isActive: true,
        createdAt: new Date(),
      };
      prisma.webhookEndpoint.create.mockResolvedValue(mockEndpoint);

      const result = await service.createEndpoint(
        'user-1',
        'https://example.com/webhook',
        ['design.created', 'design.updated'],
      );

      expect(result.id).toBe('ep-1');
      expect(result.url).toBe('https://example.com/webhook');
      expect(result.secret).toBe('generated-secret-hex');
      expect(result.events).toEqual(['design.created', 'design.updated']);
      expect(result.isActive).toBe(true);

      expect(prisma.webhookEndpoint.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          userId: 'user-1',
          url: 'https://example.com/webhook',
          events: ['design.created', 'design.updated'],
          secret: expect.any(String),
        }),
      });
    });

    it('should pass the secret as a hex string of 64 chars (32 bytes)', async () => {
      prisma.webhookEndpoint.create.mockImplementation(({ data }) => {
        return Promise.resolve({
          id: 'ep-1',
          ...data,
          isActive: true,
          createdAt: new Date(),
        });
      });

      const result = await service.createEndpoint(
        'user-1',
        'https://example.com',
        ['event'],
      );

      // 32 bytes = 64 hex characters
      expect(result.secret).toHaveLength(64);
    });
  });

  // ─── listEndpoints ─────────────────────────────────────────────────────────

  describe('listEndpoints', () => {
    it('should return list of endpoints for a user', async () => {
      const endpoints = [
        {
          id: 'ep-1',
          url: 'https://example.com/webhook',
          events: ['design.created'],
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      prisma.webhookEndpoint.findMany.mockResolvedValue(endpoints);

      const result = await service.listEndpoints('user-1');

      expect(result).toEqual(endpoints);
      expect(prisma.webhookEndpoint.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        select: {
          id: true,
          url: true,
          events: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should return empty array when user has no endpoints', async () => {
      prisma.webhookEndpoint.findMany.mockResolvedValue([]);

      const result = await service.listEndpoints('user-1');

      expect(result).toEqual([]);
    });
  });

  // ─── deleteEndpoint ────────────────────────────────────────────────────────

  describe('deleteEndpoint', () => {
    it('should delete endpoint when it belongs to the user', async () => {
      prisma.webhookEndpoint.findFirst.mockResolvedValue({
        id: 'ep-1',
        userId: 'user-1',
      });
      prisma.webhookEndpoint.delete.mockResolvedValue({});

      const result = await service.deleteEndpoint('user-1', 'ep-1');

      expect(result.message).toContain('deleted successfully');
      expect(prisma.webhookEndpoint.delete).toHaveBeenCalledWith({
        where: { id: 'ep-1' },
      });
    });

    it('should throw NotFoundException when endpoint does not exist', async () => {
      prisma.webhookEndpoint.findFirst.mockResolvedValue(null);

      await expect(
        service.deleteEndpoint('user-1', 'nonexistent'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when endpoint belongs to another user', async () => {
      prisma.webhookEndpoint.findFirst.mockResolvedValue(null);

      await expect(
        service.deleteEndpoint('user-1', 'ep-owned-by-user-2'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─── dispatchEvent ─────────────────────────────────────────────────────────

  describe('dispatchEvent', () => {
    it('should deliver to all matching active endpoints', async () => {
      const endpoints = [
        {
          id: 'ep-1',
          url: 'https://example.com/hook1',
          secret: 'secret1',
          events: ['design.created'],
        },
        {
          id: 'ep-2',
          url: 'https://example.com/hook2',
          secret: 'secret2',
          events: ['design.created'],
        },
      ];
      prisma.webhookEndpoint.findMany.mockResolvedValue(endpoints);
      prisma.webhookDelivery.create.mockResolvedValue({ id: 'del-1' });
      prisma.webhookDelivery.update.mockResolvedValue({});

      mockedAxios.post.mockResolvedValue({ status: 200, data: { ok: true } });

      await service.dispatchEvent('design.created', { designId: 'd-1' });

      expect(prisma.webhookDelivery.create).toHaveBeenCalledTimes(2);
      expect(mockedAxios.post).toHaveBeenCalledTimes(2);
    });

    it('should send correct headers including signature', async () => {
      const endpoints = [
        {
          id: 'ep-1',
          url: 'https://example.com/hook',
          secret: 'mysecret',
          events: ['test'],
        },
      ];
      prisma.webhookEndpoint.findMany.mockResolvedValue(endpoints);
      prisma.webhookDelivery.create.mockResolvedValue({ id: 'del-1' });
      prisma.webhookDelivery.update.mockResolvedValue({});

      mockedAxios.post.mockResolvedValue({ status: 200, data: {} });

      await service.dispatchEvent('test', { key: 'value' });

      const callArgs = mockedAxios.post.mock.calls[0];
      const headers = callArgs[2]!.headers;

      expect(headers['Content-Type']).toBe('application/json');
      expect(headers['X-Webhook-Event']).toBe('test');
      expect(headers['X-Webhook-Timestamp']).toBeDefined();
      expect(headers['X-Webhook-Signature']).toMatch(/^sha256=/);
    });

    it('should record successful delivery with status code and response', async () => {
      const endpoints = [
        {
          id: 'ep-1',
          url: 'https://example.com/hook',
          secret: 'sec',
          events: ['ev'],
        },
      ];
      prisma.webhookEndpoint.findMany.mockResolvedValue(endpoints);
      prisma.webhookDelivery.create.mockResolvedValue({ id: 'del-1' });
      prisma.webhookDelivery.update.mockResolvedValue({});

      mockedAxios.post.mockResolvedValue({
        status: 200,
        data: { received: true },
      });

      await service.dispatchEvent('ev', { data: 1 });

      expect(prisma.webhookDelivery.update).toHaveBeenCalledWith({
        where: { id: 'del-1' },
        data: expect.objectContaining({
          statusCode: 200,
          attempts: 1,
          deliveredAt: expect.any(Date),
        }),
      });
    });

    it('should record failed delivery with error details', async () => {
      const endpoints = [
        {
          id: 'ep-1',
          url: 'https://example.com/hook',
          secret: 'sec',
          events: ['ev'],
        },
      ];
      prisma.webhookEndpoint.findMany.mockResolvedValue(endpoints);
      prisma.webhookDelivery.create.mockResolvedValue({ id: 'del-1' });
      prisma.webhookDelivery.update.mockResolvedValue({});

      const axiosError = new Error('Connection refused') as any;
      axiosError.response = { status: 500, data: { error: 'Internal error' } };
      mockedAxios.post.mockRejectedValue(axiosError);

      await service.dispatchEvent('ev', { data: 1 });

      expect(prisma.webhookDelivery.update).toHaveBeenCalledWith({
        where: { id: 'del-1' },
        data: expect.objectContaining({
          statusCode: 500,
          attempts: 1,
        }),
      });
    });

    it('should record null statusCode when no response is available', async () => {
      const endpoints = [
        {
          id: 'ep-1',
          url: 'https://example.com/hook',
          secret: 'sec',
          events: ['ev'],
        },
      ];
      prisma.webhookEndpoint.findMany.mockResolvedValue(endpoints);
      prisma.webhookDelivery.create.mockResolvedValue({ id: 'del-1' });
      prisma.webhookDelivery.update.mockResolvedValue({});

      mockedAxios.post.mockRejectedValue(new Error('Timeout'));

      await service.dispatchEvent('ev', { data: 1 });

      expect(prisma.webhookDelivery.update).toHaveBeenCalledWith({
        where: { id: 'del-1' },
        data: expect.objectContaining({
          statusCode: null,
          response: 'Timeout',
          attempts: 1,
        }),
      });
    });

    it('should not fail if no endpoints match the event', async () => {
      prisma.webhookEndpoint.findMany.mockResolvedValue([]);

      await expect(
        service.dispatchEvent('no.match', { data: 1 }),
      ).resolves.toBeUndefined();

      expect(mockedAxios.post).not.toHaveBeenCalled();
    });

    it('should truncate response to 1000 characters', async () => {
      const endpoints = [
        {
          id: 'ep-1',
          url: 'https://example.com/hook',
          secret: 'sec',
          events: ['ev'],
        },
      ];
      prisma.webhookEndpoint.findMany.mockResolvedValue(endpoints);
      prisma.webhookDelivery.create.mockResolvedValue({ id: 'del-1' });
      prisma.webhookDelivery.update.mockResolvedValue({});

      const longData = 'x'.repeat(2000);
      mockedAxios.post.mockResolvedValue({
        status: 200,
        data: longData,
      });

      await service.dispatchEvent('ev', {});

      const updateCall = prisma.webhookDelivery.update.mock.calls[0][0];
      expect(updateCall.data.response.length).toBeLessThanOrEqual(1000);
    });

    it('should use 10 second timeout for HTTP requests', async () => {
      const endpoints = [
        {
          id: 'ep-1',
          url: 'https://example.com/hook',
          secret: 'sec',
          events: ['ev'],
        },
      ];
      prisma.webhookEndpoint.findMany.mockResolvedValue(endpoints);
      prisma.webhookDelivery.create.mockResolvedValue({ id: 'del-1' });
      prisma.webhookDelivery.update.mockResolvedValue({});

      mockedAxios.post.mockResolvedValue({ status: 200, data: {} });

      await service.dispatchEvent('ev', {});

      const callArgs = mockedAxios.post.mock.calls[0];
      expect(callArgs[2]!.timeout).toBe(10000);
    });
  });

  // ─── getDeliveries ─────────────────────────────────────────────────────────

  describe('getDeliveries', () => {
    it('should return deliveries for an endpoint', async () => {
      const deliveries = [
        {
          id: 'del-1',
          event: 'design.created',
          statusCode: 200,
          createdAt: new Date(),
        },
      ];
      prisma.webhookDelivery.findMany.mockResolvedValue(deliveries);

      const result = await service.getDeliveries('ep-1');

      expect(result).toEqual(deliveries);
      expect(prisma.webhookDelivery.findMany).toHaveBeenCalledWith({
        where: { endpointId: 'ep-1' },
        orderBy: { createdAt: 'desc' },
        take: 20,
      });
    });

    it('should respect custom limit parameter', async () => {
      prisma.webhookDelivery.findMany.mockResolvedValue([]);

      await service.getDeliveries('ep-1', 50);

      expect(prisma.webhookDelivery.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ take: 50 }),
      );
    });

    it('should use default limit of 20', async () => {
      prisma.webhookDelivery.findMany.mockResolvedValue([]);

      await service.getDeliveries('ep-1');

      expect(prisma.webhookDelivery.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ take: 20 }),
      );
    });

    it('should return empty array when no deliveries exist', async () => {
      prisma.webhookDelivery.findMany.mockResolvedValue([]);

      const result = await service.getDeliveries('ep-1');

      expect(result).toEqual([]);
    });
  });
});
