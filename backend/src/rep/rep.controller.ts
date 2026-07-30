import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { TtsService } from '../tts/tts.service';
import { RepService } from './rep.service';
import { FREE_REP_TTS_DAILY_LIMIT, isArabicLang } from './rep.config';
import {
  DrillsQueryDto,
  RepAudioQueryDto,
  SubmitAnswerDto,
  SubmitFollowUpDto,
  SubmitProbeDto,
  TrackParamDto,
} from './dto/rep.dto';

// Rep-question audio follows the /tts/welcome cost model, not /tts/synthesize:
// the text is a FIXED server-side question (never client text), so the output
// is deterministic per (questionId, lang, gender) and cacheable — origin cost
// collapses to ~$0 while free users still get to hear Archie ask. The cache is
// process-local; each instance self-warms.
const REP_AUDIO_CACHE = new Map<string, Buffer>();
const REP_AUDIO_CACHE_MAX = 1024;

// Per-user/day soft cap for FREE users (Pro skips it) — a brake on egress/CPU
// on top of the cache and the global throttler, mirroring WELCOME_DAILY_LIMIT.
const repTtsDailyUsage = new Map<string, { day: number; count: number }>();

@ApiTags('rep')
@Controller('rep')
@UseGuards(JwtAuthGuard)
export class RepController {
  constructor(
    private readonly repService: RepService,
    private readonly ttsService: TtsService,
    private readonly planLimit: PlanLimitService,
  ) {}

  @ApiOperation({
    summary:
      "Home-screen aggregate: today's rep, streak + week strip, level, plan",
  })
  @Throttle({ medium: { limit: 30, ttl: 10000 } })
  @Get('home')
  getHome(@CurrentUser('id') userId: string) {
    return this.repService.getHome(userId);
  }

  @ApiOperation({ summary: 'Drill list with category groups and done-state' })
  @Throttle({ medium: { limit: 30, ttl: 10000 } })
  @Get('drills')
  getDrills(@CurrentUser('id') userId: string, @Query() query: DrillsQueryDto) {
    return this.repService.getDrills(userId, query);
  }

  @ApiOperation({
    summary: 'All learning tracks with per-track progress and drill counts',
  })
  @Throttle({ medium: { limit: 30, ttl: 10000 } })
  @Get('tracks')
  getTracks(@CurrentUser('id') userId: string) {
    return this.repService.getTracks(userId);
  }

  @ApiOperation({
    summary: "One track's categories with topic progress and drill counts",
  })
  @Throttle({ medium: { limit: 30, ttl: 10000 } })
  @Get('tracks/:track')
  getTrackDetail(
    @CurrentUser('id') userId: string,
    @Param() params: TrackParamDto,
  ) {
    return this.repService.getTrackDetail(userId, params.track);
  }

  @ApiOperation({
    summary: "Submit today's rep answer (transcript) for AI grading",
  })
  @Throttle({ long: { limit: 6, ttl: 60000 } })
  @Post('daily/answer')
  submitDailyAnswer(
    @CurrentUser('id') userId: string,
    @Body() dto: SubmitAnswerDto,
  ) {
    return this.repService.submitDailyAnswer(userId, dto);
  }

  @ApiOperation({
    summary: 'Submit a drill answer (transcript) for AI grading',
  })
  @Throttle({ long: { limit: 6, ttl: 60000 } })
  @Post('drills/:slug/answer')
  submitDrillAnswer(
    @CurrentUser('id') userId: string,
    @Param('slug') slug: string,
    @Body() dto: SubmitAnswerDto,
  ) {
    return this.repService.submitDrillAnswer(userId, slug, dto);
  }

  @ApiOperation({ summary: 'Answer the follow-up question for bonus XP' })
  @Throttle({ long: { limit: 6, ttl: 60000 } })
  @Post('attempts/:attemptId/follow-up')
  submitFollowUp(
    @CurrentUser('id') userId: string,
    @Param('attemptId') attemptId: string,
    @Body() dto: SubmitFollowUpDto,
  ) {
    return this.repService.submitFollowUp(userId, attemptId, dto);
  }

  @ApiOperation({
    summary: 'Answer the current probe in an open probing session',
  })
  @Throttle({ long: { limit: 6, ttl: 60000 } })
  @Post('attempts/:attemptId/probe')
  submitProbe(
    @CurrentUser('id') userId: string,
    @Param('attemptId') attemptId: string,
    @Body() dto: SubmitProbeDto,
  ) {
    return this.repService.submitProbe(userId, attemptId, dto);
  }

  @ApiOperation({
    summary: 'Stats tab payload: totals, level, streak, history',
  })
  @Throttle({ medium: { limit: 30, ttl: 10000 } })
  @Get('stats')
  getStats(@CurrentUser('id') userId: string) {
    return this.repService.getStats(userId);
  }

  @ApiOperation({ summary: "Spoken audio for today's rep question (mp3)" })
  @Get('daily/audio')
  async getDailyAudio(
    @CurrentUser('id') userId: string,
    @Query() query: RepAudioQueryDto,
    @Res() res: Response,
  ) {
    const { questionId, text } =
      await this.repService.getDailyAudioText(userId);
    return this.synthesizeRepAudio(userId, questionId, text, query, res);
  }

  @ApiOperation({ summary: 'Spoken audio for a drill question (mp3)' })
  @Get('drills/:slug/audio')
  async getDrillAudio(
    @CurrentUser('id') userId: string,
    @Param('slug') slug: string,
    @Query() query: RepAudioQueryDto,
    @Res() res: Response,
  ) {
    const { questionId, text } = await this.repService.getDrillAudioText(slug);
    return this.synthesizeRepAudio(userId, questionId, text, query, res);
  }

  private async synthesizeRepAudio(
    userId: string,
    questionId: string,
    text: string,
    query: RepAudioQueryDto,
    res: Response,
  ) {
    if (!this.ttsService.isConfigured()) {
      throw new HttpException(
        'Text-to-speech is not available',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    const lang = query.lang ?? 'en';
    const gender = query.gender;

    // Free users get a per-day cap; Pro users skip it entirely.
    const plan = await this.planLimit.getUserPlan(userId);
    if (plan.price === 0) {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const today = startOfDay.getTime();
      const prior = repTtsDailyUsage.get(userId);
      const count = prior && prior.day === today ? prior.count : 0;
      if (count >= FREE_REP_TTS_DAILY_LIMIT) {
        throw new HttpException(
          'Daily voice limit reached — you can still read the question, or upgrade for unlimited voice.',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
      repTtsDailyUsage.set(userId, { day: today, count: count + 1 });
    }

    const cacheKey = `${questionId}|${lang}|${gender ?? 'auto'}`;
    let audio = REP_AUDIO_CACHE.get(cacheKey);
    if (!audio) {
      try {
        // Calls TtsService directly (NOT the /tts/synthesize gates): rep audio
        // is server-side fixed text, so Arabic is allowed here even while the
        // global VOICE_ENABLED_LANGUAGES allow-list keeps it off for free-text
        // synthesis. The multilingual variant handles English-laced tech talk.
        audio = await this.ttsService.synthesize(
          text,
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
      if (REP_AUDIO_CACHE.size >= REP_AUDIO_CACHE_MAX) {
        for (const oldest of REP_AUDIO_CACHE.keys()) {
          REP_AUDIO_CACHE.delete(oldest);
          break;
        }
      }
      REP_AUDIO_CACHE.set(cacheKey, audio);
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', audio.length);
    res.setHeader('Cache-Control', 'private, max-age=86400');
    res.send(audio);
  }
}
