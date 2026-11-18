import { Test, TestingModule } from '@nestjs/testing';
import {
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreditsService } from '../credits/credits.service';
import { AuditService } from '../audit/audit.service';
import { MailService } from '../mail/mail.service';
import { SubscriptionService } from '../subscription/subscription.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { CreditTransactionType } from '@prisma/client';

// Mock learn-prompts to avoid importing the full config
jest.mock('../learn/learn-prompts', () => ({
  CATEGORY_META: {
    'system-design': { name: 'System Design' },
    databases: { name: 'Databases' },
  },
  CATEGORY_BRANCHES: [
    { label: 'Core', categories: ['system-design', 'databases'] },
  ],
}));

describe('AdminService', () => {
  let service: AdminService;
  let prisma: Record<string, any>;
  let creditsService: { addCredits: jest.Mock };
  let auditService: { log: jest.Mock };
  let mailService: Record<string, jest.Mock>;
  let subscriptionService: { grantPurchasedProDays: jest.Mock };
  let planLimitService: { isDegraded: jest.Mock };

  beforeEach(async () => {
    prisma = {
      user: {
        count: jest.fn().mockResolvedValue(0),
        findMany: jest.fn().mockResolvedValue([]),
        findUnique: jest.fn(),
        update: jest.fn(),
        create: jest.fn(),
        aggregate: jest
          .fn()
          .mockResolvedValue({ _sum: { totalCreditsUsed: 0 } }),
      },
      subscription: {
        groupBy: jest.fn().mockResolvedValue([]),
        findMany: jest.fn().mockResolvedValue([]),
        findUnique: jest.fn(),
        update: jest.fn(),
        create: jest.fn(),
        count: jest.fn().mockResolvedValue(0),
        upsert: jest.fn(),
      },
      designSession: {
        count: jest.fn().mockResolvedValue(0),
        findMany: jest.fn().mockResolvedValue([]),
        groupBy: jest.fn().mockResolvedValue([]),
      },
      interviewResult: {
        count: jest.fn().mockResolvedValue(0),
        findMany: jest.fn().mockResolvedValue([]),
      },
      creditTransaction: {
        findMany: jest.fn().mockResolvedValue([]),
        create: jest.fn(),
      },
      template: {
        findMany: jest.fn().mockResolvedValue([]),
        update: jest.fn(),
      },
      interviewQuestion: {
        findMany: jest.fn().mockResolvedValue([]),
        update: jest.fn(),
      },
      publishedDesign: {
        findMany: jest.fn().mockResolvedValue([]),
        count: jest.fn().mockResolvedValue(0),
        delete: jest.fn(),
      },
      learnTopic: {
        findMany: jest.fn().mockResolvedValue([]),
        count: jest.fn().mockResolvedValue(0),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      categoryConfig: {
        findMany: jest.fn().mockResolvedValue([]),
        upsert: jest.fn(),
      },
      learnerProfile: {
        findMany: jest.fn().mockResolvedValue([]),
      },
      enterpriseAccount: {
        findMany: jest.fn().mockResolvedValue([]),
        findUnique: jest.fn(),
        count: jest.fn().mockResolvedValue(0),
        create: jest.fn(),
        update: jest.fn(),
      },
      contactInquiry: {
        update: jest.fn(),
      },
      team: {
        create: jest.fn(),
      },
      teamMember: {
        create: jest.fn(),
      },
      apiKey: {},
    };

    creditsService = {
      addCredits: jest.fn().mockResolvedValue(1000),
    };

    auditService = {
      log: jest.fn().mockResolvedValue(null),
    };

    mailService = {
      sendSubscriptionActivatedEmail: jest.fn().mockResolvedValue(undefined),
      sendCreditsGrantedEmail: jest.fn().mockResolvedValue(undefined),
      sendVerificationEmail: jest.fn().mockResolvedValue(undefined),
    };

    subscriptionService = {
      grantPurchasedProDays: jest
        .fn()
        .mockResolvedValue({ outcome: 'activated', until: new Date() }),
    };

    planLimitService = {
      isDegraded: jest.fn().mockResolvedValue(false),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        { provide: PrismaService, useValue: prisma },
        { provide: CreditsService, useValue: creditsService },
        { provide: AuditService, useValue: auditService },
        { provide: MailService, useValue: mailService },
        { provide: SubscriptionService, useValue: subscriptionService },
        { provide: PlanLimitService, useValue: planLimitService },
      ],
    }).compile();

    service = module.get<AdminService>(AdminService);
  });

  // ─── getStats ──────────────────────────────────────────────────

  describe('getStats', () => {
    it('should return dashboard statistics', async () => {
      prisma.user.count.mockResolvedValue(100);
      prisma.subscription.groupBy.mockResolvedValue([
        { planSlug: 'pro', status: 'ACTIVE', _count: 5 },
        { planSlug: 'team', status: 'CANCELLED', _count: 2 },
      ]);
      prisma.designSession.count.mockResolvedValue(500);
      prisma.user.aggregate.mockResolvedValue({
        _sum: { totalCreditsUsed: 50000 },
      });
      prisma.interviewResult.count.mockResolvedValue(30);

      const result = await service.getStats();

      expect(result.totalUsers).toBe(100);
      expect(result.activeSubscriptions).toBe(5);
      expect(result.subscriptionsByPlan).toEqual({ pro: 5 });
      expect(result.totalSessions).toBe(500);
      expect(result.totalCreditsUsed).toBe(50000);
      expect(result.totalInterviews).toBe(30);
    });

    it('should return 0 for totalCreditsUsed when sum is null', async () => {
      prisma.user.aggregate.mockResolvedValue({
        _sum: { totalCreditsUsed: null },
      });

      const result = await service.getStats();

      expect(result.totalCreditsUsed).toBe(0);
    });
  });

  // ─── getUsers ──────────────────────────────────────────────────

  describe('getUsers', () => {
    it('should return paginated users', async () => {
      const users = [{ id: 'u1', email: 'a@b.com' }];
      prisma.user.findMany.mockResolvedValue(users);
      prisma.user.count.mockResolvedValue(1);

      const result = await service.getUsers({ page: 1, limit: 20 });

      expect(result.users).toEqual(users);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.totalPages).toBe(1);
    });

    it('should apply search filter on email and name', async () => {
      prisma.user.findMany.mockResolvedValue([]);
      prisma.user.count.mockResolvedValue(0);

      await service.getUsers({ search: 'john' });

      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            OR: [
              { email: { contains: 'john', mode: 'insensitive' } },
              { name: { contains: 'john', mode: 'insensitive' } },
            ],
          },
        }),
      );
    });

    it('should filter free users (no subscription)', async () => {
      prisma.user.findMany.mockResolvedValue([]);
      prisma.user.count.mockResolvedValue(0);

      await service.getUsers({ planFilter: 'free' });

      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { subscription: { is: null } },
        }),
      );
    });

    it('should filter by plan slug', async () => {
      prisma.user.findMany.mockResolvedValue([]);
      prisma.user.count.mockResolvedValue(0);

      await service.getUsers({ planFilter: 'pro' });

      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { subscription: { is: { planSlug: 'pro' } } },
        }),
      );
    });
  });

  // ─── getUserDetail ─────────────────────────────────────────────

  describe('getUserDetail', () => {
    it('should return user details with related data', async () => {
      const user = {
        id: 'u1',
        email: 'a@b.com',
        name: 'Test',
        credits: 100,
        _count: {
          sessions: 5,
          interviewResults: 2,
          publishedDesigns: 1,
          creditTransactions: 10,
        },
      };
      prisma.user.findUnique.mockResolvedValue(user);
      prisma.learnerProfile.findMany.mockResolvedValue([]);
      prisma.designSession.findMany.mockResolvedValue([]);
      prisma.creditTransaction.findMany.mockResolvedValue([]);
      prisma.interviewResult.findMany.mockResolvedValue([]);

      const result = await service.getUserDetail('u1');

      expect(result.id).toBe('u1');
      expect(result).toHaveProperty('learnerProfiles');
      expect(result).toHaveProperty('recentSessions');
      expect(result).toHaveProperty('recentTransactions');
      expect(result).toHaveProperty('interviewResults');
    });

    it('should throw NotFoundException when user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.getUserDetail('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw InternalServerErrorException on unexpected error', async () => {
      prisma.user.findUnique.mockRejectedValue(new Error('DB connection lost'));

      await expect(service.getUserDetail('u1')).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  // ─── updateUserSubscription ────────────────────────────────────

  describe('updateUserSubscription', () => {
    it('should update existing subscription', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'Test',
      });
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        userId: 'u1',
      });
      prisma.subscription.update.mockResolvedValue({
        id: 'sub-1',
        planSlug: 'pro',
      });
      prisma.user.update.mockResolvedValue({});

      const result = await service.updateUserSubscription('u1', 'pro');

      expect(result.planSlug).toBe('pro');
      expect(prisma.subscription.update).toHaveBeenCalled();
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'u1' },
        data: { credits: 1_430_000 },
      });
    });

    it('re-stamps a time-boxed (referral-) row as admin-managed so the cron cannot expire the grant', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'T',
      });
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        userId: 'u1',
        status: 'ACTIVE',
        providerSubscriptionId: 'referral-abc',
      });
      prisma.subscription.update.mockResolvedValue({
        id: 'sub-1',
        planSlug: 'pro-plus',
      });
      prisma.user.update.mockResolvedValue({});

      await service.updateUserSubscription('u1', 'pro-plus');

      const data = prisma.subscription.update.mock.calls[0][0].data;
      expect(data.planSlug).toBe('pro-plus');
      expect(data.providerSubscriptionId).toMatch(/^admin-/);
      expect(data.providerCustomerId).toBe('admin-cust-u1');
    });

    it('keeps the ID of a live processor subscription', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'T',
      });
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        userId: 'u1',
        status: 'ACTIVE',
        providerSubscriptionId: '123456',
      });
      prisma.subscription.update.mockResolvedValue({
        id: 'sub-1',
        planSlug: 'pro-plus',
      });
      prisma.user.update.mockResolvedValue({});

      await service.updateUserSubscription('u1', 'pro-plus');

      const data = prisma.subscription.update.mock.calls[0][0].data;
      expect(data.providerSubscriptionId).toBeUndefined();
    });

    it('re-stamps an enterprise (ent_) row when moving it to a self-serve plan', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'T',
      });
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        userId: 'u1',
        planSlug: 'enterprise',
        status: 'ACTIVE',
        providerSubscriptionId: 'ent_member_1713052800000',
      });
      prisma.subscription.update.mockResolvedValue({
        id: 'sub-1',
        planSlug: 'free',
      });
      prisma.user.update.mockResolvedValue({});

      await service.updateUserSubscription('u1', 'free');

      const data = prisma.subscription.update.mock.calls[0][0].data;
      expect(data.planSlug).toBe('free');
      expect(data.providerSubscriptionId).toMatch(/^admin-/);
      expect(data.providerCustomerId).toBe('admin-cust-u1');
    });

    it('does not send the "plan activated" email when moving a user to Free', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'T',
      });
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        userId: 'u1',
        status: 'ACTIVE',
        providerSubscriptionId: 'admin-abc',
      });
      prisma.subscription.update.mockResolvedValue({
        id: 'sub-1',
        planSlug: 'free',
      });
      prisma.user.update.mockResolvedValue({});

      await service.updateUserSubscription('u1', 'free');

      expect(mailService.sendSubscriptionActivatedEmail).not.toHaveBeenCalled();
    });

    it('re-stamps a lapsed processor subscription as admin-managed', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'T',
      });
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        userId: 'u1',
        status: 'EXPIRED',
        providerSubscriptionId: '123456',
      });
      prisma.subscription.update.mockResolvedValue({
        id: 'sub-1',
        planSlug: 'pro',
      });
      prisma.user.update.mockResolvedValue({});

      await service.updateUserSubscription('u1', 'pro');

      const data = prisma.subscription.update.mock.calls[0][0].data;
      expect(data.providerSubscriptionId).toMatch(/^admin-/);
    });

    it('should create new subscription when none exists', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'Test',
      });
      prisma.subscription.findUnique.mockResolvedValue(null);
      prisma.subscription.create.mockResolvedValue({
        id: 'sub-new',
        planSlug: 'pro-plus',
      });
      prisma.user.update.mockResolvedValue({});

      const result = await service.updateUserSubscription('u1', 'pro-plus');

      expect(result.planSlug).toBe('pro-plus');
      expect(prisma.subscription.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.updateUserSubscription('nonexistent', 'pro'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException for invalid plan slug', async () => {
      await expect(
        service.updateUserSubscription('u1', 'invalid-plan'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when planSlug is empty', async () => {
      await expect(service.updateUserSubscription('u1', '')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should send subscription activated email', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'Test',
      });
      prisma.subscription.findUnique.mockResolvedValue(null);
      prisma.subscription.create.mockResolvedValue({
        id: 'sub-1',
        planSlug: 'pro',
      });
      prisma.user.update.mockResolvedValue({});

      await service.updateUserSubscription('u1', 'pro');

      expect(mailService.sendSubscriptionActivatedEmail).toHaveBeenCalledWith(
        'a@b.com',
        'Test',
        'Pro',
      );
    });

    it('should log audit event', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'Test',
      });
      prisma.subscription.findUnique.mockResolvedValue(null);
      prisma.subscription.create.mockResolvedValue({
        id: 'sub-1',
        planSlug: 'free',
      });
      prisma.user.update.mockResolvedValue({});

      await service.updateUserSubscription('u1', 'free');

      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'admin.update_subscription',
          resource: 'user',
          resourceId: 'u1',
        }),
      );
    });

    it('grants free plan zero internal credits (creditless)', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'Test',
      });
      prisma.subscription.findUnique.mockResolvedValue({
        id: 'sub-1',
        userId: 'u1',
      });
      prisma.subscription.update.mockResolvedValue({
        id: 'sub-1',
        planSlug: 'free',
      });
      prisma.user.update.mockResolvedValue({});

      await service.updateUserSubscription('u1', 'free');

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'u1' },
        data: { credits: 0 },
      });
    });
  });

  // ─── grantProDays ──────────────────────────────────────────────

  describe('grantProDays', () => {
    it('grants Pro days via SubscriptionService and audits it', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'Test',
      });

      const result = await service.grantProDays('u1', 7, 'goodwill');

      expect(subscriptionService.grantPurchasedProDays).toHaveBeenCalledWith(
        'u1',
        7,
      );
      expect(result).toEqual(
        expect.objectContaining({
          userId: 'u1',
          days: 7,
          outcome: 'activated',
        }),
      );
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'admin.grant_pro_days',
          resourceId: 'u1',
        }),
      );
    });

    it('rejects non-positive day counts', async () => {
      await expect(service.grantProDays('u1', 0)).rejects.toThrow(
        BadRequestException,
      );
      expect(subscriptionService.grantPurchasedProDays).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when the user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.grantProDays('nope', 3)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ─── adjustCredits ─────────────────────────────────────────────

  describe('adjustCredits', () => {
    it('should add credits and return new balance', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'Test',
      });
      creditsService.addCredits.mockResolvedValue(1500);

      const result = await service.adjustCredits('u1', 500, 'Bonus');

      expect(result).toEqual({ userId: 'u1', newBalance: 1500, amount: 500 });
      expect(creditsService.addCredits).toHaveBeenCalledWith(
        'u1',
        500,
        CreditTransactionType.ADMIN_ADJUSTMENT,
        'Bonus',
      );
    });

    it('should throw NotFoundException if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.adjustCredits('nonexistent', 100, 'test'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should send email when adding positive credits', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'Test',
      });
      creditsService.addCredits.mockResolvedValue(1000);

      await service.adjustCredits('u1', 500, 'Gift');

      expect(mailService.sendCreditsGrantedEmail).toHaveBeenCalledWith(
        'a@b.com',
        'Test',
        500,
        'Gift',
      );
    });

    it('should not send email when deducting credits', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'Test',
      });
      creditsService.addCredits.mockResolvedValue(500);

      await service.adjustCredits('u1', -100, 'Deduction');

      expect(mailService.sendCreditsGrantedEmail).not.toHaveBeenCalled();
    });

    it('should use default description when not provided', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'Test',
      });
      creditsService.addCredits.mockResolvedValue(1000);

      await service.adjustCredits('u1', 100, '');

      expect(creditsService.addCredits).toHaveBeenCalledWith(
        'u1',
        100,
        CreditTransactionType.ADMIN_ADJUSTMENT,
        'Admin adjustment: +100 credits',
      );
    });
  });

  // ─── toggleAdmin ───────────────────────────────────────────────

  describe('toggleAdmin', () => {
    it('should toggle admin status', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 'u1' });
      prisma.user.update.mockResolvedValue({
        id: 'u1',
        email: 'a@b.com',
        name: 'Test',
        isAdmin: true,
      });

      const result = await service.toggleAdmin('u1', true);

      expect(result.isAdmin).toBe(true);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'u1' },
        data: { isAdmin: true },
        select: { id: true, email: true, name: true, isAdmin: true },
      });
    });

    it('should throw NotFoundException if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.toggleAdmin('nonexistent', true)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ─── getSubscriptions ──────────────────────────────────────────

  describe('getSubscriptions', () => {
    it('should return paginated subscriptions with MRR', async () => {
      prisma.subscription.findMany.mockResolvedValue([{ id: 'sub-1' }]);
      prisma.subscription.count.mockResolvedValue(1);
      prisma.subscription.groupBy.mockResolvedValue([
        { planSlug: 'pro', _count: { planSlug: 3 } },
      ]);

      const result = await service.getSubscriptions({ page: 1, limit: 20 });

      expect(result.subscriptions).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.estimatedMRR).toBe(87); // 29 * 3
    });

    it('should throw InternalServerErrorException on DB failure', async () => {
      prisma.subscription.findMany.mockRejectedValue(new Error('DB error'));

      await expect(service.getSubscriptions({})).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  // ─── getTemplates / updateTemplate ─────────────────────────────

  describe('getTemplates', () => {
    it('should return all templates', async () => {
      const templates = [{ id: 't1', name: 'Template 1' }];
      prisma.template.findMany.mockResolvedValue(templates);

      const result = await service.getTemplates();

      expect(result).toEqual(templates);
    });
  });

  describe('updateTemplate', () => {
    it('should update template properties', async () => {
      prisma.template.update.mockResolvedValue({ id: 't1', isPublic: true });

      const result = await service.updateTemplate('t1', { isPublic: true });

      expect(result.isPublic).toBe(true);
      expect(prisma.template.update).toHaveBeenCalledWith({
        where: { id: 't1' },
        data: { isPublic: true },
      });
    });
  });

  // ─── getQuestions / updateQuestion ─────────────────────────────

  describe('getQuestions', () => {
    it('should return all interview questions', async () => {
      prisma.interviewQuestion.findMany.mockResolvedValue([{ id: 'q1' }]);

      const result = await service.getQuestions();

      expect(result).toHaveLength(1);
    });
  });

  describe('updateQuestion', () => {
    it('should update question properties', async () => {
      prisma.interviewQuestion.update.mockResolvedValue({
        id: 'q1',
        isActive: false,
      });

      const result = await service.updateQuestion('q1', { isActive: false });

      expect(result.isActive).toBe(false);
    });
  });

  // ─── Gallery ───────────────────────────────────────────────────

  describe('getGallery', () => {
    it('should return paginated gallery designs', async () => {
      prisma.publishedDesign.findMany.mockResolvedValue([{ id: 'd1' }]);
      prisma.publishedDesign.count.mockResolvedValue(1);

      const result = await service.getGallery({ page: 1, limit: 20 });

      expect(result.designs).toHaveLength(1);
      expect(result.totalPages).toBe(1);
    });
  });

  describe('deleteGalleryDesign', () => {
    it('should delete a gallery design', async () => {
      prisma.publishedDesign.delete.mockResolvedValue({ id: 'd1' });

      const result = await service.deleteGalleryDesign('d1');

      expect(result.id).toBe('d1');
      expect(prisma.publishedDesign.delete).toHaveBeenCalledWith({
        where: { id: 'd1' },
      });
    });
  });

  // ─── Learn Topics ──────────────────────────────────────────────

  describe('getLearnTopics', () => {
    it('should return paginated topics with filters', async () => {
      prisma.learnTopic.findMany.mockResolvedValue([{ id: 'topic-1' }]);
      prisma.learnTopic.count.mockResolvedValue(1);

      const result = await service.getLearnTopics({
        category: 'databases',
        level: 'beginner',
      });

      expect(result.topics).toHaveLength(1);
      expect(prisma.learnTopic.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { category: 'databases', level: 'beginner' },
        }),
      );
    });
  });

  describe('createLearnTopic', () => {
    it('should create a new learn topic', async () => {
      const data = {
        slug: 'new-topic',
        title: 'New Topic',
        description: 'A new topic',
        category: 'databases',
        level: 'beginner',
        order: 1,
        estimatedMinutes: 30,
        learningObjectives: ['Learn X'],
      };
      prisma.learnTopic.create.mockResolvedValue({ id: 'topic-new', ...data });

      const result = await service.createLearnTopic(data);

      expect(result.slug).toBe('new-topic');
    });
  });

  describe('updateLearnTopic', () => {
    it('should update topic with provided fields only', async () => {
      prisma.learnTopic.update.mockResolvedValue({
        id: 't1',
        title: 'Updated',
      });

      await service.updateLearnTopic('t1', { title: 'Updated' });

      expect(prisma.learnTopic.update).toHaveBeenCalledWith({
        where: { id: 't1' },
        data: { title: 'Updated' },
      });
    });

    it('should not include undefined fields in update', async () => {
      prisma.learnTopic.update.mockResolvedValue({ id: 't1' });

      await service.updateLearnTopic('t1', {});

      expect(prisma.learnTopic.update).toHaveBeenCalledWith({
        where: { id: 't1' },
        data: {},
      });
    });
  });

  describe('deleteLearnTopic', () => {
    it('should delete a learn topic', async () => {
      prisma.learnTopic.delete.mockResolvedValue({ id: 't1' });

      await service.deleteLearnTopic('t1');

      expect(prisma.learnTopic.delete).toHaveBeenCalledWith({
        where: { id: 't1' },
      });
    });
  });

  // ─── Category Config ──────────────────────────────────────────

  describe('getCategoryConfigs', () => {
    it('should merge DB configs with CATEGORY_META', async () => {
      prisma.categoryConfig.findMany.mockResolvedValue([
        { slug: 'system-design', isHidden: true, isFree: true, sortOrder: 1 },
      ]);

      const result = await service.getCategoryConfigs();

      expect(result).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            slug: 'system-design',
            name: 'System Design',
            branch: 'Core',
            isHidden: true,
            isFree: true,
            sortOrder: 1,
          }),
          expect.objectContaining({
            slug: 'databases',
            name: 'Databases',
            branch: 'Core',
            isHidden: false,
            isFree: null,
            sortOrder: null,
          }),
        ]),
      );
    });
  });

  describe('updateCategoryConfig', () => {
    it('should upsert a category config', async () => {
      const config = { slug: 'databases', isHidden: true };
      prisma.categoryConfig.upsert.mockResolvedValue(config);

      const result = await service.updateCategoryConfig('databases', {
        isHidden: true,
      });

      expect(result).toEqual(config);
      expect(prisma.categoryConfig.upsert).toHaveBeenCalledWith({
        where: { slug: 'databases' },
        create: { slug: 'databases', isHidden: true },
        update: { isHidden: true },
      });
    });
  });

  // ─── Enterprise ────────────────────────────────────────────────

  describe('listEnterprises', () => {
    it('should return paginated enterprise accounts', async () => {
      prisma.enterpriseAccount.findMany.mockResolvedValue([{ id: 'ent-1' }]);
      prisma.enterpriseAccount.count.mockResolvedValue(1);

      const result = await service.listEnterprises({ page: 1, limit: 20 });

      expect(result.items).toHaveLength(1);
      expect(result.totalPages).toBe(1);
    });

    it('should apply status filter', async () => {
      prisma.enterpriseAccount.findMany.mockResolvedValue([]);
      prisma.enterpriseAccount.count.mockResolvedValue(0);

      await service.listEnterprises({ status: 'active' });

      expect(prisma.enterpriseAccount.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: 'active' },
        }),
      );
    });
  });

  describe('getEnterprise', () => {
    it('should return enterprise details', async () => {
      prisma.enterpriseAccount.findUnique.mockResolvedValue({
        id: 'ent-1',
        name: 'Acme',
      });

      const result = await service.getEnterprise('ent-1');

      expect(result.name).toBe('Acme');
    });

    it('should throw NotFoundException if enterprise not found', async () => {
      prisma.enterpriseAccount.findUnique.mockResolvedValue(null);

      await expect(service.getEnterprise('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getEnterpriseUsage', () => {
    it('should throw NotFoundException if enterprise not found', async () => {
      prisma.enterpriseAccount.findUnique.mockResolvedValue(null);

      await expect(service.getEnterpriseUsage('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should return empty usage when no team is linked', async () => {
      prisma.enterpriseAccount.findUnique.mockResolvedValue({
        id: 'ent-1',
        team: null,
      });

      const result = await service.getEnterpriseUsage('ent-1');

      expect(result).toEqual({
        totalSessions: 0,
        totalInterviews: 0,
        totalCreditsUsed: 0,
        perMember: [],
      });
    });
  });

  describe('updateEnterprise', () => {
    it('should update enterprise fields', async () => {
      prisma.enterpriseAccount.findUnique.mockResolvedValue({
        id: 'ent-1',
        maxSeats: 10,
        creditsPerSeat: 1000,
      });
      prisma.enterpriseAccount.update.mockResolvedValue({
        id: 'ent-1',
        name: 'New Name',
      });

      const result = await service.updateEnterprise('ent-1', {
        name: 'New Name',
      });

      expect(result.name).toBe('New Name');
    });

    it('should recalculate totalCredits when creditsPerSeat changes', async () => {
      prisma.enterpriseAccount.findUnique.mockResolvedValue({
        id: 'ent-1',
        maxSeats: 10,
        creditsPerSeat: 1000,
      });
      prisma.enterpriseAccount.update.mockResolvedValue({ id: 'ent-1' });

      await service.updateEnterprise('ent-1', { creditsPerSeat: 2000 });

      expect(prisma.enterpriseAccount.update).toHaveBeenCalledWith({
        where: { id: 'ent-1' },
        data: expect.objectContaining({
          creditsPerSeat: 2000,
          totalCredits: 20000, // 10 * 2000
        }),
      });
    });

    it('should recalculate totalCredits when maxSeats changes', async () => {
      prisma.enterpriseAccount.findUnique.mockResolvedValue({
        id: 'ent-1',
        maxSeats: 10,
        creditsPerSeat: 1000,
      });
      prisma.enterpriseAccount.update.mockResolvedValue({ id: 'ent-1' });

      await service.updateEnterprise('ent-1', { maxSeats: 20 });

      expect(prisma.enterpriseAccount.update).toHaveBeenCalledWith({
        where: { id: 'ent-1' },
        data: expect.objectContaining({
          maxSeats: 20,
          totalCredits: 20000, // 20 * 1000
        }),
      });
    });

    it('should throw NotFoundException if enterprise not found', async () => {
      prisma.enterpriseAccount.findUnique.mockResolvedValue(null);

      await expect(service.updateEnterprise('nonexistent', {})).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ─── toggleBan ─────────────────────────────────────────────────

  describe('toggleBan', () => {
    it('should ban a user with reason', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        name: 'Test',
        email: 'a@b.com',
        isAdmin: false,
      });
      prisma.user.update.mockResolvedValue({
        id: 'u1',
        isBanned: true,
        banReason: 'spam',
        bannedAt: new Date(),
      });

      const result = await service.toggleBan('u1', true, 'spam');

      expect(result.isBanned).toBe(true);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'u1' },
        data: {
          isBanned: true,
          banReason: 'spam',
          bannedAt: expect.any(Date),
        },
        select: { id: true, isBanned: true, banReason: true, bannedAt: true },
      });
    });

    it('should unban a user', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        name: 'Test',
        email: 'a@b.com',
        isAdmin: false,
      });
      prisma.user.update.mockResolvedValue({
        id: 'u1',
        isBanned: false,
        banReason: null,
        bannedAt: null,
      });

      const result = await service.toggleBan('u1', false);

      expect(result.isBanned).toBe(false);
      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            isBanned: false,
            banReason: null,
            bannedAt: null,
          }),
        }),
      );
    });

    it('should throw NotFoundException if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.toggleBan('nonexistent', true)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException when trying to ban an admin', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        name: 'Admin',
        email: 'admin@b.com',
        isAdmin: true,
      });

      await expect(service.toggleBan('u1', true)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  // ─── bulkAdjustCredits ─────────────────────────────────────────

  describe('bulkAdjustCredits', () => {
    it('should adjust credits for multiple users', async () => {
      prisma.user.update.mockResolvedValue({});
      prisma.creditTransaction.create.mockResolvedValue({});

      const result = await service.bulkAdjustCredits(
        ['u1', 'u2'],
        100,
        'Bulk bonus',
      );

      expect(result.updated).toBe(2);
      expect(prisma.user.update).toHaveBeenCalledTimes(2);
      expect(prisma.creditTransaction.create).toHaveBeenCalledTimes(2);
    });

    it('should skip non-existent users without failing', async () => {
      prisma.user.update
        .mockResolvedValueOnce({})
        .mockRejectedValueOnce(new Error('Not found'));
      prisma.creditTransaction.create.mockResolvedValue({});

      const result = await service.bulkAdjustCredits(['u1', 'u2'], 100, 'test');

      expect(result.updated).toBe(1);
    });
  });

  // ─── adjustEnterpriseCredits ───────────────────────────────────

  describe('adjustEnterpriseCredits', () => {
    it('should throw NotFoundException when enterprise not found', async () => {
      prisma.enterpriseAccount.findUnique.mockResolvedValue(null);

      await expect(
        service.adjustEnterpriseCredits('nonexistent', {
          amount: 100,
          description: 'test',
          applyToAll: true,
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when no team is linked', async () => {
      prisma.enterpriseAccount.findUnique.mockResolvedValue({
        id: 'ent-1',
        team: null,
      });

      await expect(
        service.adjustEnterpriseCredits('ent-1', {
          amount: 100,
          description: 'test',
          applyToAll: true,
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─── getAICost ─────────────────────────────────────────────────

  describe('getAICost', () => {
    it('should return AI cost analysis', async () => {
      prisma.creditTransaction.findMany.mockResolvedValue([]);
      prisma.subscription.findMany.mockResolvedValue([]);

      const result = await service.getAICost({});

      expect(result).toHaveProperty('totalInputTokens', 0);
      expect(result).toHaveProperty('totalOutputTokens', 0);
      expect(result).toHaveProperty('totalEstimatedCost', 0);
      expect(result).toHaveProperty('byModel');
      expect(result).toHaveProperty('totalRevenue', 0);
    });

    it('should calculate cost from transactions', async () => {
      prisma.creditTransaction.findMany.mockResolvedValue([
        {
          amount: -100,
          metadata: {
            inputTokens: 1000,
            outputTokens: 500,
            model: 'claude-sonnet-4-6',
          },
        },
      ]);
      prisma.subscription.findMany.mockResolvedValue([{ planSlug: 'pro' }]);

      const result = await service.getAICost({});

      expect(result.totalInputTokens).toBe(1000);
      expect(result.totalOutputTokens).toBe(500);
      expect(result.totalCreditsUsed).toBe(100);
      expect(result.totalRevenue).toBe(19);
      expect(result.transactionCount).toBe(1);
    });
  });

  // ─── getActivity ───────────────────────────────────────────────

  describe('getActivity', () => {
    it('should return merged and sorted activities', async () => {
      const now = new Date();
      const earlier = new Date(now.getTime() - 10000);

      prisma.user.findMany.mockResolvedValue([{ id: 'u1', createdAt: now }]);
      prisma.designSession.findMany.mockResolvedValue([
        { id: 's1', createdAt: earlier },
      ]);
      prisma.subscription.findMany.mockResolvedValue([]);
      prisma.interviewResult.findMany.mockResolvedValue([]);

      const result = await service.getActivity({ page: 1, limit: 50 });

      expect(result.activities.length).toBe(2);
      expect(result.activities[0].type).toBe('signup');
      expect(result.activities[1].type).toBe('session');
    });
  });
});
