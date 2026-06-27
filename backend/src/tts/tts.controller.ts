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
import { TtsService } from './tts.service.js';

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

    try {
      const audioBuffer = await this.ttsService.synthesize(
        body.text,
        body.lang,
        body.gender,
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
}
