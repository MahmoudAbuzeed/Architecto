import { Test, TestingModule } from '@nestjs/testing';
import { LearnService } from './learn.service';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { LearnGamificationService } from './learn-gamification.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { MailService } from '../mail/mail.service';
import { LearnerLevel, LearnCategory, SessionMode } from '@prisma/client';
import { LearnScheduleService } from '../learn-schedule/learn-schedule.service';
import { LearnCacheService } from './learn-cache.service';
import { LearnCertificateService } from './learn-certificate.service';
import { StudyBuddyService } from './study-buddy.service';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';
import { BadRequestException } from '@nestjs/common';

describe('LearnService', () => {
  let service: LearnService;
  let prisma: jest.Mocked<any>;
  let aiService: jest.Mocked<any>;
  let creditsService: jest.Mocked<any>;
  let gamification: jest.Mocked<any>;
  let planLimitService: jest.Mocked<any>;
  let mailService: jest.Mocked<any>;

  const mockUserId = 'user-123';
  const mockCategory = 'SYSTEM_DESIGN';

  const mockProfile = {
    id: 'profile-1',
    userId: mockUserId,
    category: LearnCategory.SYSTEM_DESIGN,
    level: LearnerLevel.BEGINNER,
    assessmentCompleted: false,
    assessmentSummary: null,
    completedTopics: [],
    customTopicOrder: [],
    currentTopicSlug: null,
    xp: 0,
    deepDiveCompletedTopics: [],
  };

  const mockTopics = [
    {
      id: 'topic-1',
      slug: 'intro-to-system-design',
      title: 'Introduction to System Design',
      description: 'Learn the basics of system design',
      level: 'BEGINNER',
      order: 1,
      estimatedMinutes: 30,
      learningObjectives: ['Understand system design basics'],
      category: 'SYSTEM_DESIGN',
      isActive: true,
    },
    {
      id: 'topic-2',
      slug: 'scalability-fundamentals',
      title: 'Scalability Fundamentals',
      description: 'Learn about horizontal and vertical scaling',
      level: 'BEGINNER',
      order: 2,
      estimatedMinutes: 45,
      learningObjectives: ['Understand scaling strategies'],
      category: 'SYSTEM_DESIGN',
      isActive: true,
    },
    {
      id: 'topic-3',
      slug: 'advanced-distributed',
      title: 'Advanced Distributed Systems',
      description: 'Deep dive into distributed systems',
      level: 'ADVANCED',
      order: 3,
      estimatedMinutes: 60,
      learningObjectives: ['Understand consensus algorithms'],
      category: 'SYSTEM_DESIGN',
      isActive: true,
    },
  ];

  beforeEach(async () => {
    prisma = {
      learnerProfile: {
        upsert: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      learnTopic: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
      },
      designSession: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
      },
      message: {
        create: jest.fn(),
      },
      user: {
        findUnique: jest.fn().mockResolvedValue({
          primaryTrack: 'SYSTEM_DESIGN',
          additionalTracks: [],
        }),
      },
      generatedTopic: {
        findMany: jest.fn().mockResolvedValue([]),
        findUnique: jest.fn().mockResolvedValue(null),
        findFirst: jest.fn().mockResolvedValue(null),
        count: jest.fn().mockResolvedValue(0),
        create: jest.fn(),
      },
      certificate: {
        findMany: jest.fn(),
      },
      topicMastery: {
        upsert: jest.fn().mockResolvedValue({}),
      },
    };

    aiService = {
      generateText: jest.fn(),
      chatWithCustomPrompt: jest.fn(),
    };

    creditsService = {
      checkBalance: jest.fn().mockResolvedValue(true),
      deductCredits: jest.fn().mockResolvedValue(undefined),
    };

    gamification = {
      updateStreak: jest.fn().mockResolvedValue(undefined),
      tickGlobalStreak: jest.fn().mockResolvedValue(undefined),
      refreshLeaderboard: jest.fn().mockResolvedValue(undefined),
      checkAchievements: jest.fn().mockResolvedValue(undefined),
    };

    planLimitService = {
      getUserPlan: jest.fn().mockResolvedValue({ price: 0, slug: 'free' }),
      getLearnModelTier: jest.fn().mockResolvedValue('standard'),
      hasUsedFreeTopic: jest.fn().mockResolvedValue(false),
      claimFreeTaste: jest.fn().mockResolvedValue(undefined),
      releaseFreeTaste: jest.fn().mockResolvedValue(undefined),
      isFreeTopicLocked: jest.fn().mockResolvedValue(false),
    };

    mailService = {
      sendFeedbackEmail: jest.fn().mockResolvedValue(undefined),
    };

    const learnSchedule = {
      generateForUser: jest.fn().mockResolvedValue(undefined),
      getUpcoming: jest.fn().mockResolvedValue([]),
      markCompletedByTopic: jest.fn().mockResolvedValue(undefined),
    };

    const cacheService = {
      resolveContext: jest.fn().mockResolvedValue({ id: 'ctx-mock' }),
      ensureSessionState: jest.fn().mockResolvedValue({}),
      getSessionState: jest.fn().mockResolvedValue(null),
    };

    const certificateService = {
      saveCertificate: jest.fn().mockResolvedValue({}),
      getCertificates: jest.fn().mockResolvedValue([]),
      submitLearnFeedback: jest
        .fn()
        .mockResolvedValue({ ok: true, id: 'fb-1' }),
      canShowFeedback: jest.fn().mockResolvedValue({ canShow: true }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LearnService,
        { provide: PrismaService, useValue: prisma },
        { provide: AiService, useValue: aiService },
        { provide: CreditsService, useValue: creditsService },
        { provide: LearnGamificationService, useValue: gamification },
        { provide: PlanLimitService, useValue: planLimitService },
        { provide: MailService, useValue: mailService },
        { provide: LearnScheduleService, useValue: learnSchedule },
        { provide: LearnCacheService, useValue: cacheService },
        { provide: LearnCertificateService, useValue: certificateService },
        {
          provide: StudyBuddyService,
          useValue: {
            incrementCoopQuest: jest.fn().mockResolvedValue(undefined),
            tickSharedStreak: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get<LearnService>(LearnService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ─── getOrCreateProfile ────────────────────────────────────────────────────

  describe('getOrCreateProfile', () => {
    it('should return existing profile via upsert when profile exists', async () => {
      prisma.learnerProfile.upsert.mockResolvedValue(mockProfile);

      const result = await service.getOrCreateProfile(mockUserId, mockCategory);

      expect(result).toEqual(mockProfile);
      expect(prisma.learnerProfile.upsert).toHaveBeenCalledWith({
        where: {
          userId_category: {
            userId: mockUserId,
            category: LearnCategory.SYSTEM_DESIGN,
          },
        },
        create: {
          userId: mockUserId,
          category: LearnCategory.SYSTEM_DESIGN,
          completedTopics: [],
          customTopicOrder: [],
        },
        update: {},
      });
    });

    it('should create new profile with defaults when none exists', async () => {
      const newProfile = {
        ...mockProfile,
        level: LearnerLevel.BEGINNER,
        xp: 0,
        completedTopics: [],
      };
      prisma.learnerProfile.upsert.mockResolvedValue(newProfile);

      const result = await service.getOrCreateProfile(mockUserId, mockCategory);

      expect(result.level).toBe(LearnerLevel.BEGINNER);
      expect(result.xp).toBe(0);
      expect(result.completedTopics).toEqual([]);
    });

    it('should default to SYSTEM_DESIGN when no category is provided', async () => {
      prisma.learnerProfile.upsert.mockResolvedValue(mockProfile);

      await service.getOrCreateProfile(mockUserId);

      expect(prisma.learnerProfile.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            userId_category: {
              userId: mockUserId,
              category: LearnCategory.SYSTEM_DESIGN,
            },
          },
        }),
      );
    });

    it('should handle P2002 unique constraint violation by fetching existing profile', async () => {
      const prismaError = new Error('Unique constraint failed');
      (prismaError as any).code = 'P2002';
      prisma.learnerProfile.upsert.mockRejectedValue(prismaError);
      prisma.learnerProfile.findUnique.mockResolvedValue(mockProfile);

      const result = await service.getOrCreateProfile(mockUserId, mockCategory);

      expect(result).toEqual(mockProfile);
      expect(prisma.learnerProfile.findUnique).toHaveBeenCalledWith({
        where: {
          userId_category: {
            userId: mockUserId,
            category: LearnCategory.SYSTEM_DESIGN,
          },
        },
      });
    });

    it('should rethrow non-P2002 errors', async () => {
      const genericError = new Error('Database connection lost');
      prisma.learnerProfile.upsert.mockRejectedValue(genericError);

      await expect(
        service.getOrCreateProfile(mockUserId, mockCategory),
      ).rejects.toThrow('Database connection lost');
    });
  });

  // ─── getProgress ───────────────────────────────────────────────────────────

  describe('getProgress', () => {
    it('should return profile and computed stats', async () => {
      prisma.learnerProfile.upsert.mockResolvedValue(mockProfile);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);

      const result = await service.getProgress(mockUserId, mockCategory);

      expect(result.profile.id).toBe(mockProfile.id);
      expect(result.profile.level).toBe(LearnerLevel.BEGINNER);
      expect(result.stats.topicsCompleted).toBe(0);
      expect(result.stats.topicsTotal).toBe(3);
      expect(result.stats.percentComplete).toBe(0);
    });

    it('should compute topicsAvailable based on user level', async () => {
      prisma.learnerProfile.upsert.mockResolvedValue(mockProfile);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);

      const result = await service.getProgress(mockUserId, mockCategory);

      // BEGINNER user should see only BEGINNER topics as available (2 beginner topics, 0 completed)
      expect(result.stats.topicsAvailable).toBe(2);
    });

    it('should account for completed topics in stats', async () => {
      const profileWithCompleted = {
        ...mockProfile,
        completedTopics: ['intro-to-system-design'],
      };
      prisma.learnerProfile.upsert.mockResolvedValue(profileWithCompleted);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);

      const result = await service.getProgress(mockUserId, mockCategory);

      expect(result.stats.topicsCompleted).toBe(1);
      expect(result.stats.topicsAvailable).toBe(1); // 2 beginner - 1 completed
      expect(result.stats.percentComplete).toBe(33); // Math.round(1/3 * 100)
    });

    it('should return 0 percentComplete when there are no topics', async () => {
      prisma.learnerProfile.upsert.mockResolvedValue(mockProfile);
      prisma.learnTopic.findMany.mockResolvedValue([]);

      const result = await service.getProgress(mockUserId, mockCategory);

      expect(result.stats.percentComplete).toBe(0);
      expect(result.stats.topicsTotal).toBe(0);
    });
  });

  // ─── getTopics ─────────────────────────────────────────────────────────────

  describe('getTopics', () => {
    it('should return topics with correct status for beginner without assessment', async () => {
      prisma.learnerProfile.upsert.mockResolvedValue(mockProfile);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);
      prisma.designSession.findMany.mockResolvedValue([]);
      prisma.generatedTopic.findMany.mockResolvedValue([]);

      const result = await service.getTopics(mockUserId, mockCategory);

      // Without assessment completed, BEGINNER topics are 'available', others are 'locked'
      expect(result[0].status).toBe('available');
      expect(result[1].status).toBe('available');
      expect(result[2].status).toBe('locked'); // ADVANCED topic
    });

    it('should mark completed topics as completed', async () => {
      const profileWithCompleted = {
        ...mockProfile,
        completedTopics: ['intro-to-system-design'],
      };
      prisma.learnerProfile.upsert.mockResolvedValue(profileWithCompleted);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);
      prisma.designSession.findMany.mockResolvedValue([]);
      prisma.generatedTopic.findMany.mockResolvedValue([]);

      const result = await service.getTopics(mockUserId, mockCategory);

      expect(result[0].status).toBe('completed');
      expect(result[0].slug).toBe('intro-to-system-design');
    });

    it('should include in-progress status for topics with active sessions', async () => {
      prisma.learnerProfile.upsert.mockResolvedValue(mockProfile);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);
      prisma.designSession.findMany.mockResolvedValue([
        {
          topicSlug: 'intro-to-system-design',
          exercisesCompleted: 3,
          exercisesCorrect: 2,
          _count: { messages: 5 },
        },
      ]);
      prisma.generatedTopic.findMany.mockResolvedValue([]);

      const result = await service.getTopics(mockUserId, mockCategory);

      expect(result[0].inProgress).toBe(true);
      expect(result[0].progressData).toEqual({
        messageCount: 5,
        exercisesCompleted: 3,
        exercisesCorrect: 2,
      });
    });

    it('should append user-generated topics at the end', async () => {
      prisma.learnerProfile.upsert.mockResolvedValue(mockProfile);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);
      prisma.designSession.findMany.mockResolvedValue([]);
      prisma.generatedTopic.findMany.mockResolvedValue([
        {
          id: 'gen-1',
          slug: 'custom-topic',
          title: 'Custom Topic',
          description: 'A user-generated topic',
          level: 'BEGINNER',
          order: 0,
          estimatedMinutes: 20,
          learningObjectives: ['Learn custom stuff'],
          category: 'SYSTEM_DESIGN',
          isActive: true,
          createdAt: new Date(),
        },
      ]);

      const result = await service.getTopics(mockUserId, mockCategory);

      const lastTopic = result[result.length - 1];
      expect(lastTopic.slug).toBe('custom-topic');
      expect(lastTopic.isGenerated).toBe(true);
      expect(lastTopic.status).toBe('available');
    });

    it('should respect assessment-completed status for topic availability by level', async () => {
      const assessedProfile = {
        ...mockProfile,
        assessmentCompleted: true,
        level: LearnerLevel.INTERMEDIATE,
      };
      prisma.learnerProfile.upsert.mockResolvedValue(assessedProfile);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);
      prisma.designSession.findMany.mockResolvedValue([]);
      prisma.generatedTopic.findMany.mockResolvedValue([]);

      const result = await service.getTopics(mockUserId, mockCategory);

      // INTERMEDIATE user with assessment completed: BEGINNER and INTERMEDIATE available, ADVANCED locked
      expect(result[0].status).toBe('available'); // BEGINNER
      expect(result[1].status).toBe('available'); // BEGINNER
      expect(result[2].status).toBe('locked'); // ADVANCED
    });

    it('unlocks the next tier once every topic of the tier below is completed, even without assessment', async () => {
      // The mobile MCQ loop never runs the assessment and never rates
      // completions — clearing a tier outright must still open the next one.
      const clearedBeginner = {
        ...mockProfile,
        completedTopics: ['intro-to-system-design', 'scalability-fundamentals'],
      };
      prisma.learnerProfile.upsert.mockResolvedValue(clearedBeginner);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);
      prisma.designSession.findMany.mockResolvedValue([]);
      prisma.generatedTopic.findMany.mockResolvedValue([]);

      const result = await service.getTopics(mockUserId, mockCategory);

      expect(result[0].status).toBe('completed');
      expect(result[1].status).toBe('completed');
      // No INTERMEDIATE topics exist in this category (empty tier counts as
      // cleared), so ADVANCED opens as soon as BEGINNER is finished.
      expect(result[2].status).toBe('available');
    });

    it('keeps higher tiers locked while the current tier is only partially completed', async () => {
      const partialBeginner = {
        ...mockProfile,
        completedTopics: ['intro-to-system-design'],
      };
      prisma.learnerProfile.upsert.mockResolvedValue(partialBeginner);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);
      prisma.designSession.findMany.mockResolvedValue([]);
      prisma.generatedTopic.findMany.mockResolvedValue([]);

      const result = await service.getTopics(mockUserId, mockCategory);

      expect(result[0].status).toBe('completed');
      expect(result[1].status).toBe('available');
      expect(result[2].status).toBe('locked');
    });
  });

  // ─── skipAssessment ────────────────────────────────────────────────────────

  describe('skipAssessment', () => {
    it('should mark assessment as completed with BEGINNER level', async () => {
      const skippedProfile = {
        ...mockProfile,
        level: LearnerLevel.BEGINNER,
        assessmentCompleted: true,
        assessmentSummary: { skipped: true, level: 'BEGINNER' },
      };
      prisma.learnerProfile.upsert.mockResolvedValue(skippedProfile);

      const result = await service.skipAssessment(mockUserId, mockCategory);

      expect(result.profile.assessmentCompleted).toBe(true);
      expect(result.profile.level).toBe(LearnerLevel.BEGINNER);
      expect(result.category).toBe(LearnCategory.SYSTEM_DESIGN);
    });

    it('should upsert profile with skipped assessment data', async () => {
      prisma.learnerProfile.upsert.mockResolvedValue(mockProfile);

      await service.skipAssessment(mockUserId, mockCategory);

      expect(prisma.learnerProfile.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            userId_category: {
              userId: mockUserId,
              category: LearnCategory.SYSTEM_DESIGN,
            },
          },
          create: expect.objectContaining({
            level: LearnerLevel.BEGINNER,
            assessmentCompleted: true,
            assessmentSummary: { skipped: true, level: 'BEGINNER' },
          }),
          update: expect.objectContaining({
            level: LearnerLevel.BEGINNER,
            assessmentCompleted: true,
            assessmentSummary: { skipped: true, level: 'BEGINNER' },
          }),
        }),
      );
    });
  });

  // ─── completeTopic ─────────────────────────────────────────────────────────

  describe('completeTopic', () => {
    it('should add topic slug to completedTopics and increment XP', async () => {
      const updatedProfile = {
        ...mockProfile,
        completedTopics: ['intro-to-system-design'],
        xp: 50,
        currentTopicSlug: null,
      };
      prisma.learnTopic.findUnique.mockResolvedValue(mockTopics[0]);
      prisma.learnerProfile.upsert.mockResolvedValue(mockProfile);
      prisma.learnerProfile.update.mockResolvedValue(updatedProfile);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);

      const result = await service.completeTopic(
        mockUserId,
        'intro-to-system-design',
        50,
        mockCategory,
      );

      expect(prisma.learnerProfile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            completedTopics: ['intro-to-system-design'],
            xp: { increment: 50 },
            currentTopicSlug: null,
          }),
        }),
      );
      expect(result.profile).toEqual(updatedProfile);
    });

    it('should return the next available topic after completion', async () => {
      const updatedProfile = {
        ...mockProfile,
        completedTopics: ['intro-to-system-design'],
        xp: 50,
      };
      prisma.learnTopic.findUnique.mockResolvedValue(mockTopics[0]);
      prisma.learnerProfile.upsert.mockResolvedValue(mockProfile);
      prisma.learnerProfile.update.mockResolvedValue(updatedProfile);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);

      const result = await service.completeTopic(
        mockUserId,
        'intro-to-system-design',
        50,
        mockCategory,
      );

      expect(result.nextTopic).toBeTruthy();
      expect(result.nextTopic?.slug).toBe('scalability-fundamentals');
    });

    it('should return null nextTopic when all topics at level are completed', async () => {
      const updatedProfile = {
        ...mockProfile,
        completedTopics: ['intro-to-system-design', 'scalability-fundamentals'],
        xp: 100,
      };
      prisma.learnTopic.findUnique.mockResolvedValue(mockTopics[1]);
      prisma.learnerProfile.upsert.mockResolvedValue({
        ...mockProfile,
        completedTopics: ['intro-to-system-design'],
      });
      prisma.learnerProfile.update.mockResolvedValue(updatedProfile);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);

      const result = await service.completeTopic(
        mockUserId,
        'scalability-fundamentals',
        50,
        mockCategory,
      );

      expect(result.nextTopic).toBeNull();
    });

    it('should throw NotFoundException for non-existent topic', async () => {
      prisma.learnTopic.findUnique.mockResolvedValue(null);

      await expect(
        service.completeTopic(
          mockUserId,
          'non-existent-topic',
          50,
          mockCategory,
        ),
      ).rejects.toThrow('Topic "non-existent-topic" not found');
    });

    it('should suggest a matching design challenge (Learn → Design bridge)', async () => {
      // 'scalability-basics' is wired to the 'scalable-url-shortener' challenge
      // via relatedTopicSlugs in design-challenges.config.ts.
      prisma.learnTopic.findUnique.mockResolvedValue(mockTopics[0]);
      prisma.learnerProfile.upsert.mockResolvedValue(mockProfile);
      prisma.learnerProfile.update.mockResolvedValue(mockProfile);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);

      const result = await service.completeTopic(
        mockUserId,
        'scalability-basics',
        50,
        mockCategory,
      );

      expect(result.suggestedChallenge).toBeTruthy();
      expect(result.suggestedChallenge?.id).toBe('scalable-url-shortener');
      expect(result.suggestedChallenge?.relatedTopicSlugs).toContain(
        'scalability-basics',
      );
    });

    it('should return null suggestedChallenge for an unmapped topic', async () => {
      prisma.learnTopic.findUnique.mockResolvedValue(mockTopics[0]);
      prisma.learnerProfile.upsert.mockResolvedValue(mockProfile);
      prisma.learnerProfile.update.mockResolvedValue(mockProfile);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);

      const result = await service.completeTopic(
        mockUserId,
        'totally-unmapped-slug-xyz',
        50,
        mockCategory,
      );

      expect(result.suggestedChallenge).toBeNull();
    });

    it('should deduplicate completedTopics when topic is already completed', async () => {
      const profileWithExisting = {
        ...mockProfile,
        completedTopics: ['intro-to-system-design'],
      };
      prisma.learnTopic.findUnique.mockResolvedValue(mockTopics[0]);
      prisma.learnerProfile.upsert.mockResolvedValue(profileWithExisting);
      prisma.learnerProfile.update.mockResolvedValue(profileWithExisting);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);

      await service.completeTopic(
        mockUserId,
        'intro-to-system-design',
        50,
        mockCategory,
      );

      expect(prisma.learnerProfile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            completedTopics: ['intro-to-system-design'], // no duplicates
          }),
        }),
      );
    });
  });

  // ─── evaluateLevelProgress (Track B: dynamic level progression) ─────────────

  describe('evaluateLevelProgress', () => {
    // Private helper — exercised directly so the promotion math is deterministic.
    const evalProgress = (
      level: LearnerLevel,
      raw: unknown,
      rating: number | undefined,
      completedAtLevel: number,
    ) =>
      (
        service as unknown as {
          evaluateLevelProgress: (
            l: LearnerLevel,
            r: unknown,
            p: number | undefined,
            c: number,
          ) => { levelProgress: any; newLevel: LearnerLevel | null };
        }
      ).evaluateLevelProgress(level, raw, rating, completedAtLevel);

    it('appends the rating to the rolling window without promoting when below thresholds', () => {
      const { newLevel, levelProgress } = evalProgress(
        LearnerLevel.BEGINNER,
        { ratings: [4, 5], promotions: 0 },
        4,
        2, // only 2 topics at level — below the gate of 4
      );
      expect(newLevel).toBeNull();
      expect(levelProgress.ratings).toEqual([4, 5, 4]);
    });

    it('promotes BEGINNER → INTERMEDIATE on sustained mastery and resets the window', () => {
      const { newLevel, levelProgress } = evalProgress(
        LearnerLevel.BEGINNER,
        { ratings: [4, 4], promotions: 0 },
        5, // → avg 4.33 over 3 ratings, ≥ 3.5
        4, // ≥ 4 topics at level
      );
      expect(newLevel).toBe(LearnerLevel.INTERMEDIATE);
      expect(levelProgress.ratings).toEqual([]);
      expect(levelProgress.promotions).toBe(1);
      expect(typeof levelProgress.lastPromotedAt).toBe('string');
    });

    it('does NOT promote when average rating is too low even with enough topics', () => {
      const { newLevel } = evalProgress(
        LearnerLevel.BEGINNER,
        { ratings: [2, 3, 3], promotions: 0 },
        3, // avg 2.75 < 3.5
        6,
      );
      expect(newLevel).toBeNull();
    });

    it('applies the tighter gate for INTERMEDIATE → ADVANCED', () => {
      // 4 topics is below the INTERMEDIATE gate of 6 — no promotion yet.
      const notYet = evalProgress(
        LearnerLevel.INTERMEDIATE,
        { ratings: [5, 5, 5], promotions: 1 },
        5,
        4,
      );
      expect(notYet.newLevel).toBeNull();

      const promoted = evalProgress(
        LearnerLevel.INTERMEDIATE,
        { ratings: [5, 4, 4], promotions: 1 },
        4, // avg 4.25 ≥ 4.0 over 4 ratings
        6,
      );
      expect(promoted.newLevel).toBe(LearnerLevel.ADVANCED);
    });

    it('never promotes past ADVANCED', () => {
      const { newLevel } = evalProgress(
        LearnerLevel.ADVANCED,
        { ratings: [5, 5, 5, 5], promotions: 2 },
        5,
        20,
      );
      expect(newLevel).toBeNull();
    });

    it('treats null/garbage progress as an empty window', () => {
      const { newLevel, levelProgress } = evalProgress(
        LearnerLevel.BEGINNER,
        null,
        undefined,
        1,
      );
      expect(newLevel).toBeNull();
      expect(levelProgress.ratings).toEqual([]);
    });
  });

  // ─── recordExerciseResult ──────────────────────────────────────────────────

  describe('recordExerciseResult', () => {
    const mockSession = {
      userId: mockUserId,
      topicSlug: 'intro-to-system-design',
      exercisesCompleted: 2,
      exercisesCorrect: 1,
      exerciseXpAwarded: 20,
    };

    it('should increment exercisesCompleted on every call', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      prisma.designSession.update.mockResolvedValue({
        exercisesCompleted: 3,
        exercisesCorrect: 1,
        exerciseXpAwarded: 20,
      });
      prisma.learnTopic.findUnique.mockResolvedValue(null);

      const result = await service.recordExerciseResult(
        mockUserId,
        'session-1',
        false,
        0,
      );

      expect(prisma.designSession.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            exercisesCompleted: { increment: 1 },
            exercisesCorrect: { increment: 0 },
          }),
        }),
      );
      expect(result.exercisesCompleted).toBe(3);
    });

    it('should increment exercisesCorrect only when correct is true', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      prisma.designSession.update.mockResolvedValue({
        exercisesCompleted: 3,
        exercisesCorrect: 2,
        exerciseXpAwarded: 30,
      });
      prisma.learnTopic.findUnique.mockResolvedValue(mockTopics[0]);
      prisma.learnerProfile.updateMany.mockResolvedValue({ count: 1 });

      const result = await service.recordExerciseResult(
        mockUserId,
        'session-1',
        true,
        10,
      );

      expect(prisma.designSession.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            exercisesCorrect: { increment: 1 },
            exerciseXpAwarded: { increment: 10 },
          }),
        }),
      );
      expect(result.exercisesCorrect).toBe(2);
    });

    it('should add xp to exerciseXpAwarded', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      prisma.designSession.update.mockResolvedValue({
        exercisesCompleted: 3,
        exercisesCorrect: 2,
        exerciseXpAwarded: 35,
      });
      prisma.learnTopic.findUnique.mockResolvedValue(mockTopics[0]);
      prisma.learnerProfile.updateMany.mockResolvedValue({ count: 1 });

      const result = await service.recordExerciseResult(
        mockUserId,
        'session-1',
        true,
        15,
      );

      expect(result.exerciseXpAwarded).toBe(35);
    });

    it('should return zeros when session is not found', async () => {
      prisma.designSession.findUnique.mockResolvedValue(null);

      const result = await service.recordExerciseResult(
        mockUserId,
        'nonexistent',
        true,
        10,
      );

      expect(result).toEqual({
        exercisesCompleted: 0,
        exercisesCorrect: 0,
        exerciseXpAwarded: 0,
      });
      expect(prisma.designSession.update).not.toHaveBeenCalled();
    });

    it('should return zeros when session belongs to a different user', async () => {
      prisma.designSession.findUnique.mockResolvedValue({
        ...mockSession,
        userId: 'other-user',
      });

      const result = await service.recordExerciseResult(
        mockUserId,
        'session-1',
        true,
        10,
      );

      expect(result).toEqual({
        exercisesCompleted: 0,
        exercisesCorrect: 0,
        exerciseXpAwarded: 0,
      });
    });

    it('should award XP to learner profile when exercise is correct with xp > 0', async () => {
      prisma.designSession.findUnique.mockResolvedValue(mockSession);
      prisma.designSession.update.mockResolvedValue({
        exercisesCompleted: 3,
        exercisesCorrect: 2,
        exerciseXpAwarded: 30,
      });
      prisma.learnTopic.findUnique.mockResolvedValue(mockTopics[0]);
      prisma.learnerProfile.updateMany.mockResolvedValue({ count: 1 });

      await service.recordExerciseResult(mockUserId, 'session-1', true, 10);

      expect(prisma.learnerProfile.updateMany).toHaveBeenCalledWith({
        where: { userId: mockUserId, category: LearnCategory.SYSTEM_DESIGN },
        data: { xp: { increment: 10 } },
      });
    });
  });

  // ─── searchTopics ──────────────────────────────────────────────────────────

  describe('searchTopics', () => {
    it('should search topics by title/description matching', async () => {
      prisma.learnTopic.findMany.mockResolvedValue([mockTopics[0]]);
      prisma.generatedTopic.findMany.mockResolvedValue([]);

      const result = await service.searchTopics('system design');

      expect(prisma.learnTopic.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            isActive: true,
            OR: expect.arrayContaining([
              { title: { contains: 'system design', mode: 'insensitive' } },
              {
                description: { contains: 'system design', mode: 'insensitive' },
              },
            ]),
          }),
        }),
      );
      expect(result.topics).toHaveLength(1);
      expect(result.topics[0].slug).toBe('intro-to-system-design');
    });

    it('should return matching generated topics as well', async () => {
      prisma.learnTopic.findMany.mockResolvedValue([]);
      prisma.generatedTopic.findMany.mockResolvedValue([
        {
          id: 'gen-1',
          slug: 'custom-scaling',
          title: 'Custom Scaling Topic',
          description: 'A generated topic about scaling',
          category: 'SYSTEM_DESIGN',
          level: 'BEGINNER',
          estimatedMinutes: 25,
          learningObjectives: ['Learn scaling'],
          createdById: mockUserId,
          isActive: true,
          createdAt: new Date(),
        },
      ]);

      const result = await service.searchTopics('scaling');

      expect(result.generatedTopics).toHaveLength(1);
      expect(result.generatedTopics[0].slug).toBe('custom-scaling');
    });

    it('should normalize query to lowercase and trim whitespace', async () => {
      prisma.learnTopic.findMany.mockResolvedValue([]);
      prisma.generatedTopic.findMany.mockResolvedValue([]);

      await service.searchTopics('  System Design  ');

      expect(prisma.learnTopic.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([
              { title: { contains: 'system design', mode: 'insensitive' } },
            ]),
          }),
        }),
      );
    });

    it('should return empty arrays when no topics match', async () => {
      prisma.learnTopic.findMany.mockResolvedValue([]);
      prisma.generatedTopic.findMany.mockResolvedValue([]);

      const result = await service.searchTopics('xyznonexistent');

      expect(result.topics).toEqual([]);
      expect(result.generatedTopics).toEqual([]);
    });
  });

  // ─── getFlashcardsForTopic ─────────────────────────────────────────────────

  describe('getFlashcardsForTopic', () => {
    it('returns static flashcards built from the topic learning objectives', async () => {
      prisma.learnTopic.findUnique.mockResolvedValue(mockTopics[0]);

      const result = await service.getFlashcardsForTopic(
        mockUserId,
        'intro-to-system-design',
      );

      expect(result.length).toBeGreaterThan(0);
      expect(result[0].id).toBe('static-0');
      expect(result[0].front).toContain('?');
      expect(result[0].back).toContain('Introduction to System Design');
    });

    it('returns empty array when topic is not found', async () => {
      prisma.learnTopic.findUnique.mockResolvedValue(null);

      const result = await service.getFlashcardsForTopic(
        mockUserId,
        'nonexistent',
      );

      expect(result).toEqual([]);
    });

    it('does not call AI or deduct credits (static-only implementation)', async () => {
      prisma.learnTopic.findUnique.mockResolvedValue(mockTopics[0]);

      await service.getFlashcardsForTopic(mockUserId, 'intro-to-system-design');

      expect(aiService.generateText).not.toHaveBeenCalled();
      expect(creditsService.deductCredits).not.toHaveBeenCalled();
    });
  });

  // Certificate methods are now delegated to LearnCertificateService —
  // their behavior is covered in learn-certificate.service.spec.ts.

  describe('generatePersonalTopic (free-taste)', () => {
    const AI_TOPIC_JSON = JSON.stringify({
      title: 'Consistent Hashing',
      slug: 'consistent-hashing',
      description: 'How consistent hashing distributes keys across nodes.',
      category: 'SYSTEM_DESIGN',
      level: 'INTERMEDIATE',
      estimatedMinutes: 30,
      learningObjectives: ['Understand the hash ring'],
    });

    beforeEach(() => {
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: AI_TOPIC_JSON,
        usage: { creditsUsed: 5 },
      });
      prisma.generatedTopic.create.mockResolvedValue({
        id: 'gt-1',
        slug: 'consistent-hashing',
        title: 'Consistent Hashing',
        description: 'How consistent hashing distributes keys across nodes.',
        category: 'SYSTEM_DESIGN',
        level: 'INTERMEDIATE',
        estimatedMinutes: 30,
        learningObjectives: ['Understand the hash ring'],
        createdById: mockUserId,
        isActive: true,
        createdAt: new Date(),
      });
    });

    it('free user (first taste): claims the taste, generates creditlessly', async () => {
      planLimitService.getUserPlan.mockResolvedValue({
        price: 0,
        slug: 'free',
      });
      planLimitService.hasUsedFreeTopic.mockResolvedValue(false);

      const result = await service.generatePersonalTopic(
        mockUserId,
        'consistent hashing',
      );

      expect(planLimitService.claimFreeTaste).toHaveBeenCalledWith(
        mockUserId,
        'topic',
      );
      expect(creditsService.checkBalance).not.toHaveBeenCalled();
      expect(creditsService.deductCredits).not.toHaveBeenCalled();
      // Free users generate on Haiku.
      expect(aiService.chatWithCustomPrompt).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        { useLight: true },
      );
      expect(prisma.generatedTopic.create).toHaveBeenCalled();
      expect(result.slug).toBe('consistent-hashing');
      expect(planLimitService.releaseFreeTaste).not.toHaveBeenCalled();
    });

    it('gibberish request ("sssss"): rejected before any gate, claim, or AI call', async () => {
      await expect(
        service.generatePersonalTopic(mockUserId, 'sssss'),
      ).rejects.toThrow(BadRequestException);

      expect(planLimitService.getUserPlan).not.toHaveBeenCalled();
      expect(planLimitService.claimFreeTaste).not.toHaveBeenCalled();
      expect(aiService.chatWithCustomPrompt).not.toHaveBeenCalled();
    });

    it('single-character and whitespace-padded mash requests are rejected', async () => {
      for (const junk of ['s', '  ', 'aa aa  aa']) {
        await expect(
          service.generatePersonalTopic(mockUserId, junk),
        ).rejects.toThrow(BadRequestException);
      }
      // Short but real terms pass the cheap gate (the AI judges the rest).
      await expect(
        service.generatePersonalTopic(mockUserId, 'Go'),
      ).resolves.toBeDefined();
    });

    it('AI rejects the request: 400 with reason and the free taste is refunded', async () => {
      planLimitService.getUserPlan.mockResolvedValue({
        price: 0,
        slug: 'free',
      });
      planLimitService.hasUsedFreeTopic.mockResolvedValue(false);
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: JSON.stringify({
          rejected: true,
          reason: 'No discernible learning intent.',
        }),
        usage: { creditsUsed: 1 },
      });

      await expect(
        service.generatePersonalTopic(mockUserId, 'qqqq wwww'),
      ).rejects.toThrow(BadRequestException);

      expect(planLimitService.claimFreeTaste).toHaveBeenCalledWith(
        mockUserId,
        'topic',
      );
      expect(planLimitService.releaseFreeTaste).toHaveBeenCalledWith(
        mockUserId,
        'topic',
      );
      expect(prisma.generatedTopic.create).not.toHaveBeenCalled();
    });

    it('AI call fails: free taste refunded, error rethrown', async () => {
      planLimitService.getUserPlan.mockResolvedValue({
        price: 0,
        slug: 'free',
      });
      planLimitService.hasUsedFreeTopic.mockResolvedValue(false);
      aiService.chatWithCustomPrompt.mockRejectedValue(new Error('AI down'));

      await expect(
        service.generatePersonalTopic(mockUserId, 'consistent hashing'),
      ).rejects.toThrow('AI down');

      expect(planLimitService.releaseFreeTaste).toHaveBeenCalledWith(
        mockUserId,
        'topic',
      );
    });

    it('paid user rejection: no free-taste refund attempted', async () => {
      planLimitService.getUserPlan.mockResolvedValue({
        price: 15,
        slug: 'pro',
      });
      aiService.chatWithCustomPrompt.mockResolvedValue({
        text: JSON.stringify({ rejected: true, reason: 'nope' }),
        usage: { creditsUsed: 1 },
      });

      await expect(
        service.generatePersonalTopic(mockUserId, 'asdf jkl'),
      ).rejects.toThrow(BadRequestException);

      expect(planLimitService.releaseFreeTaste).not.toHaveBeenCalled();
    });

    it('free user (already used): throws UpgradeRequired, no AI call', async () => {
      planLimitService.getUserPlan.mockResolvedValue({
        price: 0,
        slug: 'free',
      });
      planLimitService.hasUsedFreeTopic.mockResolvedValue(true);

      await expect(
        service.generatePersonalTopic(mockUserId, 'consistent hashing'),
      ).rejects.toThrow(UpgradeRequiredException);

      expect(planLimitService.claimFreeTaste).not.toHaveBeenCalled();
      expect(aiService.chatWithCustomPrompt).not.toHaveBeenCalled();
    });

    it('paid user: checks balance, deducts credits, no free-taste claim', async () => {
      planLimitService.getUserPlan.mockResolvedValue({
        price: 15,
        slug: 'pro',
      });

      await service.generatePersonalTopic(mockUserId, 'consistent hashing');

      expect(creditsService.checkBalance).toHaveBeenCalledWith(mockUserId);
      expect(creditsService.deductCredits).toHaveBeenCalled();
      expect(planLimitService.claimFreeTaste).not.toHaveBeenCalled();
      expect(aiService.chatWithCustomPrompt).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        { useLight: false },
      );
    });
  });

  describe('startTopic (free daily quota vs. resume)', () => {
    const slug = 'intro-to-system-design';

    beforeEach(() => {
      prisma.learnTopic.findUnique.mockResolvedValue(mockTopics[0]);
      prisma.learnTopic.findMany.mockResolvedValue(mockTopics);
      prisma.learnerProfile.upsert.mockResolvedValue(mockProfile);
      planLimitService.getUserPlan.mockResolvedValue({
        price: 0,
        slug: 'free',
        limits: { learnTracks: 1 },
      });
      // Free tier, and today's one free lesson is already spent.
      planLimitService.getLearnModelTier.mockResolvedValue('light');
      prisma.designSession.count = jest.fn().mockResolvedValue(1);
    });

    it('re-opens an in-progress lesson even when the daily quota is spent', async () => {
      prisma.designSession.findFirst.mockResolvedValue({ id: 'sess-open' });

      const result = await service.startTopic(mockUserId, slug, mockCategory);

      expect(result).toMatchObject({ sessionId: 'sess-open', resumed: true });
      expect(prisma.designSession.count).not.toHaveBeenCalled();
      expect(prisma.designSession.create).not.toHaveBeenCalled();
    });

    it('refuses a NEW lesson once the daily quota is spent', async () => {
      prisma.designSession.findFirst.mockResolvedValue(null);

      await expect(
        service.startTopic(mockUserId, slug, mockCategory),
      ).rejects.toThrow(UpgradeRequiredException);

      expect(prisma.designSession.create).not.toHaveBeenCalled();
    });

    it('counts a forced restart of an in-progress lesson as a new lesson', async () => {
      prisma.designSession.findFirst.mockResolvedValue({ id: 'sess-open' });

      await expect(
        service.startTopic(mockUserId, slug, mockCategory, 'en', true),
      ).rejects.toThrow(UpgradeRequiredException);

      expect(prisma.designSession.create).not.toHaveBeenCalled();
    });
  });

  describe('searchTopicsGlobal', () => {
    const sdTopic = {
      id: 't-sd',
      slug: 'rate-limiter',
      title: 'Rate Limiter',
      description: 'Design a rate limiter.',
      level: LearnerLevel.INTERMEDIATE,
      order: 1,
      estimatedMinutes: 30,
      learningObjectives: [],
      category: LearnCategory.SYSTEM_DESIGN,
      isActive: true,
    };
    const feTopic = {
      id: 't-fe',
      slug: 'browser-caching',
      title: 'Browser Caching',
      description: 'HTTP caching in the browser.',
      level: LearnerLevel.BEGINNER,
      order: 1,
      estimatedMinutes: 20,
      learningObjectives: [],
      category: LearnCategory.FRONTEND,
      isActive: true,
    };

    it('groups matches by track and marks access from the user tracks only', async () => {
      prisma.user.findUnique.mockResolvedValue({
        primaryTrack: 'SYSTEM_DESIGN',
        additionalTracks: [],
      });
      prisma.learnTopic.findMany.mockResolvedValue([sdTopic, feTopic]);
      prisma.generatedTopic.findMany.mockResolvedValue([]);
      planLimitService.isFreeTopicLocked.mockResolvedValue(false);

      const result = await service.searchTopicsGlobal(mockUserId, 'caching');

      expect(result.hasMatches).toBe(true);
      expect(result.totalMatches).toBe(2);
      expect(result.groups).toHaveLength(2);

      const sdGroup = result.groups.find((g) => g.track === 'SYSTEM_DESIGN');
      const feGroup = result.groups.find((g) => g.track === 'WEB_DEVELOPMENT');
      expect(sdGroup?.hasAccess).toBe(true); // user's primary track
      expect(feGroup?.hasAccess).toBe(false); // not in the user's tracks
      // Accessible group is sorted first.
      expect(result.groups[0].track).toBe('SYSTEM_DESIGN');
    });

    it('reflects the free generation lock', async () => {
      prisma.learnTopic.findMany.mockResolvedValue([]);
      prisma.generatedTopic.findMany.mockResolvedValue([]);
      planLimitService.isFreeTopicLocked.mockResolvedValue(true);

      const result = await service.searchTopicsGlobal(mockUserId, 'anything');

      expect(result.hasMatches).toBe(false);
      expect(result.groups).toEqual([]);
      expect(result.generationLocked).toBe(true);
      expect(result.canGenerate).toBe(false);
    });

    it('empty query short-circuits without hitting the topic tables', async () => {
      planLimitService.isFreeTopicLocked.mockResolvedValue(false);

      const result = await service.searchTopicsGlobal(mockUserId, '   ');

      expect(result.hasMatches).toBe(false);
      expect(prisma.learnTopic.findMany).not.toHaveBeenCalled();
    });
  });
});
