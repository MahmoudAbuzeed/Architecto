import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { SkipThrottle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { WalkthroughService } from './walkthrough.service';
import { CreateWalkthroughDto } from './dto/create-walkthrough.dto';
import { SubmitCheckpointDto } from './dto/checkpoint.dto';
import { AskWalkthroughDto } from './dto/ask.dto';

@Controller('walkthrough')
@UseGuards(JwtAuthGuard)
export class WalkthroughController {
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

  @SkipThrottle()
  @Post('sessions/:id/stream')
  async stream(
    @Param('id') sessionId: string,
    @CurrentUser('id') userId: string,
    @Res() res: Response,
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    try {
      for await (const event of this.walkthroughService.streamWalkthrough(
        sessionId,
        userId,
      )) {
        res.write(`data: ${JSON.stringify(event)}\n\n`);
      }
    } catch (error) {
      res.write(
        `data: ${JSON.stringify({ type: 'error', message: (error as Error).message || 'An error occurred' })}\n\n`,
      );
    } finally {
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

  @SkipThrottle()
  @Post('sessions/:id/ask')
  async ask(
    @Param('id') sessionId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: AskWalkthroughDto,
    @Res() res: Response,
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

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
      res.write(
        `data: ${JSON.stringify({ type: 'error', message: (error as Error).message || 'An error occurred' })}\n\n`,
      );
    } finally {
      res.end();
    }
  }
}
