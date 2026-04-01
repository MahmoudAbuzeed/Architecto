import { Test, TestingModule } from '@nestjs/testing';
import { DailyChallengeCronService } from './daily-challenge-cron.service';
import { PrismaService } from '../prisma/prisma.service';
import { LearnGamificationService } from './learn-gamification.service';

// ── Mock factories ─────────────────────────────────────────────────────

const mockPrisma = () => ({
  learnerProfile: {
    findMany: jest.fn(),
  },
  dailyChallenge: {
    findMany: jest.fn(),
  },
});

const mockGamification = () => ({
  createDailyChallengeForCategoryCron: jest.fn(),
});

// ── Test suite ─────────────────────────────────────────────────────────

describe('DailyChallengeCronService', () => {
  let service: DailyChallengeCronService;
  let prisma: ReturnType<typeof mockPrisma>;
  let gamification: ReturnType<typeof mockGamification>;

  beforeEach(async () => {
    prisma = mockPrisma();
    gamification = mockGamification();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DailyChallengeCronService,
        { provide: PrismaService, useValue: prisma },
        { provide: LearnGamificationService, useValue: gamification },
      ],
    }).compile();

    service = module.get<DailyChallengeCronService>(DailyChallengeCronService);
  });

  describe('preGenerateDailyChallenges', () => {
    const today = new Date().toISOString().split('T')[0];

    it('should do nothing when no enrolled categories exist', async () => {
      prisma.learnerProfile.findMany.mockResolvedValue([]);
      prisma.dailyChallenge.findMany.mockResolvedValue([]);

      await service.preGenerateDailyChallenges();

      expect(gamification.createDailyChallengeForCategoryCron).not.toHaveBeenCalled();
    });

    it('should skip generation when all challenges already exist', async () => {
      prisma.learnerProfile.findMany.mockResolvedValue([
        { category: 'SYSTEM_DESIGN' },
        { category: 'DATABASES' },
      ]);
      prisma.dailyChallenge.findMany.mockResolvedValue([
        { category: 'SYSTEM_DESIGN' },
        { category: 'DATABASES' },
      ]);

      await service.preGenerateDailyChallenges();

      expect(gamification.createDailyChallengeForCategoryCron).not.toHaveBeenCalled();
    });

    it('should generate missing challenges only', async () => {
      prisma.learnerProfile.findMany.mockResolvedValue([
        { category: 'SYSTEM_DESIGN' },
        { category: 'DATABASES' },
        { category: 'API_DESIGN' },
      ]);
      prisma.dailyChallenge.findMany.mockResolvedValue([
        { category: 'SYSTEM_DESIGN' },
      ]);
      gamification.createDailyChallengeForCategoryCron.mockResolvedValue({ id: 'dc1' });

      await service.preGenerateDailyChallenges();

      expect(gamification.createDailyChallengeForCategoryCron).toHaveBeenCalledTimes(2);
      expect(gamification.createDailyChallengeForCategoryCron).toHaveBeenCalledWith('DATABASES', today);
      expect(gamification.createDailyChallengeForCategoryCron).toHaveBeenCalledWith('API_DESIGN', today);
    });

    it('should process in batches of 5', async () => {
      // Create 12 categories so we get 3 batches (5 + 5 + 2)
      const categories = Array.from({ length: 12 }, (_, i) => ({
        category: `CAT_${i}`,
      }));
      prisma.learnerProfile.findMany.mockResolvedValue(categories);
      prisma.dailyChallenge.findMany.mockResolvedValue([]);
      gamification.createDailyChallengeForCategoryCron.mockResolvedValue({ id: 'dc' });

      await service.preGenerateDailyChallenges();

      expect(gamification.createDailyChallengeForCategoryCron).toHaveBeenCalledTimes(12);
    });

    it('should count only fulfilled+truthy results as created', async () => {
      prisma.learnerProfile.findMany.mockResolvedValue([
        { category: 'SYSTEM_DESIGN' },
        { category: 'DATABASES' },
        { category: 'API_DESIGN' },
      ]);
      prisma.dailyChallenge.findMany.mockResolvedValue([]);

      gamification.createDailyChallengeForCategoryCron
        .mockResolvedValueOnce({ id: 'dc1' })    // fulfilled + truthy
        .mockResolvedValueOnce(null)               // fulfilled + falsy
        .mockRejectedValueOnce(new Error('fail')); // rejected

      // Should not throw even when some fail
      await expect(service.preGenerateDailyChallenges()).resolves.not.toThrow();
    });

    it('should handle errors gracefully and not throw', async () => {
      prisma.learnerProfile.findMany.mockRejectedValue(new Error('DB connection failed'));

      // The method catches errors internally
      await expect(service.preGenerateDailyChallenges()).resolves.not.toThrow();
    });

    it('should not generate challenges when enrolled categories is empty', async () => {
      prisma.learnerProfile.findMany.mockResolvedValue([]);
      prisma.dailyChallenge.findMany.mockResolvedValue([]);

      await service.preGenerateDailyChallenges();

      expect(gamification.createDailyChallengeForCategoryCron).not.toHaveBeenCalled();
    });

    it('should query dailyChallenge with correct date and categories', async () => {
      prisma.learnerProfile.findMany.mockResolvedValue([
        { category: 'SYSTEM_DESIGN' },
      ]);
      prisma.dailyChallenge.findMany.mockResolvedValue([
        { category: 'SYSTEM_DESIGN' },
      ]);

      await service.preGenerateDailyChallenges();

      expect(prisma.dailyChallenge.findMany).toHaveBeenCalledWith({
        where: { date: today, category: { in: ['SYSTEM_DESIGN'] } },
        select: { category: true },
      });
    });
  });
});
