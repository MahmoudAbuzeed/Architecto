import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LearnerLevel, LearnCategory, SessionMode, LearnTopic } from '@prisma/client';
import { getAssessmentPrompt, buildTeachingPrompt, CATEGORY_META } from './learn-prompts';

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
  const valid: LearnCategory[] = ['SYSTEM_DESIGN', 'PROBLEM_SOLVING', 'DATA_STRUCTURES', 'DESIGN_PATTERNS'];
  const upper = (cat ?? 'SYSTEM_DESIGN').toUpperCase() as LearnCategory;
  return valid.includes(upper) ? upper : LearnCategory.SYSTEM_DESIGN;
}

@Injectable()
export class LearnService {
  private readonly logger = new Logger(LearnService.name);

  constructor(private prisma: PrismaService) {}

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

  private parseLevel(level: string): LearnerLevel {
    const normalized = level.toUpperCase();
    if (normalized === 'BEGINNER') return LearnerLevel.BEGINNER;
    if (normalized === 'INTERMEDIATE') return LearnerLevel.INTERMEDIATE;
    if (normalized === 'ADVANCED') return LearnerLevel.ADVANCED;
    return LearnerLevel.BEGINNER;
  }
}
