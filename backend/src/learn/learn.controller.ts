import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { LearnService } from './learn.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('learn')
@UseGuards(JwtAuthGuard)
export class LearnController {
  constructor(private learnService: LearnService) {}

  /**
   * GET /learn/profile -- get learner profile + progress
   */
  @Get('profile')
  getProfile(@CurrentUser('id') userId: string) {
    return this.learnService.getProgress(userId);
  }

  /**
   * POST /learn/assess -- start assessment session
   */
  @Post('assess')
  startAssessment(@CurrentUser('id') userId: string) {
    return this.learnService.startAssessment(userId);
  }

  /**
   * POST /learn/assess/complete -- complete assessment, parse and save level
   */
  @Post('assess/complete')
  completeAssessment(
    @CurrentUser('id') userId: string,
    @Body()
    body: {
      sessionId: string;
      level: string;
      strengths: string[];
      weaknesses: string[];
      recommendedTopics: string[];
      notes: string;
    },
  ) {
    return this.learnService.completeAssessment(userId, body.sessionId, {
      level: body.level,
      strengths: body.strengths,
      weaknesses: body.weaknesses,
      recommendedTopics: body.recommendedTopics,
      notes: body.notes,
    });
  }

  /**
   * GET /learn/topics -- get curriculum with completion status
   */
  @Get('topics')
  getTopics(@CurrentUser('id') userId: string) {
    return this.learnService.getTopics(userId);
  }

  /**
   * POST /learn/topics/:slug/start -- start a topic session
   */
  @Post('topics/:slug/start')
  startTopic(
    @CurrentUser('id') userId: string,
    @Param('slug') slug: string,
  ) {
    return this.learnService.startTopic(userId, slug);
  }

  /**
   * POST /learn/topics/:slug/complete -- mark topic done
   */
  @Post('topics/:slug/complete')
  completeTopic(
    @CurrentUser('id') userId: string,
    @Param('slug') slug: string,
    @Body() body: { xpEarned?: number },
  ) {
    return this.learnService.completeTopic(userId, slug, body.xpEarned ?? 75);
  }
}
