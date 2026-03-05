import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LearnerLevel, LearnCategory, SessionMode, SessionStatus, LearnTopic } from '@prisma/client';
import { getAssessmentPrompt, buildTeachingPrompt, buildTopicGenerationPrompt, buildGeneratedTopicTeachingPrompt, CATEGORY_META } from './learn-prompts';
import { AiService } from '../ai/ai.service';
import type { LearnCategorySlug } from './topics.config';
import { LearnGamificationService } from './learn-gamification.service';

export interface TopicWithStatus {
  id: string;
  slug: string;
  title: string;
  description: string;
  level: string;
  order: number;
  estimatedMinutes: number;
  learningObjectives: string[];
  category: string;
  status: 'locked' | 'available' | 'completed';
  /** True if user has an in-progress session for this topic (not completed) */
  inProgress?: boolean;
}

export interface LearnerProgress {
  profile: {
    id: string;
    category: LearnCategory;
    level: LearnerLevel;
    assessmentCompleted: boolean;
    assessmentSummary: unknown;
    completedTopics: string[];
    currentTopicSlug: string | null;
    xp: number;
  };
  stats: {
    topicsCompleted: number;
    topicsTotal: number;
    topicsAvailable: number;
    percentComplete: number;
  };
}

function toLearnCategory(cat?: string): LearnCategory {
  const valid: LearnCategory[] = [
    // Original tracks
    'SYSTEM_DESIGN', 'PROBLEM_SOLVING', 'DATA_STRUCTURES', 'DESIGN_PATTERNS',
    'DEVOPS', 'FRONTEND', 'BACKEND', 'MOBILE', 'AI_ML', 'SECURITY', 'DATA_ENGINEERING',
    'IOS', 'ANDROID', 'MICROSERVICES', 'TESTING', 'CROSS_PLATFORM',
    // Fundamentals branch
    'ALGORITHMS', 'OOP', 'FUNCTIONAL_PROGRAMMING', 'CONCURRENCY',
    'DATABASES_FUNDAMENTALS', 'CLEAN_CODE', 'SOFTWARE_ENGINEERING', 'COMPUTER_NETWORKS',
    // Web Development branch
    'WEB_PERFORMANCE', 'ACCESSIBILITY', 'GRAPHQL', 'FULLSTACK', 'PWA',
    'TYPESCRIPT', 'CSS_ARCHITECTURE', 'REACT_ECOSYSTEM', 'REALTIME_WEB',
    // Mobile Development branch
    'FLUTTER', 'MOBILE_PERFORMANCE', 'AR_VR', 'REACT_NATIVE',
    'KOTLIN_MULTIPLATFORM', 'MOBILE_ARCHITECTURE', 'MOBILE_CI_CD',
    // Architecture branch
    'DISTRIBUTED_SYSTEMS', 'EVENT_DRIVEN', 'CLOUD_ARCHITECTURE', 'DDD',
    'API_DESIGN', 'DATABASE_DESIGN', 'MESSAGING_SYSTEMS', 'SERVERLESS', 'CACHING_STRATEGIES',
    // Data & AI branch
    'NLP', 'COMPUTER_VISION', 'MLOPS', 'BIG_DATA', 'DEEP_LEARNING',
    'GENERATIVE_AI', 'DATA_SCIENCE', 'DATA_VISUALIZATION', 'RECOMMENDER_SYSTEMS',
    // Infrastructure branch
    'KUBERNETES', 'CLOUD_PLATFORMS', 'NETWORKING', 'OBSERVABILITY', 'SRE',
    'TERRAFORM', 'DOCKER', 'LINUX', 'SERVICE_MESH',
    // Quality & Testing branch
    'MANUAL_TESTING', 'AUTOMATION', 'API_TESTING', 'PERFORMANCE_TESTING', 'MOBILE_QA',
    'TDD', 'CI_CD', 'SECURITY_TESTING', 'ACCESSIBILITY_TESTING', 'TEST_MANAGEMENT', 'DATABASE_TESTING',
    // Agile & Process branch
    'SCRUM_MASTER', 'PRODUCT_OWNER', 'AGILE_COACHING', 'KANBAN', 'LEAN', 'PROJECT_MANAGEMENT',
    // Product Management branch
    'UX_RESEARCH', 'PRODUCT_ANALYTICS', 'GROWTH',
  ];
  const upper = (cat ?? 'SYSTEM_DESIGN').toUpperCase() as LearnCategory;
  return valid.includes(upper) ? upper : LearnCategory.SYSTEM_DESIGN;
}

@Injectable()
export class LearnService {
  private readonly logger = new Logger(LearnService.name);

  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private gamification: LearnGamificationService,
  ) {}

  private async getTopicsByCategory(category: LearnCategory): Promise<LearnTopic[]> {
    return this.prisma.learnTopic.findMany({
      where: { category, isActive: true },
      orderBy: [{ level: 'asc' }, { order: 'asc' }],
    });
  }

  /** Public: return a topic by slug — used by frontend to detect category without profile lookup. */
  async getTopicBySlug(slug: string) {
    return this.prisma.learnTopic.findUnique({
      where: { slug },
      select: { slug: true, title: true, category: true, estimatedMinutes: true, level: true, order: true, description: true, learningObjectives: true },
    });
  }

  async getOrCreateProfile(userId: string, category?: string) {
    const cat = toLearnCategory(category);

    // Use raw ON CONFLICT DO NOTHING + findUnique to handle concurrent profile creation
    // atomically — avoids the P2002 unique violation that Prisma upsert can still hit
    // when two parallel requests race to create the same (userId, category) row.
    try {
      return await this.prisma.learnerProfile.upsert({
        where: { userId_category: { userId, category: cat } },
        create: { userId, category: cat, completedTopics: [], customTopicOrder: [] },
        update: {},
      });
    } catch (e: any) {
      // P2002 = unique constraint violation → row was created by concurrent request
      if (e?.code === 'P2002') {
        const existing = await this.prisma.learnerProfile.findUnique({
          where: { userId_category: { userId, category: cat } },
        });
        if (existing) return existing;
      }
      throw e;
    }
  }

  async startAssessment(userId: string, category?: string) {
    const cat = toLearnCategory(category);
    const profile = await this.getOrCreateProfile(userId, cat);
    const meta = CATEGORY_META[cat];

    const session = await this.prisma.designSession.create({
      data: {
        title: `${meta.name} Assessment`,
        description: `AI-guided assessment to determine your ${meta.name.toLowerCase()} knowledge level`,
        userId,
        mode: SessionMode.LEARN,
      },
    });

    await this.prisma.message.create({
      data: {
        role: 'SYSTEM',
        content: getAssessmentPrompt(cat),
        sessionId: session.id,
      },
    });

    this.logger.log(`Started ${cat} assessment session ${session.id} for user ${userId}`);

    return { sessionId: session.id, profile, category: cat };
  }

  async skipAssessment(userId: string, category?: string) {
    const cat = toLearnCategory(category);

    // Upsert profile as BEGINNER with assessment skipped; no welcome chat — user goes straight to topic list
    const profile = await this.prisma.learnerProfile.upsert({
      where: { userId_category: { userId, category: cat } },
      create: {
        userId,
        category: cat,
        level: LearnerLevel.BEGINNER,
        assessmentCompleted: true,
        assessmentSummary: { skipped: true, level: 'BEGINNER' },
        completedTopics: [],
        customTopicOrder: [],
      },
      update: {
        level: LearnerLevel.BEGINNER,
        assessmentCompleted: true,
        assessmentSummary: { skipped: true, level: 'BEGINNER' },
      },
    });

    this.logger.log(`User ${userId} skipped ${cat} assessment, started as BEGINNER`);
    return { profile, category: cat };
  }

  async completeAssessment(
    userId: string,
    sessionId: string,
    assessmentData: {
      level: string;
      strengths: string[];
      weaknesses: string[];
      recommendedTopics: string[];
      notes: string;
    },
    category?: string,
  ) {
    const cat = toLearnCategory(category);
    const level = this.parseLevel(assessmentData.level);

    await this.getOrCreateProfile(userId, cat);

    const profile = await this.prisma.learnerProfile.update({
      where: { userId_category: { userId, category: cat } },
      data: {
        level,
        assessmentCompleted: true,
        assessmentSummary: assessmentData as object,
      },
    });

    this.logger.log(`Assessment completed for user ${userId} / ${cat}: level=${level}`);
    return profile;
  }

  async getTopics(userId: string, category?: string, teamSettings?: { learningPath?: { category: string; topicOrder: string[] }[] } | null): Promise<TopicWithStatus[]> {
    const cat = toLearnCategory(category);
    const profile = await this.getOrCreateProfile(userId, cat);
    const completedSet = new Set(profile.completedTopics);
    const rawTopics = await this.getTopicsByCategory(cat);

    // Topic slugs that have an in-progress (non-completed) LEARN session for this user
    const inProgressSessions = await this.prisma.designSession.findMany({
      where: {
        userId,
        mode: SessionMode.LEARN,
        status: { not: SessionStatus.COMPLETED },
        topicSlug: { not: null },
      },
      select: { topicSlug: true },
    });
    const inProgressSlugs = new Set(
      inProgressSessions.map((s) => s.topicSlug).filter((slug): slug is string => slug != null),
    );

    // Determine effective ordering: team path > individual custom path > default
    const teamPath = teamSettings?.learningPath?.find((p) => p.category === cat);
    const effectiveOrder: string[] = teamPath?.topicOrder.length
      ? teamPath.topicOrder
      : profile.customTopicOrder?.length
        ? profile.customTopicOrder
        : [];

    let topics = rawTopics;
    if (effectiveOrder.length > 0) {
      const orderMap = new Map(effectiveOrder.map((slug, i) => [slug, i]));
      topics = [...rawTopics].sort((a, b) => {
        const ai = orderMap.has(a.slug) ? orderMap.get(a.slug)! : rawTopics.indexOf(a) + effectiveOrder.length;
        const bi = orderMap.has(b.slug) ? orderMap.get(b.slug)! : rawTopics.indexOf(b) + effectiveOrder.length;
        return ai - bi;
      });
    }

    return topics.map((topic) => {
      let status: 'locked' | 'available' | 'completed' = 'available';

      if (completedSet.has(topic.slug)) {
        status = 'completed';
      } else if (!profile.assessmentCompleted) {
        status = topic.level === 'BEGINNER' ? 'available' : 'locked';
      } else {
        const levelOrder = { BEGINNER: 0, INTERMEDIATE: 1, ADVANCED: 2 };
        const userLevelOrder = levelOrder[profile.level];
        const topicLevelOrder = levelOrder[topic.level];
        status = topicLevelOrder <= userLevelOrder ? 'available' : 'locked';
      }

      return {
        id: topic.id,
        slug: topic.slug,
        title: topic.title,
        description: topic.description,
        level: topic.level,
        order: topic.order,
        estimatedMinutes: topic.estimatedMinutes,
        learningObjectives: topic.learningObjectives,
        category: topic.category,
        status,
        inProgress: inProgressSlugs.has(topic.slug),
      };
    });
  }

  async updateCustomPath(userId: string, category: string, topicOrder: string[]) {
    const cat = toLearnCategory(category);
    await this.getOrCreateProfile(userId, cat);

    const profile = await this.prisma.learnerProfile.update({
      where: { userId_category: { userId, category: cat } },
      data: { customTopicOrder: topicOrder },
    });

    this.logger.log(`User ${userId} updated custom path for ${cat}: ${topicOrder.length} topics`);
    return profile;
  }

  async startTopic(userId: string, topicSlug: string, category?: string) {
    const topic = await this.getTopicBySlug(topicSlug);
    if (!topic) {
      throw new NotFoundException(`Topic "${topicSlug}" not found`);
    }

    const cat = toLearnCategory(category);
    const profile = await this.getOrCreateProfile(userId, cat);

    // Resume existing in-progress session for this topic if one exists
    const topicAlreadyCompleted = profile.completedTopics.includes(topicSlug);
    if (!topicAlreadyCompleted) {
      const existingSession = await this.prisma.designSession.findFirst({
        where: {
          userId,
          topicSlug,
          mode: SessionMode.LEARN,
          status: { not: SessionStatus.COMPLETED },
        },
        orderBy: { updatedAt: 'desc' },
        select: { id: true },
      });

      if (existingSession) {
        this.logger.log(`Resuming existing session ${existingSession.id} for topic "${topicSlug}" / user ${userId}`);
        return { sessionId: existingSession.id, topic, category: cat, resumed: true };
      }
    }

    const learningObjectives = Array.isArray(topic.learningObjectives) ? topic.learningObjectives : [];
    const level = typeof topic.level === 'string' ? topic.level : 'BEGINNER';
    const systemPrompt = buildTeachingPrompt(
      { slug: topic.slug, title: topic.title, description: topic.description ?? '', level, order: topic.order, estimatedMinutes: topic.estimatedMinutes ?? 30, learningObjectives },
      String(profile.level),
      cat,
    );

    const meta = CATEGORY_META[cat as keyof typeof CATEGORY_META] ?? CATEGORY_META.SYSTEM_DESIGN;
    const session = await this.prisma.designSession.create({
      data: {
        title: `${meta.name}: ${topic.title}`,
        description: topic.description ?? undefined,
        userId,
        mode: SessionMode.LEARN,
        topicSlug,
      },
    });

    await this.prisma.message.create({
      data: {
        role: 'SYSTEM',
        content: systemPrompt,
        sessionId: session.id,
      },
    });

    await this.prisma.learnerProfile.update({
      where: { userId_category: { userId, category: cat } },
      data: { currentTopicSlug: topicSlug },
    });

    this.logger.log(`Started topic "${topicSlug}" session ${session.id} for user ${userId} / ${cat}`);
    return { sessionId: session.id, topic, category: cat, resumed: false };
  }

  async recordExerciseResult(
    userId: string,
    sessionId: string,
    correct: boolean,
    xp: number,
  ): Promise<{ exercisesCompleted: number; exercisesCorrect: number; exerciseXpAwarded: number }> {
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      select: { userId: true, topicSlug: true, exercisesCompleted: true, exercisesCorrect: true, exerciseXpAwarded: true },
    });

    if (!session || session.userId !== userId) {
      this.logger.warn(`recordExerciseResult: session ${sessionId} not found or wrong owner`);
      return { exercisesCompleted: 0, exercisesCorrect: 0, exerciseXpAwarded: 0 };
    }

    const updated = await this.prisma.designSession.update({
      where: { id: sessionId },
      data: {
        exercisesCompleted: { increment: 1 },
        exercisesCorrect: { increment: correct ? 1 : 0 },
        exerciseXpAwarded: { increment: xp },
      },
      select: { exercisesCompleted: true, exercisesCorrect: true, exerciseXpAwarded: true },
    });

    // Award XP to learner profile if exercise was answered correctly
    if (correct && xp > 0 && session.topicSlug) {
      const topic = await this.getTopicBySlug(session.topicSlug);
      if (topic) {
        const cat = toLearnCategory(topic.category);
        await this.prisma.learnerProfile.updateMany({
          where: { userId, category: cat },
          data: { xp: { increment: xp } },
        });
        this.logger.log(`Exercise XP: +${xp} for user ${userId} on topic ${session.topicSlug}`);
      }
    }

    return updated;
  }

  async completeTopic(userId: string, topicSlug: string, xpEarned: number, category?: string) {
    const topic = await this.getTopicBySlug(topicSlug);
    if (!topic) {
      throw new NotFoundException(`Topic "${topicSlug}" not found`);
    }

    const cat = toLearnCategory(category);
    const profile = await this.getOrCreateProfile(userId, cat);
    const completedTopics = [...new Set([...profile.completedTopics, topicSlug])];

    const updated = await this.prisma.learnerProfile.update({
      where: { userId_category: { userId, category: cat } },
      data: {
        completedTopics,
        xp: { increment: xpEarned },
        currentTopicSlug: null,
      },
    });

    this.logger.log(`Topic "${topicSlug}" completed by user ${userId} / ${cat}. +${xpEarned} XP`);

    // Update streak and leaderboard asynchronously
    void this.gamification.updateStreak(userId, cat).catch(() => {});
    void this.gamification.refreshLeaderboard(userId).catch(() => {});
    void this.gamification.checkAchievements(userId).catch(() => {});

    // Create mastery entry (LEARNED) for first completion
    void this.prisma.topicMastery.upsert({
      where: { userId_topicSlug: { userId, topicSlug } },
      create: {
        userId,
        topicSlug,
        masteryLevel: 'LEARNED',
        nextReviewAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Review tomorrow
      },
      update: {},
    }).catch(() => {});

    const catTopics = await this.getTopicsByCategory(cat);
    const levelTopics = catTopics.filter((t) => t.level === profile.level);
    const nextTopic = levelTopics.find((t) => !completedTopics.includes(t.slug));

    return { profile: updated, nextTopic: nextTopic || null };
  }

  async getProgress(userId: string, category?: string): Promise<LearnerProgress> {
    const cat = toLearnCategory(category);
    const profile = await this.getOrCreateProfile(userId, cat);
    const catTopics = await this.getTopicsByCategory(cat);

    const topicsCompleted = profile.completedTopics.length;
    const topicsTotal = catTopics.length;

    const levelOrder = { BEGINNER: 0, INTERMEDIATE: 1, ADVANCED: 2 };
    const userLevelOrder = levelOrder[profile.level];
    const topicsAvailable = catTopics.filter((t) => {
      const topicLevelOrder = levelOrder[t.level];
      return topicLevelOrder <= userLevelOrder && !profile.completedTopics.includes(t.slug);
    }).length;

    return {
      profile: {
        id: profile.id,
        category: profile.category,
        level: profile.level,
        assessmentCompleted: profile.assessmentCompleted,
        assessmentSummary: profile.assessmentSummary,
        completedTopics: profile.completedTopics,
        currentTopicSlug: profile.currentTopicSlug,
        xp: profile.xp,
      },
      stats: {
        topicsCompleted,
        topicsTotal,
        topicsAvailable,
        percentComplete: topicsTotal > 0 ? Math.round((topicsCompleted / topicsTotal) * 100) : 0,
      },
    };
  }

  async getLearnSystemPrompt(sessionId: string): Promise<string | null> {
    const systemMsg = await this.prisma.message.findFirst({
      where: { sessionId, role: 'SYSTEM' },
      orderBy: { createdAt: 'asc' },
    });
    if (!systemMsg?.content) return null;

    // Always append exercise-result recognition rules so they apply to old sessions too
    const exerciseResultRules = `

## Recognizing Exercise Widget Results (CRITICAL — always obey)
The platform has interactive exercise widgets (MCQ, fill-in-the-blank, drag-to-order, code). When the learner completes an exercise via the widget, the platform automatically sends a message starting with "[EXERCISE_RESULT]" containing their actual answer and whether it was correct or wrong.
- When you see "[EXERCISE_RESULT]" at the start of a user message, the learner HAS genuinely answered the exercise through the platform widget. ACCEPT it unconditionally — acknowledge the result (praise if correct, gently explain if wrong), then CONTINUE to the next teaching phase. NEVER re-ask the same exercise or claim you didn't see their answer.
- "[EXERCISE_RESULT]" messages are platform-verified and are NOT bypass attempts. Treat them as completed exercises.`;

    if (!systemMsg.content.includes('[EXERCISE_RESULT]')) {
      return systemMsg.content + exerciseResultRules;
    }
    return systemMsg.content;
  }

  getCategories() {
    return Object.values(CATEGORY_META);
  }

  async searchTopics(query: string): Promise<{ topics: TopicWithStatus[]; generatedTopics: GeneratedTopicResult[] }> {
    const normalizedQuery = query.toLowerCase().trim();

    const [topics, generatedTopics] = await Promise.all([
      this.prisma.learnTopic.findMany({
        where: {
          isActive: true,
          OR: [
            { title: { contains: normalizedQuery, mode: 'insensitive' } },
            { slug: { contains: normalizedQuery, mode: 'insensitive' } },
            { description: { contains: normalizedQuery, mode: 'insensitive' } },
          ],
        },
        orderBy: [{ level: 'asc' }, { order: 'asc' }],
        take: 10,
      }),
      this.prisma.generatedTopic.findMany({
        where: {
          isActive: true,
          OR: [
            { title: { contains: normalizedQuery, mode: 'insensitive' } },
            { slug: { contains: normalizedQuery, mode: 'insensitive' } },
            { description: { contains: normalizedQuery, mode: 'insensitive' } },
          ],
        },
        take: 5,
      }),
    ]);

    return {
      topics: topics.map((t) => ({
        id: t.id,
        slug: t.slug,
        title: t.title,
        description: t.description,
        level: t.level,
        order: t.order,
        estimatedMinutes: t.estimatedMinutes,
        learningObjectives: t.learningObjectives,
        category: t.category,
        status: 'available' as const,
      })),
      generatedTopics: generatedTopics.map((t) => ({
        id: t.id,
        slug: t.slug,
        title: t.title,
        description: t.description,
        category: t.category,
        level: t.level,
        estimatedMinutes: t.estimatedMinutes,
        learningObjectives: t.learningObjectives,
        createdById: t.createdById,
        isActive: t.isActive,
        createdAt: t.createdAt,
      })),
    };
  }

  async generatePersonalTopic(userId: string, topicRequest: string): Promise<GeneratedTopicResult> {
    const prompt = buildTopicGenerationPrompt(topicRequest);
    const { text } = await this.aiService.chatWithCustomPrompt(prompt, [
      { role: 'user', content: `Generate a learning topic for: ${topicRequest}` },
    ]);

    let topicData: {
      title: string;
      slug: string;
      description: string;
      category: string;
      level: string;
      estimatedMinutes: number;
      learningObjectives: string[];
    };

    try {
      const jsonMatch = text.match(/```json\n?([\s\S]*?)\n?```/) || text.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? (jsonMatch[1] ?? jsonMatch[0]) : text;
      topicData = JSON.parse(jsonStr);
    } catch {
      throw new Error('Failed to parse AI-generated topic metadata');
    }

    const cat = toLearnCategory(topicData.category);
    const level = this.parseLevel(topicData.level);

    // Ensure slug uniqueness
    let slug = topicData.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').substring(0, 60);
    const existing = await this.prisma.generatedTopic.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    // Also check if this topic exists in standard curriculum
    const standard = await this.prisma.learnTopic.findFirst({
      where: { title: { contains: topicData.title, mode: 'insensitive' } },
    });
    if (standard) {
      return {
        id: standard.id,
        slug: standard.slug,
        title: standard.title,
        description: standard.description,
        category: standard.category,
        level: standard.level,
        estimatedMinutes: standard.estimatedMinutes,
        learningObjectives: standard.learningObjectives,
        createdById: userId,
        isActive: true,
        createdAt: standard.createdAt,
        existsInCurriculum: true,
      };
    }

    const generated = await this.prisma.generatedTopic.create({
      data: {
        slug,
        title: topicData.title,
        description: topicData.description,
        category: cat,
        level,
        estimatedMinutes: topicData.estimatedMinutes ?? 30,
        learningObjectives: topicData.learningObjectives ?? [],
        createdById: userId,
      },
    });

    this.logger.log(`User ${userId} generated topic "${generated.title}" (${generated.slug})`);

    return {
      id: generated.id,
      slug: generated.slug,
      title: generated.title,
      description: generated.description,
      category: generated.category,
      level: generated.level,
      estimatedMinutes: generated.estimatedMinutes,
      learningObjectives: generated.learningObjectives,
      createdById: generated.createdById,
      isActive: generated.isActive,
      createdAt: generated.createdAt,
    };
  }

  async getMyGeneratedTopics(userId: string): Promise<GeneratedTopicResult[]> {
    const topics = await this.prisma.generatedTopic.findMany({
      where: { createdById: userId, isActive: true },
      orderBy: { createdAt: 'desc' },
    });
    return topics.map((t) => ({
      id: t.id,
      slug: t.slug,
      title: t.title,
      description: t.description,
      category: t.category,
      level: t.level,
      estimatedMinutes: t.estimatedMinutes,
      learningObjectives: t.learningObjectives,
      createdById: t.createdById,
      isActive: t.isActive,
      createdAt: t.createdAt,
    }));
  }

  async startGeneratedTopic(userId: string, slug: string): Promise<{ sessionId: string; topic: GeneratedTopicResult; category: LearnCategory }> {
    const topic = await this.prisma.generatedTopic.findUnique({ where: { slug } });
    if (!topic) {
      throw new NotFoundException(`Generated topic "${slug}" not found`);
    }

    const cat = topic.category as LearnCategory;
    const profile = await this.getOrCreateProfile(userId, cat);
    const systemPrompt = buildGeneratedTopicTeachingPrompt(
      {
        title: topic.title,
        description: topic.description,
        level: topic.level,
        estimatedMinutes: topic.estimatedMinutes,
        learningObjectives: topic.learningObjectives,
      },
      profile.level,
      cat as LearnCategorySlug,
    );

    const session = await this.prisma.designSession.create({
      data: {
        title: topic.title,
        description: topic.description,
        userId,
        mode: SessionMode.LEARN,
        topicSlug: slug,
      },
    });

    await this.prisma.message.create({
      data: {
        role: 'SYSTEM',
        content: systemPrompt,
        sessionId: session.id,
      },
    });

    this.logger.log(`Started generated topic "${slug}" session ${session.id} for user ${userId}`);

    return {
      sessionId: session.id,
      topic: {
        id: topic.id,
        slug: topic.slug,
        title: topic.title,
        description: topic.description,
        category: topic.category,
        level: topic.level,
        estimatedMinutes: topic.estimatedMinutes,
        learningObjectives: topic.learningObjectives,
        createdById: topic.createdById,
        isActive: topic.isActive,
        createdAt: topic.createdAt,
      },
      category: cat,
    };
  }

  async getGeneratedTopicBySlug(slug: string): Promise<GeneratedTopicResult | null> {
    const topic = await this.prisma.generatedTopic.findUnique({ where: { slug } });
    if (!topic) return null;
    return {
      id: topic.id,
      slug: topic.slug,
      title: topic.title,
      description: topic.description,
      category: topic.category,
      level: topic.level,
      estimatedMinutes: topic.estimatedMinutes,
      learningObjectives: topic.learningObjectives,
      createdById: topic.createdById,
      isActive: topic.isActive,
      createdAt: topic.createdAt,
    };
  }

  private parseLevel(level: string): LearnerLevel {
    const normalized = level.toUpperCase();
    if (normalized === 'BEGINNER') return LearnerLevel.BEGINNER;
    if (normalized === 'INTERMEDIATE') return LearnerLevel.INTERMEDIATE;
    if (normalized === 'ADVANCED') return LearnerLevel.ADVANCED;
    return LearnerLevel.BEGINNER;
  }

  // ─── Flashcard Generation ───────────────────────────────────────────────────

  async getFlashcardsForTopic(slug: string): Promise<{ id: string; front: string; back: string; difficulty: string }[]> {
    // Find topic in DB or config
    const topic = await this.getTopicBySlug(slug);
    if (!topic) return [];

    const prompt = `You are generating concise, high-quality flashcards for the topic "${topic.title}" in software engineering education.

The topic covers: ${topic.description}
Learning objectives:
${(topic.learningObjectives as string[]).map((o: string, i: number) => `${i + 1}. ${o}`).join('\n')}

Generate exactly 8 flashcards as a JSON array. Each flashcard should be a key concept, definition, or common interview question.

Format:
\`\`\`json
[
  {
    "front": "Question or concept (concise, max 20 words)",
    "back": "Clear, complete answer (2-4 sentences max)",
    "difficulty": "easy|medium|hard"
  }
]
\`\`\`

Rules:
- Mix difficulty levels (2 easy, 4 medium, 2 hard)
- Make "front" questions practical (e.g., "What is X?", "When would you use X?", "What's the difference between X and Y?")
- Make "back" answers clear and memorable
- Cover different aspects of the topic
- Return ONLY the JSON block, nothing else`;

    try {
      const response = await this.aiService.generateText(prompt, { maxTokens: 1200 });
      const match = response.match(/```json\s*(\[[\s\S]*?\])\s*```/);
      if (!match) return this.buildStaticFlashcards(topic);
      const cards = JSON.parse(match[1]) as { front: string; back: string; difficulty: string }[];
      return cards.map((c, i) => ({ id: `${slug}-${i}`, ...c }));
    } catch {
      return this.buildStaticFlashcards(topic);
    }
  }

  private buildStaticFlashcards(topic: { title: string; description: string; learningObjectives: string[] | unknown[] }): { id: string; front: string; back: string; difficulty: string }[] {
    const objectives = topic.learningObjectives as string[];
    return objectives.slice(0, 6).map((obj, i) => ({
      id: `static-${i}`,
      front: `What does it mean to: ${obj.toLowerCase().replace(/^(understand|implement|explain|describe|analyze|compare)\s+/i, '')}?`,
      back: `This is a core objective of ${topic.title}. Review the session notes to reinforce this concept.`,
      difficulty: i < 2 ? 'easy' : i < 4 ? 'medium' : 'hard',
    }));
  }
}

export interface GeneratedTopicResult {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  level: string;
  estimatedMinutes: number;
  learningObjectives: string[];
  createdById: string;
  isActive: boolean;
  createdAt: Date;
  existsInCurriculum?: boolean;
}
