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
  constructor(private ttsService: TtsService) {}

  @SkipThrottle()
  @Post('synthesize')
  async synthesize(@Body() body: SynthesizeDto, @Res() res: Response) {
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
