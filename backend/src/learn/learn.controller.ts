import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  Logger,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { LearnService } from './learn.service';
import { AssessmentService } from './assessment.service';
import { LearnCachePrewarmService } from './learn-cache-prewarm.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AdminGuard } from '../common/guards/admin.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import {
  CategoryBodyDto,
  SubmitAssessmentMCQDto,
  UpdatePathDto,
  StartTopicBodyDto,
  CompleteTopicBodyDto,
  CompleteDeepDiveDto,
  ExerciseResultDto,
  SearchTopicsDto,
  SearchGlobalTopicsDto,
  GenerateTopicDto,
  SubmitLearnFeedbackDto,
  SetPresentationModeDto,
  PrewarmCacheDto,
} from './dto/learn.dto';
import {
  TRACK_TO_BRANCHES,
  UNIVERSAL_BRANCHES,
  getAllowedBranchesForTracks,
} from '../common/constants/learning-tracks';
import { AccountType, LearningTrack } from '@prisma/client';

@Controller('learn')
@UseGuards(JwtAuthGuard)
export class LearnController {
  private readonly logger = new Logger(LearnController.name);

  constructor(
    private learnService: LearnService,
    private assessmentService: AssessmentService,
    private prewarmService: LearnCachePrewarmService,
    private prisma: PrismaService,
    private planLimitService: PlanLimitService,
  ) {}

  @Get('categories')
  // Cheap, idempotent read fetched on every Learn/Design page load (often
  // alongside other parallel reads). The throttlers are named short/medium/long
  // — a `default` key matched nothing and was a silent no-op, so this route was
  // still bound by the global short 3/1s and 429'd under normal fan-out. Relax
  // `short`; medium (20/10s) + long (60/60s) still bound abuse.
  @Throttle({ short: { limit: 30, ttl: 1000 } })
  async getCategories(
    @CurrentUser('id') userId: string,
    @Query('track') trackOverride?: string,
  ) {
    const [user, userPlan] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          accountType: true,
          primaryTrack: true,
          additionalTracks: true,
        },
      }),
      this.planLimitService.getUserPlan(userId),
    ]);
    const result = await this.learnService.getCategories(userId);

    // Enterprise users or plans with unlimited tracks see everything
    if (
      user?.accountType === AccountType.ENTERPRISE ||
      userPlan.limits.learnTracks === -1
    ) {
      return result;
    }

    // If a specific track is requested (e.g. /learn/track/mobile-dev), show just that branch
    if (
      trackOverride &&
      Object.values(LearningTrack).includes(trackOverride as LearningTrack)
    ) {
      const overrideBranches = new Set([
        ...(TRACK_TO_BRANCHES[trackOverride as LearningTrack] ?? []),
        ...UNIVERSAL_BRANCHES,
      ]);
      const filtered = result.branches
        .filter((branch) => overrideBranches.has(branch.slug))
        .filter((branch) => branch.categories.length > 0);
      return { ...result, branches: filtered };
    }

    // Build the set of allowed branches from primary track + additional tracks + universal
    const userTracks: LearningTrack[] = [
      user?.primaryTrack ?? LearningTrack.SYSTEM_DESIGN,
      ...(user?.additionalTracks ?? []),
    ];

    const allowedBranches = getAllowedBranchesForTracks(userTracks);

    const filteredBranches = result.branches
      .filter((branch) => allowedBranches.has(branch.slug))
      .filter((branch) => branch.categories.length > 0);
    return { ...result, branches: filteredBranches };
  }

  // Cheap, idempotent per-user read. Several views legitimately fetch progress
  // for multiple categories in parallel (e.g. the company-prep detail page fans
  // out one call per focus-area category), which trips the global `short`
  // throttle of 3/1s and 429s the extra requests. Relax `short` for this read
  // route; `medium` (20/10s) and `long` (60/60s) still bound abuse.
  @Throttle({ short: { limit: 20, ttl: 1000 } })
  @Get('profile')
  getProfile(
    @CurrentUser('id') userId: string,
    @Query('category') category?: string,
  ) {
    return this.learnService.getProgress(userId, category);
  }

  @Get('assess/mcq')
  getAssessmentMCQ(
    @CurrentUser('id') userId: string,
    @Query('category') category?: string,
    @Query('language') language?: string,
  ) {
    return this.assessmentService.getAssessmentForUser(
      userId,
      category,
      language,
    );
  }

  @Post('assess/mcq/submit')
  submitAssessmentMCQ(
    @CurrentUser('id') userId: string,
    @Body() body: SubmitAssessmentMCQDto,
  ) {
    return this.assessmentService.submitAssessment(
      userId,
      body.setId,
      body.answers,
      body.category,
      body.dialect,
    );
  }

  @Post('assess/skip')
  skipAssessment(
    @CurrentUser('id') userId: string,
    @Body() body: CategoryBodyDto,
    @Query('category') categoryQuery?: string,
  ) {
    const category = body.category ?? categoryQuery;
    return this.learnService.skipAssessment(
      userId,
      category,
      body.language,
      body.dialect,
    );
  }

  @Get('topic/:slug')
  getTopicBySlug(@Param('slug') slug: string) {
    return this.learnService.getTopicBySlug(slug);
  }

  // Idempotent read fetched on Learn/Design dashboards next to other parallel
  // reads; relax `short` so normal fan-out doesn't trip the global 3/1s.
  @Throttle({ short: { limit: 30, ttl: 1000 } })
  @Get('design-challenges')
  listDesignChallenges() {
    return this.learnService.listDesignChallenges();
  }

  @Throttle({ short: { limit: 30, ttl: 1000 } })
  @Get('capstones')
  getCapstones(
    @CurrentUser('id') userId: string,
    @Query('category') category?: string,
  ) {
    return this.learnService.getCapstones(userId, category);
  }

  // Fetched on-demand per category (career-path builder switches categories,
  // learning-path views fan out). Relax `short` so rapid category switches and
  // parallel loads don't hit the global 3/1s throttle.
  @Throttle({ short: { limit: 30, ttl: 1000 } })
  @Get('topics')
  async getTopics(
    @CurrentUser('id') userId: string,
    @Query('category') category?: string,
  ) {
    try {
      const membership = await this.prisma.teamMember.findFirst({
        where: { userId },
        include: { team: { select: { settings: true } } },
        orderBy: { joinedAt: 'desc' },
      });
      const teamSettings = membership?.team?.settings as {
        hideInterview?: boolean;
        learningPath?: { category: string; topicOrder: string[] }[];
      } | null;
      return this.learnService.getTopics(userId, category, teamSettings);
    } catch (err) {
      this.logger.error(
        `getTopics failed for category=${category}: ${err instanceof Error ? err.message : String(err)}`,
        err instanceof Error ? err.stack : undefined,
      );
      throw err;
    }
  }

  @Patch('path')
  updatePath(@CurrentUser('id') userId: string, @Body() body: UpdatePathDto) {
    return this.learnService.updateCustomPath(
      userId,
      body.category,
      body.topicOrder,
    );
  }

  @Post('topics/:slug/start')
  startTopic(
    @CurrentUser('id') userId: string,
    @Param('slug') slug: string,
    @Body() body: StartTopicBodyDto,
    @Query('category') categoryQuery?: string,
  ) {
    const category = body.category ?? categoryQuery;
    return this.learnService.startTopic(
      userId,
      slug,
      category,
      body.language,
      body.forceNew,
      body.difficultyTier,
      body.isDeepDive,
      body.presentationMode,
      body.pathId,
    );
  }

  @Post('topics/:slug/complete-deep-dive')
  completeDeepDive(
    @CurrentUser('id') userId: string,
    @Param('slug') slug: string,
    @Body() body: CompleteDeepDiveDto,
    @Query('category') categoryQuery?: string,
  ) {
    const category = body.category ?? categoryQuery;
    return this.learnService.completeDeepDive(
      userId,
      slug,
      body.xpEarned ?? 150,
      category,
    );
  }

  @Post('topics/:slug/complete')
  completeTopic(
    @CurrentUser('id') userId: string,
    @Param('slug') slug: string,
    @Body() body: CompleteTopicBodyDto,
    @Query('category') categoryQuery?: string,
  ) {
    const category = body.category ?? categoryQuery;
    return this.learnService.completeTopic(
      userId,
      slug,
      body.xpEarned ?? 75,
      category,
    );
  }

  @Post('exercise-result')
  recordExerciseResult(
    @CurrentUser('id') userId: string,
    @Body() body: ExerciseResultDto,
  ) {
    return this.learnService.recordExerciseResult(
      userId,
      body.sessionId,
      body.correct,
      body.xp ?? 0,
    );
  }

  // Switch a live Learn session between 'adventure' and 'calm' delivery mid-lesson.
  @Patch('sessions/:id/presentation-mode')
  setPresentationMode(
    @CurrentUser('id') userId: string,
    @Param('id') sessionId: string,
    @Body() body: SetPresentationModeDto,
  ) {
    return this.learnService.setPresentationMode(userId, sessionId, body.mode);
  }

  @Post('topics/search')
  searchTopics(@Body() body: SearchTopicsDto) {
    return this.learnService.searchTopics(body.query ?? '', body.category);
  }

  // Dashboard "what do you want to learn?" search: track-grouped results across
  // the whole catalogue + the user's generated topics, with per-track access and
  // the free-generation lock state. Needs the user (access flags + gen lock).
  @Post('topics/search-global')
  searchGlobal(
    @CurrentUser('id') userId: string,
    @Body() body: SearchGlobalTopicsDto,
  ) {
    return this.learnService.searchTopicsGlobal(userId, body.query ?? '');
  }

  @Post('topics/generate')
  async generateTopic(
    @CurrentUser('id') userId: string,
    @Body() body: GenerateTopicDto,
  ) {
    return this.learnService.generatePersonalTopic(
      userId,
      body.topicRequest,
      body.category,
    );
  }

  @Get('topics/generated')
  getMyGeneratedTopics(@CurrentUser('id') userId: string) {
    return this.learnService.getMyGeneratedTopics(userId);
  }

  @Get('topics/generated/:slug')
  getGeneratedTopicBySlug(@Param('slug') slug: string) {
    return this.learnService.getGeneratedTopicBySlug(slug);
  }

  @Post('topics/generated/:slug/start')
  async startGeneratedTopic(
    @CurrentUser('id') userId: string,
    @Param('slug') slug: string,
    @Body() body: StartTopicBodyDto,
  ) {
    return this.learnService.startGeneratedTopic(userId, slug, body.language);
  }

  @Get('challenges/:id/parts')
  getChallengeParts(
    @CurrentUser('id') userId: string,
    @Param('id') challengeId: string,
  ) {
    return this.learnService.getChallengeParts(userId, challengeId);
  }

  @Get('topics/:slug/flashcards')
  getFlashcards(
    @CurrentUser('id') userId: string,
    @Param('slug') slug: string,
  ) {
    return this.learnService.getFlashcardsForTopic(userId, slug);
  }

  @Get('first-loop')
  getFirstLoopProgress(@CurrentUser('id') userId: string) {
    return this.learnService.getFirstLoopProgress(userId);
  }

  @Post('certificates')
  saveCertificate(
    @CurrentUser('id') userId: string,
    @Body()
    body: {
      topicSlug: string;
      topicTitle: string;
      category: string;
      imageUrl: string;
      certId: string;
      xpEarned?: number;
      performanceRating?: number;
    },
  ) {
    return this.learnService.saveCertificate(userId, body);
  }

  @Get('certificates')
  getCertificates(@CurrentUser('id') userId: string) {
    return this.learnService.getCertificates(userId);
  }

  @Post('feedback')
  submitLearnFeedback(
    @CurrentUser('id') userId: string,
    @Body() body: SubmitLearnFeedbackDto,
  ) {
    return this.learnService.submitLearnFeedback(userId, body);
  }

  @Get('feedback/can-show')
  canShowFeedback(@CurrentUser('id') userId: string) {
    return this.learnService.canShowFeedback(userId);
  }

  /**
   * Admin: manually pre-warm the ROOT (first turn) of Learn lessons into the DB
   * conversation cache. Forces a run regardless of LEARN_CACHE_PREWARM so it can
   * be validated before enabling the nightly cron. Bounded by maxCombos.
   */
  @UseGuards(AdminGuard)
  @Post('admin/cache/prewarm')
  prewarmCache(@Body() body: PrewarmCacheDto) {
    return this.prewarmService.prewarmRootTurns({
      force: true,
      maxCombos: body?.maxCombos,
      languages: body?.languages,
      presentationModes: body?.presentationModes,
    });
  }
}
