import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LearnerLevel, LearnCategory, SessionMode, LearnTopic } from '@prisma/client';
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
    'SYSTEM_DESIGN', 'PROBLEM_SOLVING', 'DATA_STRUCTURES', 'DESIGN_PATTERNS',
    'DEVOPS', 'FRONTEND', 'BACKEND', 'MOBILE', 'AI_ML', 'SECURITY', 'DATA_ENGINEERING',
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

    let profile = await this.prisma.learnerProfile.findUnique({
      where: { userId_category: { userId, category: cat } },
    });

    if (!profile) {
      profile = await this.prisma.learnerProfile.create({
        data: { userId, category: cat },
      });
      this.logger.log(`Created learner profile for user ${userId} / ${cat}`);
    }

    return profile;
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
    const meta = CATEGORY_META[cat];

    // Upsert profile as BEGINNER with assessment skipped
    const profile = await this.prisma.learnerProfile.upsert({
      where: { userId_category: { userId, category: cat } },
      create: {
        userId,
        category: cat,
        level: LearnerLevel.BEGINNER,
        assessmentCompleted: true,
        assessmentSummary: { skipped: true, level: 'BEGINNER' },
      },
      update: {
        level: LearnerLevel.BEGINNER,
        assessmentCompleted: true,
        assessmentSummary: { skipped: true, level: 'BEGINNER' },
      },
    });

    const welcomePrompt = `You are ${meta.tutorName}, ${meta.tutorTitle}. The user has chosen to skip the assessment and start as a beginner. Welcome them warmly, give a brief overview of what they'll learn in the ${meta.name} curriculum, and invite them to pick their first topic. Keep it concise and encouraging.`;

    const session = await this.prisma.designSession.create({
      data: {
        title: `${meta.name} — Welcome`,
        description: `Getting started with ${meta.name.toLowerCase()} as a beginner`,
        userId,
        mode: SessionMode.LEARN,
      },
    });

    await this.prisma.message.create({
      data: {
        role: 'SYSTEM',
        content: welcomePrompt,
        sessionId: session.id,
      },
    });

    this.logger.log(`User ${userId} skipped ${cat} assessment, started as BEGINNER`);
    return { sessionId: session.id, profile, category: cat };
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
    const systemPrompt = buildTeachingPrompt(
      { slug: topic.slug, title: topic.title, description: topic.description, level: topic.level, order: topic.order, estimatedMinutes: topic.estimatedMinutes, learningObjectives: topic.learningObjectives },
      profile.level,
      cat,
    );

    const meta = CATEGORY_META[cat];
    const session = await this.prisma.designSession.create({
      data: {
        title: `${meta.name}: ${topic.title}`,
        description: topic.description,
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
    return { sessionId: session.id, topic, category: cat };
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
    return systemMsg?.content ?? null;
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
