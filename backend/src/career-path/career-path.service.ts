import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService, type TokenUsage } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';
import {
  CareerLevel,
  LearnCategory,
  type CareerPathGenerationCache,
} from '@prisma/client';
import { createHash } from 'node:crypto';
import { parseJson } from '../common/parsers/parse-json';
import { GeneratedPathSchema } from './parsers/path-generation.schema';
import {
  buildPathGenerationPrompt,
  isValidLevelProgression,
  getCareerLevelLabel,
  CAREER_PATH_PROMPT_VERSION,
} from './career-path-prompts';

export interface CareerPathTopicInput {
  topicSlug: string;
  topicTitle: string;
  topicCategory: string;
  order: number;
  isGenerated?: boolean;
}

export interface CareerPathResult {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdById: string;
  teamId: string | null;
  isPersonal: boolean;
  topics: CareerPathTopicResult[];
  assignments?: CareerPathAssignmentResult[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CareerPathTopicResult {
  id: string;
  careerPathId: string;
  topicSlug: string;
  topicTitle: string;
  topicCategory: string;
  order: number;
  isGenerated: boolean;
  createdAt: Date;
}

export interface CareerPathAssignmentResult {
  id: string;
  careerPathId: string;
  userId: string;
  user?: { id: string; name: string; email: string };
  progress: { completedTopics: string[]; currentTopicSlug?: string } | null;
  assignedAt: Date;
  updatedAt: Date;
}

function buildSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .substring(0, 60);
}

interface PathGenerationCacheKey {
  track: LearnCategory;
  currentLevel: CareerLevel;
  targetLevel: CareerLevel;
  promptVersion: string;
  topicsFingerprint: string;
}

/**
 * Rebuild the generation-time TokenUsage from a cache row so a hit charges
 * exactly what the live call did — same policy as the Learn cache: the user
 * buys the output, not the compute.
 */
function replayUsage(cached: CareerPathGenerationCache): TokenUsage {
  return {
    inputTokens: cached.inputTokens,
    outputTokens: cached.outputTokens,
    totalTokens: cached.totalTokens,
    model: cached.modelUsed,
    creditMultiplier: cached.creditMultiplier,
    creditsUsed: cached.creditsUsed,
    // Replay carries no Anthropic prompt-cache info (no Claude call happened).
    cacheCreationInputTokens: 0,
    cacheReadInputTokens: 0,
  };
}

@Injectable()
export class CareerPathService {
  private readonly logger = new Logger(CareerPathService.name);

  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private creditsService: CreditsService,
    private planLimit: PlanLimitService,
  ) {}

  // ─── Create ──────────────────────────────────────────────────────────

  async createCareerPath(
    userId: string,
    data: {
      name: string;
      description?: string;
      teamId?: string;
      topics?: CareerPathTopicInput[];
    },
  ): Promise<CareerPathResult> {
    if (data.teamId) {
      await this.assertTeamAdminOrOwner(data.teamId, userId);
    }

    let slug = buildSlug(data.name);
    const existing = await this.prisma.careerPath.findUnique({
      where: { slug },
    });
    if (existing) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    const careerPath = await this.prisma.careerPath.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        createdById: userId,
        teamId: data.teamId ?? null,
        isPersonal: !data.teamId,
        topics: data.topics?.length
          ? {
              create: data.topics.map((t) => ({
                topicSlug: t.topicSlug,
                topicTitle: t.topicTitle,
                topicCategory: t.topicCategory,
                order: t.order,
                isGenerated: t.isGenerated ?? false,
              })),
            }
          : undefined,
      },
      include: {
        topics: { orderBy: { order: 'asc' } },
        assignments: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });

    // Auto-assign creator for personal paths
    if (!data.teamId) {
      await this.prisma.careerPathAssignment.create({
        data: {
          careerPathId: careerPath.id,
          userId,
          progress: { completedTopics: [] },
        },
      });
    }

    this.logger.log(
      `Career path "${careerPath.name}" created by user ${userId}`,
    );
    return this.mapCareerPath(careerPath as unknown as PrismaCareerPath);
  }

  // ─── Read ─────────────────────────────────────────────────────────────

  async getMyCareerPaths(userId: string): Promise<CareerPathResult[]> {
    const paths = await this.prisma.careerPath.findMany({
      where: {
        OR: [{ createdById: userId }, { assignments: { some: { userId } } }],
      },
      include: {
        topics: { orderBy: { order: 'asc' } },
        assignments: {
          where: { userId },
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return (paths as unknown as PrismaCareerPath[]).map((p) =>
      this.mapCareerPath(p),
    );
  }

  async getTeamCareerPaths(
    teamId: string,
    userId: string,
  ): Promise<CareerPathResult[]> {
    await this.assertTeamMember(teamId, userId);

    const paths = await this.prisma.careerPath.findMany({
      where: { teamId },
      include: {
        topics: { orderBy: { order: 'asc' } },
        assignments: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return (paths as unknown as PrismaCareerPath[]).map((p) =>
      this.mapCareerPath(p),
    );
  }

  async getCareerPathById(
    id: string,
    userId: string,
  ): Promise<CareerPathResult> {
    const path = await this.prisma.careerPath.findUnique({
      where: { id },
      include: {
        topics: { orderBy: { order: 'asc' } },
        assignments: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });

    if (!path) throw new NotFoundException('Career path not found');
    await this.assertCanViewPath(
      path.id,
      path.createdById,
      path.teamId,
      userId,
    );
    return this.mapCareerPath(path as unknown as PrismaCareerPath);
  }

  // ─── Update Topics ────────────────────────────────────────────────────

  async updateTopics(
    pathId: string,
    userId: string,
    topics: CareerPathTopicInput[],
  ): Promise<CareerPathResult> {
    const path = await this.prisma.careerPath.findUnique({
      where: { id: pathId },
    });
    if (!path) throw new NotFoundException('Career path not found');
    await this.assertCanEditPath(pathId, path.createdById, path.teamId, userId);

    await this.prisma.careerPathTopic.deleteMany({
      where: { careerPathId: pathId },
    });
    if (topics.length > 0) {
      await this.prisma.careerPathTopic.createMany({
        data: topics.map((t) => ({
          careerPathId: pathId,
          topicSlug: t.topicSlug,
          topicTitle: t.topicTitle,
          topicCategory: t.topicCategory,
          order: t.order,
          isGenerated: t.isGenerated ?? false,
        })),
      });
    }

    const updated = await this.prisma.careerPath.findUnique({
      where: { id: pathId },
      include: {
        topics: { orderBy: { order: 'asc' } },
        assignments: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });
    return this.mapCareerPath(updated as unknown as PrismaCareerPath);
  }

  // ─── Assignments ──────────────────────────────────────────────────────

  async assignUsers(
    pathId: string,
    userId: string,
    userIds: string[],
  ): Promise<{ assigned: number }> {
    const path = await this.prisma.careerPath.findUnique({
      where: { id: pathId },
    });
    if (!path) throw new NotFoundException('Career path not found');

    if (!path.teamId) {
      throw new ForbiddenException(
        'User assignment is only available for team career paths',
      );
    }
    await this.assertTeamAdminOrOwner(path.teamId, userId);

    const members = await this.prisma.teamMember.findMany({
      where: { teamId: path.teamId, userId: { in: userIds } },
      select: { userId: true },
    });
    const validUserIds = members.map((m) => m.userId);

    let assigned = 0;
    for (const targetUserId of validUserIds) {
      try {
        await this.prisma.careerPathAssignment.upsert({
          where: {
            careerPathId_userId: { careerPathId: pathId, userId: targetUserId },
          },
          create: {
            careerPathId: pathId,
            userId: targetUserId,
            progress: { completedTopics: [] },
          },
          update: {},
        });
        assigned++;
      } catch (e) {
        if (!(e instanceof ConflictException)) {
          this.logger.warn(`Failed to assign user ${targetUserId}: ${e}`);
        }
      }
    }

    return { assigned };
  }

  async unassignUser(
    pathId: string,
    requesterId: string,
    targetUserId: string,
  ): Promise<void> {
    const path = await this.prisma.careerPath.findUnique({
      where: { id: pathId },
    });
    if (!path) throw new NotFoundException('Career path not found');

    if (path.teamId) {
      await this.assertTeamAdminOrOwner(path.teamId, requesterId);
    } else if (path.createdById !== requesterId) {
      throw new ForbiddenException('Only the creator can manage assignments');
    }

    await this.prisma.careerPathAssignment.deleteMany({
      where: { careerPathId: pathId, userId: targetUserId },
    });
  }

  // ─── Progress ─────────────────────────────────────────────────────────

  async updateProgress(
    pathId: string,
    userId: string,
    completedTopicSlug: string,
  ): Promise<CareerPathAssignmentResult> {
    const assignment = await this.prisma.careerPathAssignment.findUnique({
      where: { careerPathId_userId: { careerPathId: pathId, userId } },
    });

    if (!assignment) {
      throw new NotFoundException('You are not assigned to this career path');
    }

    const raw = assignment.progress as {
      completedTopics?: string[];
      currentTopicSlug?: string;
    } | null;
    const completedTopics = [
      ...new Set([...(raw?.completedTopics ?? []), completedTopicSlug]),
    ];

    const updated = await this.prisma.careerPathAssignment.update({
      where: { careerPathId_userId: { careerPathId: pathId, userId } },
      data: {
        progress: { completedTopics, currentTopicSlug: completedTopicSlug },
        updatedAt: new Date(),
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    return this.mapAssignment(updated as unknown as PrismaAssignment);
  }

  async getCareerPathProgress(
    pathId: string,
    userId: string,
  ): Promise<CareerPathAssignmentResult | null> {
    const assignment = await this.prisma.careerPathAssignment.findUnique({
      where: { careerPathId_userId: { careerPathId: pathId, userId } },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
    if (!assignment) return null;
    return this.mapAssignment(assignment as unknown as PrismaAssignment);
  }

  // ─── Delete / Update ─────────────────────────────────────────────────

  async deleteCareerPath(pathId: string, userId: string): Promise<void> {
    const path = await this.prisma.careerPath.findUnique({
      where: { id: pathId },
    });
    if (!path) throw new NotFoundException('Career path not found');

    if (path.createdById !== userId) {
      if (path.teamId) {
        await this.assertTeamAdminOrOwner(path.teamId, userId);
      } else {
        throw new ForbiddenException(
          'Only the creator can delete this career path',
        );
      }
    }

    await this.prisma.careerPath.delete({ where: { id: pathId } });
    this.logger.log(`Career path ${pathId} deleted by user ${userId}`);
  }

  async updateCareerPath(
    pathId: string,
    userId: string,
    data: { name?: string; description?: string },
  ): Promise<CareerPathResult> {
    const path = await this.prisma.careerPath.findUnique({
      where: { id: pathId },
    });
    if (!path) throw new NotFoundException('Career path not found');
    await this.assertCanEditPath(pathId, path.createdById, path.teamId, userId);

    const updated = await this.prisma.careerPath.update({
      where: { id: pathId },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.description !== undefined && {
          description: data.description,
        }),
      },
      include: {
        topics: { orderBy: { order: 'asc' } },
        assignments: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });
    return this.mapCareerPath(updated as unknown as PrismaCareerPath);
  }

  // ─── Helpers ──────────────────────────────────────────────────────────

  private async assertTeamMember(
    teamId: string,
    userId: string,
  ): Promise<void> {
    const member = await this.prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId } },
    });
    if (!member) throw new ForbiddenException('Not a member of this team');
  }

  private async assertTeamAdminOrOwner(
    teamId: string,
    userId: string,
  ): Promise<void> {
    const member = await this.prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId } },
    });
    if (!member) throw new ForbiddenException('Not a member of this team');
    if (member.role !== 'OWNER' && member.role !== 'ADMIN') {
      throw new ForbiddenException(
        'Only team admins or owners can manage career paths',
      );
    }
  }

  private async assertCanViewPath(
    pathId: string,
    createdById: string,
    teamId: string | null,
    userId: string,
  ): Promise<void> {
    if (createdById === userId) return;
    if (teamId) {
      await this.assertTeamMember(teamId, userId);
      return;
    }
    const assignment = await this.prisma.careerPathAssignment.findUnique({
      where: { careerPathId_userId: { careerPathId: pathId, userId } },
    });
    if (!assignment) throw new ForbiddenException('Access denied');
  }

  private async assertCanEditPath(
    pathId: string,
    createdById: string,
    teamId: string | null,
    userId: string,
  ): Promise<void> {
    if (createdById === userId) return;
    if (teamId) {
      await this.assertTeamAdminOrOwner(teamId, userId);
      return;
    }
    throw new ForbiddenException('Only the creator can edit this career path');
  }

  private mapCareerPath(path: PrismaCareerPath): CareerPathResult {
    return {
      id: path.id,
      name: path.name,
      slug: path.slug,
      description: path.description,
      createdById: path.createdById,
      teamId: path.teamId,
      isPersonal: path.isPersonal,
      topics: path.topics.map((t) => ({
        id: t.id,
        careerPathId: t.careerPathId,
        topicSlug: t.topicSlug,
        topicTitle: t.topicTitle,
        topicCategory: t.topicCategory,
        order: t.order,
        isGenerated: t.isGenerated,
        createdAt: t.createdAt,
      })),
      assignments: path.assignments?.map((a) => this.mapAssignment(a)),
      createdAt: path.createdAt,
      updatedAt: path.updatedAt,
    };
  }

  // ─── AI Path Generation ────────────────────────────────────────────

  async generatePath(
    userId: string,
    track: LearnCategory,
    currentLevel: CareerLevel,
    targetLevel: CareerLevel,
    goal?: string,
  ) {
    if (!isValidLevelProgression(currentLevel, targetLevel)) {
      throw new BadRequestException(
        'Target level must be higher than current level.',
      );
    }

    const existingTopics = await this.fetchExistingTopics(track);
    const { isFreeUser } = await this.assertCanGeneratePath(userId);

    const cacheKey = this.buildCacheKey(
      track,
      currentLevel,
      targetLevel,
      goal,
      existingTopics,
    );
    const cached = cacheKey && (await this.lookupCachedGeneration(cacheKey));
    if (cached) {
      await this.chargeForGeneration(userId, isFreeUser, replayUsage(cached));
      return this.buildPathResult(
        cached.responseText,
        track,
        currentLevel,
        targetLevel,
        goal,
      );
    }

    const prompt = buildPathGenerationPrompt(
      track,
      currentLevel,
      targetLevel,
      existingTopics.map((t) => ({
        slug: t.slug,
        title: t.title,
        level: t.level,
      })),
      goal,
    );

    const { text, usage } = await this.aiService.chatWithCustomPrompt(prompt, [
      {
        role: 'user',
        content: `Generate a learning path for ${track}: ${getCareerLevelLabel(currentLevel)} → ${getCareerLevelLabel(targetLevel)}${goal ? `. Goal: ${goal}` : ''}`,
      },
    ]);

    await this.chargeForGeneration(userId, isFreeUser, usage);

    const result = this.buildPathResult(
      text,
      track,
      currentLevel,
      targetLevel,
      goal,
    );
    if (cacheKey) await this.storeCachedGeneration(cacheKey, text, usage);
    return result;
  }

  /**
   * Streaming variant of {@link generatePath}. A full curriculum — especially a
   * leadership transition, which the prompt fills almost entirely with newly
   * generated topics — routinely takes long enough that a single non-streaming
   * response is killed by CloudFront's 60s origin idle timeout → 504. Streaming
   * lets the SSE heartbeat keep bytes flowing so the connection never idles; the
   * fully parsed path is delivered once, in the terminal `done` event.
   */
  async *streamGeneratePath(
    userId: string,
    track: LearnCategory,
    currentLevel: CareerLevel,
    targetLevel: CareerLevel,
    goal?: string,
  ) {
    if (!isValidLevelProgression(currentLevel, targetLevel)) {
      throw new BadRequestException(
        'Target level must be higher than current level.',
      );
    }

    const existingTopics = await this.fetchExistingTopics(track);
    const { isFreeUser } = await this.assertCanGeneratePath(userId);

    const cacheKey = this.buildCacheKey(
      track,
      currentLevel,
      targetLevel,
      goal,
      existingTopics,
    );
    const cached = cacheKey && (await this.lookupCachedGeneration(cacheKey));
    if (cached) {
      await this.chargeForGeneration(userId, isFreeUser, replayUsage(cached));
      yield {
        type: 'done' as const,
        path: this.buildPathResult(
          cached.responseText,
          track,
          currentLevel,
          targetLevel,
          goal,
        ),
      };
      return;
    }

    const prompt = buildPathGenerationPrompt(
      track,
      currentLevel,
      targetLevel,
      existingTopics.map((t) => ({
        slug: t.slug,
        title: t.title,
        level: t.level,
      })),
      goal,
    );

    let text = '';
    let usage: TokenUsage | undefined;
    for await (const event of this.aiService.streamWithCustomPrompt(prompt, [
      {
        role: 'user',
        content: `Generate a learning path for ${track}: ${getCareerLevelLabel(currentLevel)} → ${getCareerLevelLabel(targetLevel)}${goal ? `. Goal: ${goal}` : ''}`,
      },
    ])) {
      if (event.type === 'chunk') text += event.text;
      else if (event.type === 'usage') usage = event.usage;
    }

    await this.chargeForGeneration(userId, isFreeUser, usage);

    const path = this.buildPathResult(
      text,
      track,
      currentLevel,
      targetLevel,
      goal,
    );
    if (cacheKey) await this.storeCachedGeneration(cacheKey, text, usage);

    yield { type: 'done' as const, path };
  }

  // ─── Generation helpers (shared by streaming + non-streaming) ─────────

  private fetchExistingTopics(track: LearnCategory) {
    return this.prisma.learnTopic.findMany({
      where: { category: track, isActive: true },
      select: { slug: true, title: true, level: true },
      orderBy: [{ level: 'asc' }, { order: 'asc' }],
    });
  }

  /**
   * Cache key for a goal-less generation, or null when a free-text goal is
   * present — goals make the request effectively unique per user, so caching
   * them would only accumulate dead rows. The fingerprint covers the active
   * topic list that fed the prompt, so activating/deactivating any topic in
   * the track naturally busts that track's entries.
   */
  private buildCacheKey(
    track: LearnCategory,
    currentLevel: CareerLevel,
    targetLevel: CareerLevel,
    goal: string | undefined,
    existingTopics: { slug: string; level: string }[],
  ): PathGenerationCacheKey | null {
    if (goal?.trim()) return null;
    const topicsFingerprint = createHash('sha256')
      .update(
        existingTopics
          .map((t) => `${t.slug}:${t.level}`)
          .sort()
          .join('\n'),
      )
      .digest('hex');
    return {
      track,
      currentLevel,
      targetLevel,
      promptVersion: CAREER_PATH_PROMPT_VERSION,
      topicsFingerprint,
    };
  }

  private async lookupCachedGeneration(
    key: PathGenerationCacheKey,
  ): Promise<CareerPathGenerationCache | null> {
    const cached = await this.prisma.careerPathGenerationCache.findUnique({
      where: { genKey: key },
    });
    if (!cached) return null;
    try {
      await this.prisma.careerPathGenerationCache.update({
        where: { id: cached.id },
        data: { hitCount: { increment: 1 }, lastHitAt: new Date() },
      });
    } catch (err) {
      // Observability only — never let hit bookkeeping break a generation.
      this.logger.warn(`Cache hit-count bump failed: ${err}`);
    }
    return cached;
  }

  private async storeCachedGeneration(
    key: PathGenerationCacheKey,
    responseText: string,
    usage: TokenUsage | undefined,
  ): Promise<void> {
    // Without usage there is nothing to replay-charge on a future hit.
    if (!usage) return;
    try {
      await this.prisma.careerPathGenerationCache.upsert({
        where: { genKey: key },
        create: {
          ...key,
          responseText,
          inputTokens: usage.inputTokens,
          outputTokens: usage.outputTokens,
          totalTokens: usage.totalTokens,
          creditsUsed: usage.creditsUsed,
          creditMultiplier: usage.creditMultiplier,
          modelUsed: usage.model,
        },
        // A concurrent miss already stored an equivalent generation; keep it.
        update: {},
      });
    } catch (err) {
      // The user already has their path — a failed cache write must not 500.
      this.logger.warn(`Cache store failed: ${err}`);
    }
  }

  /**
   * Freemium "taste once": a free user gets one AI career path with no credit
   * cost; once spent the generator is locked behind an upgrade. Paid tiers must
   * have a positive credit balance. Throws before any AI work starts.
   */
  private async assertCanGeneratePath(
    userId: string,
  ): Promise<{ isFreeUser: boolean }> {
    const plan = await this.planLimit.getUserPlan(userId);
    const isFreeUser = plan.price === 0;
    if (isFreeUser) {
      if (await this.planLimit.hasUsedFreeCareerPath(userId)) {
        throw new UpgradeRequiredException(
          "You've used your free career path. Upgrade to Pro to build more.",
        );
      }
      // Race-safe first-taste claim (see PlanLimitService.claimFreeTaste).
      await this.planLimit.claimFreeTaste(userId, 'career');
    } else {
      await this.creditsService.checkBalance(userId);
    }
    return { isFreeUser };
  }

  private async chargeForGeneration(
    userId: string,
    isFreeUser: boolean,
    usage: TokenUsage | undefined,
  ): Promise<void> {
    if (!usage || isFreeUser) return;
    await this.creditsService.deductCredits(userId, usage.creditsUsed, {
      feature: 'career_path_generation',
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      model: usage.model,
      creditMultiplier: usage.creditMultiplier,
    });
  }

  private buildPathResult(
    text: string,
    track: LearnCategory,
    currentLevel: CareerLevel,
    targetLevel: CareerLevel,
    goal?: string,
  ) {
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
    if (!jsonMatch) {
      throw new BadRequestException(
        'Failed to generate path. Please try again.',
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonMatch[1]);
    } catch {
      throw new BadRequestException(
        'Failed to generate path. Please try again.',
      );
    }

    const pathData = parseJson(
      GeneratedPathSchema,
      parsed,
      'careerPath.generatedPath',
      {},
    );
    if (!pathData.phases || !Array.isArray(pathData.phases)) {
      throw new BadRequestException(
        'Invalid path generated. Please try again.',
      );
    }

    return {
      pathName:
        pathData.pathName ??
        `${getCareerLevelLabel(currentLevel)} to ${getCareerLevelLabel(targetLevel)} ${track}`,
      description: pathData.description ?? '',
      estimatedWeeks: pathData.estimatedWeeks ?? 12,
      track,
      currentLevel,
      targetLevel,
      goal: goal || null,
      phases: pathData.phases,
    };
  }

  async saveGeneratedPath(
    userId: string,
    pathData: {
      pathName: string;
      description: string;
      estimatedWeeks: number;
      track: LearnCategory;
      currentLevel: CareerLevel;
      targetLevel: CareerLevel;
      goal: string | null;
      teamId?: string;
      assignUserIds?: string[];
      phases: {
        name: string;
        topics: {
          slug: string;
          title: string;
          isExisting: boolean;
          description?: string;
          estimatedMinutes?: number;
          learningObjectives?: string[];
        }[];
      }[];
    },
  ) {
    const isTeamPath = !!pathData.teamId;

    // Defense-in-depth: a free user who already spent their one AI career path
    // can't save a second, even if the client gate is bypassed.
    const plan = await this.planLimit.getUserPlan(userId);
    if (
      plan.price === 0 &&
      (await this.planLimit.hasUsedFreeCareerPath(userId))
    ) {
      throw new UpgradeRequiredException(
        "You've used your free career path. Upgrade to Pro to build more.",
      );
    }

    // Validate team access if team path
    if (isTeamPath) {
      await this.assertTeamAdminOrOwner(pathData.teamId!, userId);
    }
    // Generate unique slug
    let slug = pathData.pathName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 60);
    const existing = await this.prisma.careerPath.findUnique({
      where: { slug },
    });
    if (existing) slug = `${slug}-${Date.now().toString(36)}`;

    // Create GeneratedTopic records for new topics
    let topicOrder = 0;
    const topicInputs: {
      topicSlug: string;
      topicTitle: string;
      topicCategory: string;
      phase: string;
      order: number;
      isGenerated: boolean;
    }[] = [];

    for (const phase of pathData.phases) {
      for (const topic of phase.topics) {
        if (!topic.isExisting) {
          // Create GeneratedTopic for AI topics
          let genSlug = topic.slug
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, '-')
            .replace(/-+/g, '-')
            .substring(0, 60);
          const existingGen = await this.prisma.generatedTopic.findUnique({
            where: { slug: genSlug },
          });
          if (existingGen) genSlug = `${genSlug}-${Date.now().toString(36)}`;

          await this.prisma.generatedTopic.create({
            data: {
              slug: genSlug,
              title: topic.title,
              description:
                topic.description ||
                `AI-generated topic for ${pathData.track} career path`,
              category: pathData.track,
              level: 'INTERMEDIATE',
              estimatedMinutes: topic.estimatedMinutes || 30,
              learningObjectives: topic.learningObjectives || [],
              createdById: userId,
            },
          });
          topic.slug = genSlug;
        }

        topicInputs.push({
          topicSlug: topic.slug,
          topicTitle: topic.title,
          topicCategory: pathData.track,
          phase: phase.name,
          order: topicOrder++,
          isGenerated: !topic.isExisting,
        });
      }
    }

    // Build assignment records
    const assignmentCreates: { userId: string; progress: object }[] = [];

    if (isTeamPath && pathData.assignUserIds?.length) {
      // Validate that assigned users are team members
      const members = await this.prisma.teamMember.findMany({
        where: {
          teamId: pathData.teamId!,
          userId: { in: pathData.assignUserIds },
        },
        select: { userId: true },
      });
      const validUserIds = members.map((m) => m.userId);
      for (const uid of validUserIds) {
        assignmentCreates.push({
          userId: uid,
          progress: {
            completedTopics: [],
            currentTopicSlug: topicInputs[0]?.topicSlug,
          },
        });
      }
    } else {
      // Personal path — auto-assign the creator
      assignmentCreates.push({
        userId,
        progress: {
          completedTopics: [],
          currentTopicSlug: topicInputs[0]?.topicSlug,
        },
      });
    }

    // Create the CareerPath
    const careerPath = await this.prisma.careerPath.create({
      data: {
        name: pathData.pathName,
        slug,
        description: pathData.description,
        createdById: userId,
        isPersonal: !isTeamPath,
        teamId: pathData.teamId || null,
        isAIGenerated: true,
        track: pathData.track,
        currentLevel: pathData.currentLevel,
        targetLevel: pathData.targetLevel,
        goal: pathData.goal,
        topics: {
          create: topicInputs,
        },
        assignments: {
          create: assignmentCreates,
        },
      },
      include: {
        topics: { orderBy: { order: 'asc' } },
      },
    });

    this.logger.log(
      `User ${userId} saved AI-generated career path "${careerPath.name}" with ${topicInputs.length} topics`,
    );

    return {
      id: careerPath.id,
      name: careerPath.name,
      slug: careerPath.slug,
      description: careerPath.description,
      topicCount: topicInputs.length,
    };
  }

  private mapAssignment(a: PrismaAssignment): CareerPathAssignmentResult {
    const progress = a.progress as {
      completedTopics?: string[];
      currentTopicSlug?: string;
    } | null;
    return {
      id: a.id,
      careerPathId: a.careerPathId,
      userId: a.userId,
      user: a.user,
      progress: progress
        ? {
            completedTopics: progress.completedTopics ?? [],
            currentTopicSlug: progress.currentTopicSlug,
          }
        : null,
      assignedAt: a.assignedAt,
      updatedAt: a.updatedAt,
    };
  }
}

// Internal type helpers for raw Prisma results
interface PrismaCareerPath {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdById: string;
  teamId: string | null;
  isPersonal: boolean;
  topics: {
    id: string;
    careerPathId: string;
    topicSlug: string;
    topicTitle: string;
    topicCategory: string;
    order: number;
    isGenerated: boolean;
    createdAt: Date;
  }[];
  assignments?: PrismaAssignment[];
  createdAt: Date;
  updatedAt: Date;
}

interface PrismaAssignment {
  id: string;
  careerPathId: string;
  userId: string;
  user?: { id: string; name: string; email: string };
  progress: unknown;
  assignedAt: Date;
  updatedAt: Date;
}
