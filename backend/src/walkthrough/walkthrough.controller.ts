import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Res,
  UseGuards,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { WalkthroughService } from './walkthrough.service';
import { CreateWalkthroughDto } from './dto/create-walkthrough.dto';
import { SubmitCheckpointDto } from './dto/checkpoint.dto';
import { AskWalkthroughDto } from './dto/ask.dto';
import { startSse, sanitizeSseError } from '../common/sse.util';

@Controller('walkthrough')
@UseGuards(JwtAuthGuard)
export class WalkthroughController {
  private readonly logger = new Logger(WalkthroughController.name);

  constructor(private walkthroughService: WalkthroughService) {}

  @Post('sessions')
  async createSession(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateWalkthroughDto,
  ) {
    return this.walkthroughService.createSession(
      userId,
      dto.topicSlug,
      dto.audience,
      dto.language,
    );
  }

  @Get('sessions/:id')
  getSession(
    @Param('id') sessionId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.walkthroughService.getSession(sessionId, userId);
  }

  // NOT @SkipThrottle — free walkthrough generation is creditless, so the
  // per-user throttle is the rate backstop against re-streaming an interrupted
  // session to re-bill a fresh 16K generation (see streamWalkthrough guard).
  @Post('sessions/:id/stream')
  async stream(
    @Param('id') sessionId: string,
    @CurrentUser('id') userId: string,
    @Res() res: Response,
  ) {
    const heartbeat = startSse(res);

    try {
      for await (const event of this.walkthroughService.streamWalkthrough(
        sessionId,
        userId,
      )) {
        res.write(`data: ${JSON.stringify(event)}\n\n`);
      }
    } catch (error) {
      // Sanitize: never leak raw provider errors (e.g. Anthropic "credit
      // balance too low"). Curated HttpException messages + code (e.g.
      // AI_UNAVAILABLE) pass through so the client can branch.
      const { message, code } = sanitizeSseError(error, this.logger);
      res.write(
        `data: ${JSON.stringify({ type: 'error', message, code })}\n\n`,
      );
    } finally {
      clearInterval(heartbeat);
      res.end();
    }
  }

  @Post('sessions/:id/checkpoint')
  submitCheckpoint(
    @Param('id') sessionId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: SubmitCheckpointDto,
  ) {
    return this.walkthroughService.submitCheckpoint(
      sessionId,
      userId,
      dto.stepIndex,
      dto.selectedIndex,
    );
  }

  // NOT @SkipThrottle — free Q&A is creditless and capped per day
  // (assertFreeAskDailyQuota); the per-user throttle is the burst backstop.
  @Post('sessions/:id/ask')
  async ask(
    @Param('id') sessionId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: AskWalkthroughDto,
    @Res() res: Response,
  ) {
    const heartbeat = startSse(res);

    try {
      for await (const event of this.walkthroughService.askAboutStep(
        sessionId,
        userId,
        dto.stepIndex,
        dto.question,
      )) {
        res.write(`data: ${JSON.stringify(event)}\n\n`);
      }
    } catch (error) {
      // Sanitize: never leak raw provider errors (e.g. Anthropic "credit
      // balance too low"). Curated HttpException messages + code (e.g.
      // AI_UNAVAILABLE) pass through so the client can branch.
      const { message, code } = sanitizeSseError(error, this.logger);
      res.write(
        `data: ${JSON.stringify({ type: 'error', message, code })}\n\n`,
      );
    } finally {
      clearInterval(heartbeat);
      res.end();
    }
  }
}
