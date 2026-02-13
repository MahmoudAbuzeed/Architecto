import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ALL_TOPICS, getTopicBySlug, getTopicsByLevel, TopicConfig } from './topics.config';
import { LearnerLevel, SessionMode } from '@prisma/client';
import { ASSESSMENT_SYSTEM_PROMPT, buildTeachingPrompt } from './learn-prompts';

export interface TopicWithStatus extends TopicConfig {
  status: 'locked' | 'available' | 'completed';
}

export interface LearnerProgress {
  profile: {
    id: string;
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

@Injectable()
export class LearnService {
  private readonly logger = new Logger(LearnService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Get or create a learner profile for the user.
   */
  async getOrCreateProfile(userId: string) {
    let profile = await this.prisma.learnerProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      profile = await this.prisma.learnerProfile.create({
        data: { userId },
      });
      this.logger.log(`Created learner profile for user ${userId}`);
    }

    return profile;
  }

  /**
   * Start an assessment session. Creates a LEARN session with the assessment system prompt.
   */
  async startAssessment(userId: string) {
    const profile = await this.getOrCreateProfile(userId);

    // Create a learn session for the assessment
    const session = await this.prisma.designSession.create({
      data: {
        title: 'System Design Assessment',
        description: 'AI-guided assessment to determine your system design knowledge level',
        userId,
        mode: SessionMode.LEARN,
      },
    });

    // Save the assessment system prompt as a SYSTEM message
    await this.prisma.message.create({
      data: {
        role: 'SYSTEM',
        content: ASSESSMENT_SYSTEM_PROMPT,
        sessionId: session.id,
      },
    });

    this.logger.log(`Started assessment session ${session.id} for user ${userId}`);

    return { sessionId: session.id, profile };
  }

  /**
   * Complete the assessment. Parse the AI's assessment JSON from the conversation,
   * update the learner profile with the level, strengths, and weaknesses.
   */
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
  ) {
    const level = this.parseLevel(assessmentData.level);

    const profile = await this.prisma.learnerProfile.update({
      where: { userId },
      data: {
        level,
        assessmentCompleted: true,
        assessmentSummary: assessmentData as object,
      },
    });

    this.logger.log(`Assessment completed for user ${userId}: level=${level}`);

    return profile;
  }

  /**
   * Get the curriculum with completion status for the user.
   */
  async getTopics(userId: string): Promise<TopicWithStatus[]> {
    const profile = await this.getOrCreateProfile(userId);
    const completedSet = new Set(profile.completedTopics);

    return ALL_TOPICS.map((topic) => {
      let status: 'locked' | 'available' | 'completed' = 'available';

      if (completedSet.has(topic.slug)) {
        status = 'completed';
      } else if (!profile.assessmentCompleted) {
        // If assessment not done, only beginner topics are available
        status = topic.level === 'BEGINNER' ? 'available' : 'locked';
      } else {
        // After assessment, topics at or below user's level are available
        const levelOrder = { BEGINNER: 0, INTERMEDIATE: 1, ADVANCED: 2 };
        const userLevelOrder = levelOrder[profile.level];
        const topicLevelOrder = levelOrder[topic.level];
        status = topicLevelOrder <= userLevelOrder ? 'available' : 'locked';
      }

      return { ...topic, status };
    });
  }

  /**
   * Start a topic learning session. Creates a LEARN session with the topic-specific teaching prompt.
   */
  async startTopic(userId: string, topicSlug: string) {
    const topic = getTopicBySlug(topicSlug);
    if (!topic) {
      throw new NotFoundException(`Topic "${topicSlug}" not found`);
    }

    const profile = await this.getOrCreateProfile(userId);

    // Build teaching prompt
    const systemPrompt = buildTeachingPrompt(topic, profile.level);

    // Create a learn session for this topic
    const session = await this.prisma.designSession.create({
      data: {
        title: `Learn: ${topic.title}`,
        description: topic.description,
        userId,
        mode: SessionMode.LEARN,
        topicSlug,
      },
    });

    // Save teaching system prompt
    await this.prisma.message.create({
      data: {
        role: 'SYSTEM',
        content: systemPrompt,
        sessionId: session.id,
      },
    });

    // Update current topic
    await this.prisma.learnerProfile.update({
      where: { userId },
      data: { currentTopicSlug: topicSlug },
    });

    this.logger.log(`Started topic "${topicSlug}" session ${session.id} for user ${userId}`);

    return { sessionId: session.id, topic };
  }

  /**
   * Mark a topic as completed and award XP.
   */
  async completeTopic(userId: string, topicSlug: string, xpEarned: number) {
    const topic = getTopicBySlug(topicSlug);
    if (!topic) {
      throw new NotFoundException(`Topic "${topicSlug}" not found`);
    }

    const profile = await this.getOrCreateProfile(userId);
    const completedTopics = [...new Set([...profile.completedTopics, topicSlug])];

    const updated = await this.prisma.learnerProfile.update({
      where: { userId },
      data: {
        completedTopics,
        xp: { increment: xpEarned },
        currentTopicSlug: null,
      },
    });

    this.logger.log(`Topic "${topicSlug}" completed by user ${userId}. +${xpEarned} XP`);

    // Find next recommended topic
    const levelTopics = getTopicsByLevel(profile.level);
    const nextTopic = levelTopics.find((t) => !completedTopics.includes(t.slug));

    return {
      profile: updated,
      nextTopic: nextTopic || null,
    };
  }

  /**
   * Get the learner's full progress summary.
   */
  async getProgress(userId: string): Promise<LearnerProgress> {
    const profile = await this.getOrCreateProfile(userId);

    const topicsCompleted = profile.completedTopics.length;
    const topicsTotal = ALL_TOPICS.length;

    // Count available topics
    const levelOrder = { BEGINNER: 0, INTERMEDIATE: 1, ADVANCED: 2 };
    const userLevelOrder = levelOrder[profile.level];
    const topicsAvailable = ALL_TOPICS.filter((t) => {
      const topicLevelOrder = levelOrder[t.level];
      return topicLevelOrder <= userLevelOrder && !profile.completedTopics.includes(t.slug);
    }).length;

    return {
      profile: {
        id: profile.id,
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

  /**
   * Get the system prompt for a learn session (used by chat.service for mode-aware prompts).
   */
  async getLearnSystemPrompt(sessionId: string): Promise<string | null> {
    const systemMsg = await this.prisma.message.findFirst({
      where: { sessionId, role: 'SYSTEM' },
      orderBy: { createdAt: 'asc' },
    });
    return systemMsg?.content ?? null;
  }

  private parseLevel(level: string): LearnerLevel {
    const normalized = level.toUpperCase();
    if (normalized === 'BEGINNER') return LearnerLevel.BEGINNER;
    if (normalized === 'INTERMEDIATE') return LearnerLevel.INTERMEDIATE;
    if (normalized === 'ADVANCED') return LearnerLevel.ADVANCED;
    return LearnerLevel.BEGINNER;
  }
}
