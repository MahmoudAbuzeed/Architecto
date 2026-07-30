import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException } from '@nestjs/common';
import { CreditsService } from './credits.service';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { CreditTransactionType, SubscriptionStatus } from '@prisma/client';

describe('CreditsService', () => {
  let service: CreditsService;
  let prisma: Record<string, any>;
  let mailService: Record<string, any>;

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      subscription: {
        // Default: no active subscription (so 0-credit users still hard-block).
        findUnique: jest.fn().mockResolvedValue(null),
      },
      creditTransaction: {
        findMany: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        createMany: jest.fn(),
      },
      $transaction: jest.fn((cb: (tx: any) => Promise<any>) => cb(prisma)),
    };

    mailService = {
      sendCreditsDepletedEmail: jest.fn().mockResolvedValue(undefined),
      sendLowCreditsEmail: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreditsService,
        { provide: PrismaService, useValue: prisma },
        { provide: MailService, useValue: mailService },
      ],
    }).compile();

    service = module.get<CreditsService>(CreditsService);
  });

  describe('getBalance', () => {
    it('should return credits and totalCreditsUsed for existing user', async () => {
      prisma.user.findUnique.mockResolvedValue({
        credits: 1000,
        totalCreditsUsed: 500,
      });

      const result = await service.getBalance('user-1');

      expect(result).toEqual({ credits: 1000, totalCreditsUsed: 500 });
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        select: { credits: true, totalCreditsUsed: true },
      });
    });

    it('should return zeros when user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const result = await service.getBalance('nonexistent');

      expect(result).toEqual({ credits: 0, totalCreditsUsed: 0 });
    });
  });

  describe('checkBalance', () => {
    it('should not throw when user has credits', async () => {
      prisma.user.findUnique.mockResolvedValue({
        credits: 100,
        totalCreditsUsed: 0,
      });

      await expect(service.checkBalance('user-1')).resolves.toBeUndefined();
    });

    it('should throw ForbiddenException when credits are zero', async () => {
      prisma.user.findUnique.mockResolvedValue({
        credits: 0,
        totalCreditsUsed: 0,
      });

      await expect(service.checkBalance('user-1')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw ForbiddenException when credits are negative', async () => {
      prisma.user.findUnique.mockResolvedValue({
        credits: -5,
        totalCreditsUsed: 0,
      });

      await expect(service.checkBalance('user-1')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('does NOT throw for an active subscriber at 0 credits (degrade, not block)', async () => {
      prisma.user.findUnique.mockResolvedValue({
        credits: 0,
        totalCreditsUsed: 0,
      });
      prisma.subscription.findUnique.mockResolvedValue({
        status: SubscriptionStatus.ACTIVE,
      });

      await expect(service.checkBalance('user-1')).resolves.toBeUndefined();
    });
  });

  describe('deductCredits', () => {
    it('should deduct credits and create transaction', async () => {
      prisma.user.findUnique.mockResolvedValue({
        credits: 100,
        totalCreditsUsed: 0,
      });
      prisma.user.update.mockResolvedValue({ credits: 70 });
      prisma.creditTransaction.create.mockResolvedValue({});

      const result = await service.deductCredits('user-1', 30);

      expect(result).toBe(70);
      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'user-1' },
          data: { credits: 70, totalCreditsUsed: { increment: 30 } },
        }),
      );
      expect(prisma.creditTransaction.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 'user-1',
            amount: -30,
            type: CreditTransactionType.USAGE,
          }),
        }),
      );
    });

    it('should throw ForbiddenException when user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.deductCredits('nonexistent', 10)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should not go below zero credits', async () => {
      prisma.user.findUnique.mockResolvedValue({
        credits: 5,
        totalCreditsUsed: 0,
      });
      prisma.user.update.mockResolvedValue({ credits: 0 });
      prisma.creditTransaction.create.mockResolvedValue({});

      const result = await service.deductCredits('user-1', 100);

      expect(result).toBe(0);
      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { credits: 0, totalCreditsUsed: { increment: 5 } },
        }),
      );
    });

    it('should send depleted email when balance reaches zero', async () => {
      prisma.user.findUnique
        .mockResolvedValueOnce({ credits: 10 }) // in transaction
        .mockResolvedValueOnce({ email: 'test@test.com', name: 'Test' }); // after transaction
      prisma.user.update.mockResolvedValue({ credits: 0 });
      prisma.creditTransaction.create.mockResolvedValue({});

      await service.deductCredits('user-1', 10);

      expect(mailService.sendCreditsDepletedEmail).toHaveBeenCalledWith(
        'test@test.com',
        'Test',
      );
    });

    it('should send low credit email when balance drops below threshold', async () => {
      prisma.user.findUnique
        .mockResolvedValueOnce({ credits: 6000 }) // in transaction
        .mockResolvedValueOnce({ email: 'test@test.com', name: 'Test' }); // after transaction
      prisma.user.update.mockResolvedValue({ credits: 4000 });
      prisma.creditTransaction.create.mockResolvedValue({});

      await service.deductCredits('user-1', 2000);

      expect(mailService.sendLowCreditsEmail).toHaveBeenCalledWith(
        'test@test.com',
        'Test',
        4000,
      );
    });

    it('should only send low credit email once per user', async () => {
      prisma.user.findUnique
        .mockResolvedValueOnce({ credits: 6000 })
        .mockResolvedValueOnce({ email: 'test@test.com', name: 'Test' })
        .mockResolvedValueOnce({ credits: 4000 })
        .mockResolvedValueOnce({ email: 'test@test.com', name: 'Test' });
      prisma.user.update
        .mockResolvedValueOnce({ credits: 4000 })
        .mockResolvedValueOnce({ credits: 3000 });
      prisma.creditTransaction.create.mockResolvedValue({});

      await service.deductCredits('user-1', 2000);
      await service.deductCredits('user-1', 1000);

      expect(mailService.sendLowCreditsEmail).toHaveBeenCalledTimes(1);
    });

    it('does not send depleted email to active "unlimited" subscribers', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        status: SubscriptionStatus.ACTIVE,
      });
      prisma.user.findUnique.mockResolvedValueOnce({ credits: 10 }); // in transaction
      prisma.user.update.mockResolvedValue({ credits: 0 });
      prisma.creditTransaction.create.mockResolvedValue({});

      await service.deductCredits('user-1', 10);

      expect(mailService.sendCreditsDepletedEmail).not.toHaveBeenCalled();
    });

    it('does not send low-credit email to active "unlimited" subscribers', async () => {
      prisma.subscription.findUnique.mockResolvedValue({
        status: SubscriptionStatus.ACTIVE,
      });
      prisma.user.findUnique.mockResolvedValueOnce({ credits: 6000 }); // in transaction
      prisma.user.update.mockResolvedValue({ credits: 4000 });
      prisma.creditTransaction.create.mockResolvedValue({});

      await service.deductCredits('user-1', 2000);

      expect(mailService.sendLowCreditsEmail).not.toHaveBeenCalled();
    });

    it('should include metadata in transaction when provided', async () => {
      prisma.user.findUnique.mockResolvedValue({ credits: 100 });
      prisma.user.update.mockResolvedValue({ credits: 90 });
      prisma.creditTransaction.create.mockResolvedValue({});

      await service.deductCredits('user-1', 10, { sessionId: 'sess-1' });

      expect(prisma.creditTransaction.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            metadata: { sessionId: 'sess-1' },
          }),
        }),
      );
    });
  });

  describe('addCredits', () => {
    it('should add credits and create transaction', async () => {
      prisma.user.update.mockResolvedValue({ credits: 200 });
      prisma.creditTransaction.create.mockResolvedValue({});

      const result = await service.addCredits(
        'user-1',
        100,
        CreditTransactionType.SUBSCRIPTION_RESET,
        'Subscription credits',
      );

      expect(result).toBe(200);
      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'user-1' },
          data: { credits: { increment: 100 } },
        }),
      );
    });

    it('should use default description when not provided', async () => {
      prisma.user.update.mockResolvedValue({ credits: 100 });
      prisma.creditTransaction.create.mockResolvedValue({});

      await service.addCredits(
        'user-1',
        50,
        CreditTransactionType.ADMIN_ADJUSTMENT,
      );

      expect(prisma.creditTransaction.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            description: 'Added 50 credits',
          }),
        }),
      );
    });
  });

  describe('transferCredits', () => {
    it('should transfer credits between users atomically', async () => {
      prisma.user.findUnique.mockResolvedValue({ credits: 200 });
      prisma.user.update
        .mockResolvedValueOnce({ credits: 100 })
        .mockResolvedValueOnce({ credits: 150 });
      prisma.creditTransaction.createMany.mockResolvedValue({ count: 2 });

      const result = await service.transferCredits('from-user', 'to-user', 100);

      expect(result).toEqual({ fromBalance: 100, toBalance: 150 });
    });

    it('should throw when source user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.transferCredits('nonexistent', 'to-user', 100),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw when insufficient credits', async () => {
      prisma.user.findUnique.mockResolvedValue({ credits: 50 });

      await expect(
        service.transferCredits('from-user', 'to-user', 100),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should use custom description when provided', async () => {
      prisma.user.findUnique.mockResolvedValue({ credits: 200 });
      prisma.user.update
        .mockResolvedValueOnce({ credits: 100 })
        .mockResolvedValueOnce({ credits: 150 });
      prisma.creditTransaction.createMany.mockResolvedValue({ count: 2 });

      await service.transferCredits(
        'from-user',
        'to-user',
        100,
        'Team allocation',
      );

      expect(prisma.creditTransaction.createMany).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.arrayContaining([
            expect.objectContaining({ description: 'Team allocation' }),
          ]),
        }),
      );
    });
  });

  describe('resetCredits', () => {
    it('should reset credits to specified amount', async () => {
      prisma.user.update.mockResolvedValue({ credits: 50000 });
      prisma.creditTransaction.create.mockResolvedValue({});

      const result = await service.resetCredits('user-1', 50000);

      expect(result).toBe(50000);
      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'user-1' },
          data: { credits: 50000 },
        }),
      );
      expect(prisma.creditTransaction.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            type: CreditTransactionType.SUBSCRIPTION_RESET,
          }),
        }),
      );
    });
  });

  describe('getTransactionHistory', () => {
    it('should return paginated transactions', async () => {
      const mockTransactions = [{ id: 'tx-1' }, { id: 'tx-2' }];
      prisma.creditTransaction.findMany.mockResolvedValue(mockTransactions);
      prisma.creditTransaction.count.mockResolvedValue(25);

      const result = await service.getTransactionHistory('user-1', 2, 10);

      expect(result).toEqual({
        transactions: mockTransactions,
        total: 25,
        page: 2,
        totalPages: 3,
      });
      expect(prisma.creditTransaction.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'user-1' },
          skip: 10,
          take: 10,
        }),
      );
    });

    it('should use default pagination values', async () => {
      prisma.creditTransaction.findMany.mockResolvedValue([]);
      prisma.creditTransaction.count.mockResolvedValue(0);

      const result = await service.getTransactionHistory('user-1');

      expect(result).toEqual({
        transactions: [],
        total: 0,
        page: 1,
        totalPages: 0,
      });
      expect(prisma.creditTransaction.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 0, take: 20 }),
      );
    });
  });
});
