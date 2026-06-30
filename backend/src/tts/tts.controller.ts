import {
  Controller,
  Post,
  Body,
  Res,
  UseGuards,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import {
  IsString,
  IsOptional,
  IsIn,
  MaxLength,
  MinLength,
} from 'class-validator';
import { SkipThrottle } from '@nestjs/throttler';
import type { Response } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { PlanLimitService } from '../subscription/plan-limit.service.js';
import { TtsService, isVoiceEnabledLocale } from './tts.service.js';
import { WELCOME_FACT_TEXT } from './welcome-facts.js';

class SynthesizeDto {
  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  text!: string;

  @IsOptional()
  @IsString()
  lang?: string;

  @IsOptional()
  @IsIn(['male', 'female'])
  gender?: 'male' | 'female';

  // Arabic-only A/B knob: 'dialect' (default) = authentic per-dialect neural
  // voice; 'multilingual' = code-switching voice that handles embedded English
  // tech terms more smoothly. Ignored for non-Arabic locales.
  @IsOptional()
  @IsIn(['dialect', 'multilingual'])
  variant?: 'dialect' | 'multilingual';
}

class WelcomeFactDto {
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  factId!: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  lang?: string;
}

@Controller('tts')
@UseGuards(JwtAuthGuard)
export class TtsController {
  constructor(
    private ttsService: TtsService,
    private planLimit: PlanLimitService,
  ) {}

  @SkipThrottle()
  @Post('synthesize')
  async synthesize(
    @CurrentUser('id') userId: string,
    @Body() body: SynthesizeDto,
    @Res() res: Response,
  ) {
    // Paid TTS (Google Cloud, metered) is a paid-tier capability. Enforce here
    // so the cost can't be incurred by a free user even if the UI is bypassed.
    // Throws ForbiddenException (403) for free plans — the UI gates it upstream.
    await this.planLimit.checkFeatureAccess(userId, 'voiceListen');

    if (!this.ttsService.isConfigured()) {
      throw new HttpException(
        'Text-to-speech is not available',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    // Spoken voice ships only for allowlisted languages (Arabic is off for now).
    // The UI hides the control for these locales; this is defense-in-depth. A
    // 400 (not 503) so it's a per-request rejection, not a session-wide breaker.
    if (!isVoiceEnabledLocale(body.lang)) {
      throw new HttpException(
        'Voice is not available for this language yet',
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      const audioBuffer = await this.ttsService.synthesize(
        body.text,
        body.lang,
        body.gender,
        body.variant,
      );

      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', audioBuffer.length);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(audioBuffer);
    } catch {
      // Upstream (Google TTS) failure — a degraded optional feature, not a
      // server fault. 503 lets clients fall back gracefully and keeps 5xx
      // alerting meaningful.
      throw new HttpException(
        'Speech synthesis is temporarily unavailable',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  /**
   * Speaks a single welcome-modal fun fact in the premium voice — intentionally
   * NOT gated by the `voiceListen` capability so it works for free users too,
   * as a taste/advertisement of the paid voice feature. Abuse is bounded: it
   * only synthesizes the fixed marketing sentences in WELCOME_FACT_TEXT (takes
   * a factId, never arbitrary text) and stays throttled (no @SkipThrottle).
   */
  @Post('welcome')
  async welcome(@Body() body: WelcomeFactDto, @Res() res: Response) {
    const text = WELCOME_FACT_TEXT[body.factId];
    if (!text) {
      throw new HttpException('Unknown fact', HttpStatus.BAD_REQUEST);
    }

    if (!this.ttsService.isConfigured()) {
      throw new HttpException(
        'Text-to-speech is not available',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    try {
      // The teaser must always play; for a non-voice language (e.g. Arabic)
      // fall back to English so it still showcases the premium voice.
      const lang = isVoiceEnabledLocale(body.lang) ? body.lang : 'en';
      const audioBuffer = await this.ttsService.synthesize(text, lang);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', audioBuffer.length);
      // Deterministic (factId + lang) → safe to cache aggressively.
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(audioBuffer);
    } catch {
      throw new HttpException(
        'Speech synthesis is temporarily unavailable',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }
}
