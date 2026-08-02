import {
  Injectable,
  Logger,
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import {
  Prisma,
  LearnCategory,
  LearningTrack,
  MicroLesson,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { LearnService } from './learn.service';
import { LearnGamificationService } from './learn-gamification.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';
import { buildMicroLessonPrompt, CATEGORY_META } from './learn-prompts';
import type { LearnCategorySlug } from './topics.config';
import { trackMeta } from '../rep/rep.config';
import { SubmitDailyLessonDto, SubmitTopicLessonDto } from './dto/learn.dto';
import {
  MICRO_LESSON_QUESTION_MIN,
  MICRO_LESSON_QUESTION_MAX,
  MICRO_LESSON_XP_BASE,
  MICRO_LESSON_XP_PER_CORRECT,
  MICRO_LESSON_MAX_TOKENS,
  MICRO_LESSON_MIN_BODY_WORDS,
  TOPIC_BROWSE_PRO_ONLY,
  normalizeLessonLanguage,
  userDateKey,
} from './learn-daily.config';

/**
 * A 1–5 performance rating from MCQ accuracy (0% → 1, 100% → 5), mirroring the
 * chat tutor's accuracy fallback in chat.service. Fed into completeTopic so
 * Track B level progression works for quiz-only completions. Exported for
 * tests.
 */
export function quizPerformanceRating(
  score: number,
  total: number,
): number | undefined {
  if (total <= 0) return undefined;
  return Math.max(1, Math.min(5, Math.round(1 + (score / total) * 4)));
}

// A question as stored in MicroLesson.questions (Json). The correctIndex +
// explanation are NEVER sent on GET — only after a submit.
interface StoredQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

// The LLM's raw output shape (pre-id-assignment, pre-validation).
interface RawMicroLesson {
  title: string;
  hook: string;
  body: string;
  keyPoints: string[];
  questions: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
}

export type DailyLessonStatus = 'ready' | 'completed' | 'track_complete';

export interface DailyLessonPayload {
  date: string;
  track: LearningTrack;
  status: DailyLessonStatus;
  topic: {
    slug: string;
    title: string;
    category: string;
    categoryName: string;
  } | null;
  lesson: {
    lessonId: string;
    title: string;
    hook: string;
    body: string;
    keyPoints: string[];
    estimatedMinutes: number;
  } | null;
  questions: Array<{ id: string; question: string; options: string[] }> | null;
  attempt: { score: number; total: number; completedAt: string } | null;
  streak: { current: number; longest: number; doneToday: boolean };
  // What the user will get next. On a 'completed' payload this is TOMORROW's
  // pick (pickTodaysTopic skips completed topics), so a fresh app launch can
  // render "come back tomorrow" without the cached submit response. Null on
  // 'ready'/'track_complete'.
  nextTopic: { slug: string; title: string } | null;
}

export interface DailySubmitPayload {
  score: number;
  total: number;
  results: Array<{
    id: string;
    correct: boolean;
    correctIndex: number;
    explanation: string;
  }>;
  xpEarned: number;
  streak: { current: number; longest: number; extended: boolean };
  trackProgress: {
    topicsCompleted: number;
    topicsTotal: number;
    percentComplete: number;
  };
  nextTopic: { slug: string; title: string } | null;
}

// A micro-lesson is a ~5-minute read regardless of the topic's web estimate.
const MICRO_LESSON_ESTIMATED_MINUTES = 5;

@Injectable()
export class LearnDailyService {
  private readonly logger = new Logger(LearnDailyService.name);

  // Per-instance dedupe of concurrent generations for the same (topic, lang):
  // a stampede of first-time requests shares one Claude call.
  private readonly inFlight = new Map<string, Promise<MicroLesson>>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly ai: AiService,
    private readonly learnService: LearnService,
    private readonly gamification: LearnGamificationService,
    private readonly planLimit: PlanLimitService,
  ) {}

  /**
   * Freemium gate for the topic-browse "keep learning" path. Everyone gets one
   * auto-picked daily dose (/learn/daily) for free; browsing any topic on
   * demand is unlimited practice, so it's Pro-only. Free users (plan.price ===
   * 0) get a 403 UPGRADE_REQUIRED, which the mobile client turns into the
   * paywall. Called at the very top of getTopicLesson/submitTopicLesson so a
   * free user never triggers lesson generation or earns XP off this path.
   */
  private async assertProForBrowse(userId: string): Promise<void> {
    if (!TOPIC_BROWSE_PRO_ONLY) return;
    const plan = await this.planLimit.getUserPlan(userId);
    if (plan.price === 0) {
      throw new UpgradeRequiredException(
        'Keep learning is a Pro feature. Upgrade to Pro to study any topic — ' +
          'or come back tomorrow for your daily lesson.',
      );
    }
  }

  // ─── GET /learn/daily ───────────────────────────────────────────────

  async getDaily(
    userId: string,
    trackParam?: LearningTrack,
    language?: string,
  ): Promise<DailyLessonPayload> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { primaryTrack: true, timezone: true },
    });
    const track =
      trackParam ?? user?.primaryTrack ?? LearningTrack.SYSTEM_DESIGN;
    const lang = normalizeLessonLanguage(language);
    const dateKey = userDateKey(new Date(), user?.timezone);

    const streak = await this.streakBlock(userId);

    // Already did today's dose? Return it (regardless of the requested track —
    // one dose per day, period) so the app can re-show the lesson + score.
    const attempt = await this.prisma.microLessonAttempt.findUnique({
      where: { userId_dateKey: { userId, dateKey } },
      include: { lesson: true },
    });
    if (attempt) {
      const [topic, next] = await Promise.all([
        this.prisma.learnTopic.findUnique({
          where: { slug: attempt.topicSlug },
          select: { title: true, category: true },
        }),
        // Tomorrow's pick (skips today's just-completed topic).
        this.pickTodaysTopic(userId, attempt.track),
      ]);
      return {
        date: dateKey,
        track: attempt.track,
        status: 'completed',
        topic: topic
          ? {
              slug: attempt.topicSlug,
              title: topic.title,
              category: topic.category,
              categoryName: this.categoryName(topic.category),
            }
          : null,
        lesson: this.toClientLesson(attempt.lesson),
        questions: this.sanitizeQuestions(attempt.lesson),
        attempt: {
          score: attempt.score,
          total: attempt.total,
          completedAt: attempt.completedAt.toISOString(),
        },
        streak,
        nextTopic: next ? { slug: next.slug, title: next.title } : null,
      };
    }

    // Otherwise pick today's topic and serve a fresh (or cached) lesson.
    const topic = await this.pickTodaysTopic(userId, track);
    if (!topic) {
      return {
        date: dateKey,
        track,
        status: 'track_complete',
        topic: null,
        lesson: null,
        questions: null,
        attempt: null,
        streak,
        nextTopic: null,
      };
    }

    const lesson = await this.getOrGenerateLesson(topic, lang);
    return {
      date: dateKey,
      track,
      status: 'ready',
      topic: {
        slug: topic.slug,
        title: topic.title,
        category: topic.category,
        categoryName: this.categoryName(topic.category),
      },
      lesson: this.toClientLesson(lesson),
      questions: this.sanitizeQuestions(lesson),
      attempt: null,
      streak,
      nextTopic: null,
    };
  }

  // ─── POST /learn/daily/submit ───────────────────────────────────────

  async submitDaily(
    userId: string,
    dto: SubmitDailyLessonDto,
  ): Promise<DailySubmitPayload> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { timezone: true },
    });
    const dateKey = userDateKey(new Date(), user?.timezone);

    const topic = await this.prisma.learnTopic.findUnique({
      where: { slug: dto.topicSlug },
      select: { slug: true, title: true, category: true },
    });
    if (!topic) {
      throw new BadRequestException(`Topic "${dto.topicSlug}" not found`);
    }

    // Resolve the exact lesson the learner read (pinned by lessonId when the
    // client sent it; else the active latest for this topic + default lang).
    const lesson = await this.resolveLesson(dto.lessonId, dto.topicSlug);
    const questions = this.storedQuestions(lesson);

    // Validate answer keys/values against the lesson's questions.
    for (const [qid, idx] of Object.entries(dto.answers ?? {})) {
      if (!questions.some((q) => q.id === qid)) {
        throw new BadRequestException(`Unknown question "${qid}"`);
      }
      if (!Number.isInteger(idx) || idx < 0 || idx > 3) {
        throw new BadRequestException(
          `Answer for "${qid}" must be an option index 0–3`,
        );
      }
    }

    // Grade. Unanswered questions count as wrong.
    const results = questions.map((q) => {
      const chosen = dto.answers?.[q.id];
      return {
        id: q.id,
        correct: chosen === q.correctIndex,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      };
    });
    const score = results.filter((r) => r.correct).length;
    const total = questions.length;
    const xpEarned = MICRO_LESSON_XP_BASE + MICRO_LESSON_XP_PER_CORRECT * score;

    // Snapshot the streak BEFORE completing, so we can report whether this
    // dose extended it (was the user not yet active today?).
    const prevStreak = await this.streakBlock(userId);

    // One-per-day gate: create the attempt FIRST. The unique(userId, dateKey)
    // makes a concurrent/repeat submit throw P2002 → 409, before any side
    // effects run.
    try {
      await this.prisma.microLessonAttempt.create({
        data: {
          userId,
          lessonId: lesson.id,
          topicSlug: dto.topicSlug,
          track: dto.track,
          dateKey,
          answers: dto.answers as Prisma.InputJsonValue,
          score,
          total,
          xpEarned,
        },
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException(
          "You've already completed today's lesson — come back tomorrow.",
        );
      }
      throw err;
    }

    // Mark the underlying topic complete (web parity: completedTopics, XP,
    // streak, leaderboard, achievements, mastery, schedule). Idempotent if the
    // topic was already completed on the web. The 1–5 rating derived from quiz
    // accuracy (0% → 1, 100% → 5, like the chat tutor's accuracy fallback)
    // feeds Track B level progression so MCQ-only learners can be promoted.
    await this.learnService.completeTopic(
      userId,
      dto.topicSlug,
      xpEarned,
      topic.category,
      quizPerformanceRating(score, total),
    );
    // completeTopic ticks the global streak fire-and-forget; tick again for a
    // synchronous read (a second same-day tick is a no-op).
    await this.gamification.tickGlobalStreak(userId).catch(() => undefined);
    const newStreak = await this.streakBlock(userId);

    const trackProgress = await this.trackProgress(userId, dto.track);
    const next = await this.pickTodaysTopic(userId, dto.track);

    this.logger.log(
      `User ${userId} completed daily lesson ${lesson.id} (${dto.topicSlug}) ${score}/${total}, +${xpEarned} XP`,
    );

    return {
      score,
      total,
      results,
      xpEarned,
      streak: {
        current: newStreak.current,
        longest: newStreak.longest,
        extended: !prevStreak.doneToday,
      },
      trackProgress,
      nextTopic: next ? { slug: next.slug, title: next.title } : null,
    };
  }

  // ─── GET /learn/daily/lesson/:topicSlug (topic-browse, off the dose) ─

  /**
   * A specific topic's lesson + MCQ, for the Learn tab. Unlike the daily dose
   * this is NOT gated to one-per-day and never records a MicroLessonAttempt —
   * it's free browsing. `status: 'completed'` just reflects that the topic is
   * already in the learner's completedTopics (no per-topic score is kept).
   */
  async getTopicLesson(
    userId: string,
    topicSlug: string,
    language?: string,
  ): Promise<DailyLessonPayload> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { primaryTrack: true, timezone: true },
    });
    const lang = normalizeLessonLanguage(language);
    const dateKey = userDateKey(new Date(), user?.timezone);

    const topic = await this.prisma.learnTopic.findUnique({
      where: { slug: topicSlug },
      select: { slug: true, title: true, category: true, isActive: true },
    });
    if (!topic || !topic.isActive) {
      throw new NotFoundException(`Topic "${topicSlug}" not found`);
    }

    const track =
      this.trackForCategory(topic.category) ??
      user?.primaryTrack ??
      LearningTrack.SYSTEM_DESIGN;

    const [streak, profile] = await Promise.all([
      this.streakBlock(userId),
      this.prisma.learnerProfile.findUnique({
        where: { userId_category: { userId, category: topic.category } },
        select: { completedTopics: true },
      }),
    ]);
    const completed = profile?.completedTopics.includes(topicSlug) ?? false;

    // Free users may re-open a topic they've ALREADY completed (read-only
    // review — the quiz submit stays Pro-gated). Studying a new topic on
    // demand is still Pro-only, so gate only when it isn't a review.
    if (!completed) {
      await this.assertProForBrowse(userId);
    }

    const lesson = await this.getOrGenerateLesson(
      { slug: topic.slug, title: topic.title, category: topic.category },
      lang,
    );
    return {
      date: dateKey,
      track,
      status: completed ? 'completed' : 'ready',
      topic: {
        slug: topic.slug,
        title: topic.title,
        category: topic.category,
        categoryName: this.categoryName(topic.category),
      },
      lesson: this.toClientLesson(lesson),
      questions: this.sanitizeQuestions(lesson),
      attempt: null,
      streak,
      nextTopic: null,
    };
  }

  // ─── POST /learn/daily/lesson/:topicSlug/submit ─────────────────────

  /**
   * Grade a topic-browse quiz. Marks the topic complete (XP + streak parity via
   * completeTopic, idempotent) but — unlike submitDaily — never creates the
   * once-per-day MicroLessonAttempt, so browsing a topic doesn't spend the
   * daily dose.
   */
  async submitTopicLesson(
    userId: string,
    topicSlug: string,
    dto: SubmitTopicLessonDto,
  ): Promise<DailySubmitPayload> {
    await this.assertProForBrowse(userId);
    const topic = await this.prisma.learnTopic.findUnique({
      where: { slug: topicSlug },
      select: { slug: true, title: true, category: true },
    });
    if (!topic) {
      throw new NotFoundException(`Topic "${topicSlug}" not found`);
    }

    const lesson = await this.resolveLesson(dto.lessonId, topicSlug);
    const questions = this.storedQuestions(lesson);

    // Validate answer keys/values against the lesson's questions.
    for (const [qid, idx] of Object.entries(dto.answers ?? {})) {
      if (!questions.some((q) => q.id === qid)) {
        throw new BadRequestException(`Unknown question "${qid}"`);
      }
      if (!Number.isInteger(idx) || idx < 0 || idx > 3) {
        throw new BadRequestException(
          `Answer for "${qid}" must be an option index 0–3`,
        );
      }
    }

    // Grade. Unanswered questions count as wrong.
    const results = questions.map((q) => {
      const chosen = dto.answers?.[q.id];
      return {
        id: q.id,
        correct: chosen === q.correctIndex,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      };
    });
    const score = results.filter((r) => r.correct).length;
    const total = questions.length;

    // Already completed? Grade for review but award NOTHING — there's no
    // once-per-day gate on this path, so re-completing would otherwise farm XP
    // (completeTopic increments xp unconditionally).
    const profile = await this.prisma.learnerProfile.findUnique({
      where: { userId_category: { userId, category: topic.category } },
      select: { completedTopics: true },
    });
    const alreadyCompleted =
      profile?.completedTopics.includes(topicSlug) ?? false;

    const prevStreak = await this.streakBlock(userId);
    const xpEarned = alreadyCompleted
      ? 0
      : MICRO_LESSON_XP_BASE + MICRO_LESSON_XP_PER_CORRECT * score;

    if (!alreadyCompleted) {
      // Mark the topic complete (web parity). No MicroLessonAttempt row: this
      // path deliberately doesn't consume the daily dose. Quiz-accuracy rating
      // feeds Track B level progression, same as submitDaily.
      await this.learnService.completeTopic(
        userId,
        topicSlug,
        xpEarned,
        topic.category,
        quizPerformanceRating(score, total),
      );
      await this.gamification.tickGlobalStreak(userId).catch(() => undefined);
    }
    const newStreak = await this.streakBlock(userId);

    const track =
      this.trackForCategory(topic.category) ?? LearningTrack.SYSTEM_DESIGN;
    const trackProgress = await this.trackProgress(userId, track);
    const next = await this.pickTodaysTopic(userId, track);

    this.logger.log(
      `User ${userId} ${alreadyCompleted ? 're-reviewed' : 'completed'} topic lesson ${lesson.id} (${topicSlug}) ${score}/${total}, +${xpEarned} XP (browse)`,
    );

    return {
      score,
      total,
      results,
      xpEarned,
      streak: {
        current: newStreak.current,
        longest: newStreak.longest,
        extended: !alreadyCompleted && !prevStreak.doneToday,
      },
      trackProgress,
      nextTopic: next ? { slug: next.slug, title: next.title } : null,
    };
  }

  // ─── GET /learn/daily/audio (text side) ─────────────────────────────

  /**
   * Resolve today's lesson and return the id + the plain text to synthesize
   * (title + hook + body). Serves the completed dose's lesson when the user
   * already finished today, so audio replay works.
   */
  async getDailyAudioText(
    userId: string,
    trackParam?: LearningTrack,
    lang?: string,
  ): Promise<{ lessonId: string; text: string }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { primaryTrack: true, timezone: true },
    });
    const track =
      trackParam ?? user?.primaryTrack ?? LearningTrack.SYSTEM_DESIGN;
    const language = normalizeLessonLanguage(lang);
    const dateKey = userDateKey(new Date(), user?.timezone);

    const attempt = await this.prisma.microLessonAttempt.findUnique({
      where: { userId_dateKey: { userId, dateKey } },
      include: { lesson: true },
    });
    const lesson =
      attempt?.lesson ?? (await this.lessonForToday(userId, track, language));
    if (!lesson) {
      throw new BadRequestException('No lesson available for today.');
    }
    const text = `${lesson.title}. ${lesson.hook} ${lesson.body}`;
    return { lessonId: lesson.id, text };
  }

  /**
   * Spoken text for a specific topic's lesson (Learn-tab read-along audio).
   * Same gating as getTopicLesson: a free user may only hear a topic they've
   * already completed (review); a new topic on demand stays Pro-only.
   */
  async getTopicAudioText(
    userId: string,
    topicSlug: string,
    lang?: string,
  ): Promise<{ lessonId: string; text: string }> {
    const language = normalizeLessonLanguage(lang);
    const topic = await this.prisma.learnTopic.findUnique({
      where: { slug: topicSlug },
      select: { slug: true, title: true, category: true, isActive: true },
    });
    if (!topic || !topic.isActive) {
      throw new NotFoundException(`Topic "${topicSlug}" not found`);
    }
    const profile = await this.prisma.learnerProfile.findUnique({
      where: { userId_category: { userId, category: topic.category } },
      select: { completedTopics: true },
    });
    const completed = profile?.completedTopics.includes(topicSlug) ?? false;
    if (!completed) {
      await this.assertProForBrowse(userId);
    }
    const lesson = await this.getOrGenerateLesson(
      { slug: topic.slug, title: topic.title, category: topic.category },
      language,
    );
    const text = `${lesson.title}. ${lesson.hook} ${lesson.body}`;
    return { lessonId: lesson.id, text };
  }

  // ─── Topic selection ────────────────────────────────────────────────

  /**
   * The next topic for the user in this track: the most-recently-active
   * in-progress category's currentTopicSlug (if active + uncompleted), else the
   * first uncompleted active topic in track order. Null → track complete.
   * Transplant of RepService.getContinueTrack's current-topic logic.
   */
  async pickTodaysTopic(
    userId: string,
    track: LearningTrack,
  ): Promise<{ slug: string; title: string; category: LearnCategory } | null> {
    const categories = trackMeta(track).categories;
    if (categories.length === 0) return null;

    const profiles = await this.prisma.learnerProfile.findMany({
      where: { userId, category: { in: categories } },
      select: {
        completedTopics: true,
        currentTopicSlug: true,
        lastActivityAt: true,
      },
    });

    // Prefer the most recently active in-progress topic.
    const inProgress = profiles
      .filter((p) => p.currentTopicSlug)
      .sort(
        (a, b) =>
          (b.lastActivityAt?.getTime() ?? 0) -
          (a.lastActivityAt?.getTime() ?? 0),
      );
    const completed = profiles.flatMap((p) => p.completedTopics);
    if (inProgress.length > 0) {
      const topic = await this.prisma.learnTopic.findUnique({
        where: { slug: inProgress[0].currentTopicSlug! },
        select: { slug: true, title: true, category: true, isActive: true },
      });
      if (topic?.isActive && !completed.includes(topic.slug)) {
        return {
          slug: topic.slug,
          title: topic.title,
          category: topic.category,
        };
      }
    }

    // Else the first uncompleted active topic in track order.
    const next = await this.prisma.learnTopic.findFirst({
      where: {
        isActive: true,
        category: { in: categories },
        ...(completed.length ? { slug: { notIn: completed } } : {}),
      },
      orderBy: [{ level: 'asc' }, { order: 'asc' }],
      select: { slug: true, title: true, category: true },
    });
    return next ?? null;
  }

  // ─── Lesson generation + cache ──────────────────────────────────────

  private async lessonForToday(
    userId: string,
    track: LearningTrack,
    language: string,
  ): Promise<MicroLesson | null> {
    const topic = await this.pickTodaysTopic(userId, track);
    if (!topic) return null;
    return this.getOrGenerateLesson(topic, language);
  }

  private async getOrGenerateLesson(
    topic: { slug: string; title: string; category: LearnCategory },
    language: string,
  ): Promise<MicroLesson> {
    const existing = await this.prisma.microLesson.findFirst({
      where: { topicSlug: topic.slug, language, isActive: true },
      orderBy: { version: 'desc' },
    });
    if (existing) return existing;

    const key = `${topic.slug}|${language}`;
    const pending = this.inFlight.get(key);
    if (pending) return pending;

    const promise = this.generateAndPersist(topic, language)
      .catch(async (err) => {
        // Generation failed. Rather than 500 the user's one daily session, fall
        // back to any previously-generated version (even a deactivated one)
        // before giving up. Rethrow only when there's truly nothing to serve.
        const stale = await this.prisma.microLesson.findFirst({
          where: { topicSlug: topic.slug, language },
          orderBy: { version: 'desc' },
        });
        if (stale) {
          this.logger.warn(
            `Generation failed for ${topic.slug}/${language}; serving stale v${stale.version}: ${(err as Error).message}`,
          );
          return stale;
        }
        throw err;
      })
      .finally(() => {
        this.inFlight.delete(key);
      });
    this.inFlight.set(key, promise);
    return promise;
  }

  private async generateAndPersist(
    topic: { slug: string; title: string; category: LearnCategory },
    language: string,
  ): Promise<MicroLesson> {
    // Load the full topic for its description + objectives.
    const full = await this.prisma.learnTopic.findUnique({
      where: { slug: topic.slug },
      select: {
        slug: true,
        title: true,
        description: true,
        learningObjectives: true,
        category: true,
      },
    });
    if (!full) {
      throw new NotFoundException(`Topic "${topic.slug}" not found`);
    }

    this.logger.log(
      `No micro-lesson cached for (${topic.slug}, ${language}); generating via Claude…`,
    );
    const prompt = buildMicroLessonPrompt(
      {
        slug: full.slug,
        title: full.title,
        description: full.description,
        learningObjectives: full.learningObjectives,
        category: full.category as unknown as LearnCategorySlug,
      },
      language,
    );

    let raw: RawMicroLesson | null = null;
    let usedModel: string | undefined;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const { text, usage } = await this.ai.generateText(
          'Generate the daily lesson now.',
          { system: prompt, maxTokens: MICRO_LESSON_MAX_TOKENS },
        );
        raw = this.parseAndValidateLesson(text);
        usedModel = usage.model;
        break;
      } catch (err) {
        this.logger.warn(
          `Micro-lesson generation attempt ${attempt} failed for ${topic.slug}/${language}: ${(err as Error).message}`,
        );
        if (attempt === 2) {
          throw new InternalServerErrorException(
            "Could not generate today's lesson. Please try again.",
          );
        }
      }
    }
    if (!raw) {
      throw new InternalServerErrorException(
        "Could not generate today's lesson. Please try again.",
      );
    }

    const questions: StoredQuestion[] = raw.questions.map((q, i) => ({
      id: `q${i + 1}`,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    }));

    try {
      return await this.prisma.$transaction(async (tx) => {
        const newest = await tx.microLesson.findFirst({
          where: { topicSlug: topic.slug, language },
          orderBy: { version: 'desc' },
          select: { version: true },
        });
        return tx.microLesson.create({
          data: {
            topicSlug: topic.slug,
            language,
            version: (newest?.version ?? 0) + 1,
            title: raw.title,
            hook: raw.hook,
            body: raw.body,
            keyPoints: raw.keyPoints,
            questions: questions as unknown as Prisma.InputJsonValue,
            model: usedModel,
          },
        });
      });
    } catch (err) {
      // Cross-instance race: another node persisted v1 first (unique on
      // topicSlug+language+version). Re-read the winner.
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        const raced = await this.prisma.microLesson.findFirst({
          where: { topicSlug: topic.slug, language, isActive: true },
          orderBy: { version: 'desc' },
        });
        if (raced) return raced;
      }
      throw err;
    }
  }

  private parseAndValidateLesson(rawText: string): RawMicroLesson {
    const trimmed = rawText.trim();
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) {
      throw new Error('Response did not contain a JSON object');
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed.slice(start, end + 1));
    } catch {
      throw new Error('Response was not valid JSON');
    }
    const obj = parsed as Partial<RawMicroLesson> & {
      keyPoints?: unknown;
      questions?: unknown;
    };

    if (typeof obj.title !== 'string' || obj.title.trim().length < 3) {
      throw new Error("Missing/short 'title'");
    }
    if (typeof obj.hook !== 'string' || obj.hook.trim().length < 5) {
      throw new Error("Missing/short 'hook'");
    }
    if (typeof obj.body !== 'string') {
      throw new Error("Missing 'body'");
    }
    const wordCount = obj.body.trim().split(/\s+/).length;
    if (wordCount < MICRO_LESSON_MIN_BODY_WORDS) {
      throw new Error(`Body too short (${wordCount} words)`);
    }
    if (
      !Array.isArray(obj.keyPoints) ||
      obj.keyPoints.length < 3 ||
      obj.keyPoints.length > 6 ||
      !obj.keyPoints.every((k) => typeof k === 'string' && k.length > 0)
    ) {
      throw new Error('keyPoints must be 3–6 non-empty strings');
    }
    if (
      !Array.isArray(obj.questions) ||
      obj.questions.length < MICRO_LESSON_QUESTION_MIN ||
      obj.questions.length > MICRO_LESSON_QUESTION_MAX
    ) {
      throw new Error(
        `questions must be ${MICRO_LESSON_QUESTION_MIN}–${MICRO_LESSON_QUESTION_MAX} entries`,
      );
    }
    obj.questions.forEach((q, i) => {
      const qq = q as Record<string, unknown>;
      if (typeof qq.question !== 'string' || qq.question.length < 5) {
        throw new Error(`Question ${i + 1} missing/invalid 'question'`);
      }
      if (
        !Array.isArray(qq.options) ||
        qq.options.length !== 4 ||
        !qq.options.every((o) => typeof o === 'string' && o.length > 0)
      ) {
        throw new Error(
          `Question ${i + 1} must have 4 non-empty string options`,
        );
      }
      if (
        !Number.isInteger(qq.correctIndex) ||
        (qq.correctIndex as number) < 0 ||
        (qq.correctIndex as number) > 3
      ) {
        throw new Error(`Question ${i + 1} correctIndex must be 0–3`);
      }
      if (typeof qq.explanation !== 'string' || qq.explanation.length < 5) {
        throw new Error(`Question ${i + 1} missing 'explanation'`);
      }
    });

    return {
      title: obj.title,
      hook: obj.hook,
      body: obj.body,
      keyPoints: obj.keyPoints,
      questions: obj.questions.map((q) => ({
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      })),
    };
  }

  // ─── Helpers ────────────────────────────────────────────────────────

  private async resolveLesson(
    lessonId: string | undefined,
    topicSlug: string,
  ): Promise<MicroLesson> {
    if (lessonId) {
      const byId = await this.prisma.microLesson.findUnique({
        where: { id: lessonId },
      });
      if (byId && byId.topicSlug === topicSlug) return byId;
    }
    const latest = await this.prisma.microLesson.findFirst({
      where: { topicSlug, language: 'en', isActive: true },
      orderBy: { version: 'desc' },
    });
    if (!latest) {
      throw new BadRequestException(
        `No lesson found for topic "${topicSlug}". Load the lesson first.`,
      );
    }
    return latest;
  }

  private storedQuestions(lesson: MicroLesson): StoredQuestion[] {
    return (lesson.questions as unknown as StoredQuestion[]) ?? [];
  }

  private sanitizeQuestions(
    lesson: MicroLesson | null,
  ): Array<{ id: string; question: string; options: string[] }> | null {
    if (!lesson) return null;
    return this.storedQuestions(lesson).map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options,
    }));
  }

  private toClientLesson(lesson: MicroLesson | null) {
    if (!lesson) return null;
    return {
      lessonId: lesson.id,
      title: lesson.title,
      hook: lesson.hook,
      body: lesson.body,
      keyPoints: lesson.keyPoints,
      estimatedMinutes: MICRO_LESSON_ESTIMATED_MINUTES,
    };
  }

  private categoryName(category: LearnCategory): string {
    return (
      CATEGORY_META[category as unknown as LearnCategorySlug]?.name ?? category
    );
  }

  /** The track that owns a category (first match in track order), or null. */
  private trackForCategory(category: LearnCategory): LearningTrack | null {
    for (const track of Object.values(LearningTrack)) {
      const categories = trackMeta(track).categories;
      if (categories.includes(category)) return track;
    }
    return null;
  }

  private async streakBlock(
    userId: string,
  ): Promise<{ current: number; longest: number; doneToday: boolean }> {
    try {
      const s = await this.gamification.getGlobalStreak(userId);
      return {
        current: s.currentStreak,
        longest: s.longestStreak,
        doneToday: s.activeToday,
      };
    } catch {
      return { current: 0, longest: 0, doneToday: false };
    }
  }

  private async trackProgress(
    userId: string,
    track: LearningTrack,
  ): Promise<{
    topicsCompleted: number;
    topicsTotal: number;
    percentComplete: number;
  }> {
    const categories = trackMeta(track).categories;
    const [profiles, topicGroups] = await Promise.all([
      this.prisma.learnerProfile.findMany({
        where: { userId, category: { in: categories } },
        select: { completedTopics: true },
      }),
      this.prisma.learnTopic.groupBy({
        by: ['category'],
        where: { isActive: true, category: { in: categories } },
        _count: true,
      }),
    ]);
    const topicsTotal = topicGroups.reduce((sum, g) => sum + g._count, 0);
    const topicsCompleted = profiles.reduce(
      (sum, p) => sum + p.completedTopics.length,
      0,
    );
    const percentComplete =
      topicsTotal === 0 ? 0 : Math.round((topicsCompleted / topicsTotal) * 100);
    return { topicsCompleted, topicsTotal, percentComplete };
  }
}
