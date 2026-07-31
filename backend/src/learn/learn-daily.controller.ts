import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Res,
  HttpException,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { TtsService } from '../tts/tts.service';
import { LearnDailyService } from './learn-daily.service';
import { isArabicLang } from '../rep/rep.config';
import {
  FREE_LESSON_TTS_DAILY_LIMIT,
  normalizeLessonLanguage,
  stripMarkdownForSpeech,
} from './learn-daily.config';
import {
  DailyLessonQueryDto,
  DailyAudioQueryDto,
  SubmitDailyLessonDto,
  TopicLessonQueryDto,
  SubmitTopicLessonDto,
} from './dto/learn.dto';

// Lesson audio follows the /rep/daily/audio cost model: fixed server-side text
// (the lesson body), so output is deterministic per (lessonId, lang, gender)
// and cacheable. A 5-minute lesson mp3 is a few MB, so the cache cap is small —
// the mobile file cache + Cache-Control carry the real load.
const LESSON_AUDIO_CACHE = new Map<string, Buffer>();
const LESSON_AUDIO_CACHE_MAX = 16;

// Per-user/day soft TTS cap for FREE users (Pro skips it).
const lessonTtsDailyUsage = new Map<string, { day: number; count: number }>();

@ApiTags('learn')
@Controller('learn/daily')
@UseGuards(JwtAuthGuard)
export class LearnDailyController {
  constructor(
    private readonly dailyService: LearnDailyService,
    private readonly ttsService: TtsService,
    private readonly planLimit: PlanLimitService,
  ) {}

  @ApiOperation({
    summary: "Today's condensed 5-minute lesson + MCQs for a track",
  })
  @Throttle({ medium: { limit: 30, ttl: 10000 } })
  @Get()
  getDaily(
    @CurrentUser('id') userId: string,
    @Query() query: DailyLessonQueryDto,
  ) {
    return this.dailyService.getDaily(userId, query.track, query.language);
  }

  @ApiOperation({ summary: "Submit today's lesson MCQ answers" })
  @Throttle({ long: { limit: 6, ttl: 60000 } })
  @Post('submit')
  submit(@CurrentUser('id') userId: string, @Body() dto: SubmitDailyLessonDto) {
    return this.dailyService.submitDaily(userId, dto);
  }

  @ApiOperation({
    summary: "A specific topic's lesson + MCQs (Learn tab; off the daily dose)",
  })
  @Throttle({ medium: { limit: 30, ttl: 10000 } })
  @Get('lesson/:topicSlug')
  getTopicLesson(
    @CurrentUser('id') userId: string,
    @Param('topicSlug') topicSlug: string,
    @Query() query: TopicLessonQueryDto,
  ) {
    return this.dailyService.getTopicLesson(userId, topicSlug, query.language);
  }

  @ApiOperation({ summary: "Submit a topic-browse lesson's MCQ answers" })
  @Throttle({ long: { limit: 20, ttl: 60000 } })
  @Post('lesson/:topicSlug/submit')
  submitTopicLesson(
    @CurrentUser('id') userId: string,
    @Param('topicSlug') topicSlug: string,
    @Body() dto: SubmitTopicLessonDto,
  ) {
    return this.dailyService.submitTopicLesson(userId, topicSlug, dto);
  }

  @ApiOperation({ summary: "Spoken audio for today's lesson (mp3)" })
  @Get('audio')
  async getAudio(
    @CurrentUser('id') userId: string,
    @Query() query: DailyAudioQueryDto,
    @Res() res: Response,
  ) {
    const { lessonId, text } = await this.dailyService.getDailyAudioText(
      userId,
      query.track,
      normalizeLessonLanguage(query.lang),
    );
    await this.streamLessonAudio(res, userId, lessonId, text, query.lang, query.gender);
  }

  @ApiOperation({ summary: "Spoken audio for a specific topic's lesson (mp3)" })
  @Get('lesson/:topicSlug/audio')
  async getTopicAudio(
    @CurrentUser('id') userId: string,
    @Param('topicSlug') topicSlug: string,
    @Query() query: DailyAudioQueryDto,
    @Res() res: Response,
  ) {
    const { lessonId, text } = await this.dailyService.getTopicAudioText(
      userId,
      topicSlug,
      normalizeLessonLanguage(query.lang),
    );
    await this.streamLessonAudio(res, userId, lessonId, text, query.lang, query.gender);
  }

  /**
   * Shared lesson-audio pipeline: TTS availability + free-tier daily cap +
   * synth + in-process cache + binary mp3 response. Used by both the daily
   * dose and topic-browse audio routes (lesson resolution differs; everything
   * downstream is identical, keyed by lessonId).
   */
  private async streamLessonAudio(
    res: Response,
    userId: string,
    lessonId: string,
    text: string,
    langParam: string | undefined,
    gender: 'male' | 'female' | undefined,
  ) {
    if (!this.ttsService.isConfigured()) {
      throw new HttpException(
        'Text-to-speech is not available',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    const lang = normalizeLessonLanguage(langParam);

    // Free users get a per-day cap; Pro users skip it entirely.
    const plan = await this.planLimit.getUserPlan(userId);
    if (plan.price === 0) {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const today = startOfDay.getTime();
      const prior = lessonTtsDailyUsage.get(userId);
      const count = prior && prior.day === today ? prior.count : 0;
      if (count >= FREE_LESSON_TTS_DAILY_LIMIT) {
        throw new HttpException(
          'Daily voice limit reached — you can still read the lesson, or upgrade for unlimited voice.',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
      lessonTtsDailyUsage.set(userId, { day: today, count: count + 1 });
    }

    const speakable = stripMarkdownForSpeech(text);
    const cacheKey = `${lessonId}|${lang}|${gender ?? 'auto'}`;
    let audio = LESSON_AUDIO_CACHE.get(cacheKey);
    if (!audio) {
      try {
        audio = await this.ttsService.synthesize(
          speakable,
          lang,
          gender,
          isArabicLang(lang) ? 'multilingual' : undefined,
        );
      } catch {
        throw new HttpException(
          'Speech synthesis is temporarily unavailable',
          HttpStatus.SERVICE_UNAVAILABLE,
        );
      }
      if (LESSON_AUDIO_CACHE.size >= LESSON_AUDIO_CACHE_MAX) {
        for (const oldest of LESSON_AUDIO_CACHE.keys()) {
          LESSON_AUDIO_CACHE.delete(oldest);
          break;
        }
      }
      LESSON_AUDIO_CACHE.set(cacheKey, audio);
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', audio.length);
    res.setHeader('Cache-Control', 'private, max-age=86400');
    res.send(audio);
  }
}
