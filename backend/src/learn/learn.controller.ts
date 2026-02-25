import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { LearnService } from './learn.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('learn')
@UseGuards(JwtAuthGuard)
export class LearnController {
  constructor(private learnService: LearnService) {}

  @Get('categories')
  getCategories() {
    return this.learnService.getCategories();
  }

  @Get('profile')
  getProfile(
    @CurrentUser('id') userId: string,
    @Query('category') category?: string,
  ) {
    return this.learnService.getProgress(userId, category);
  }

  @Post('assess')
  startAssessment(
    @CurrentUser('id') userId: string,
    @Body() body: { category?: string },
  ) {
    return this.learnService.startAssessment(userId, body.category);
  }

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
      category?: string;
    },
  ) {
    return this.learnService.completeAssessment(userId, body.sessionId, {
      level: body.level,
      strengths: body.strengths,
      weaknesses: body.weaknesses,
      recommendedTopics: body.recommendedTopics,
      notes: body.notes,
    }, body.category);
  }

  @Get('topics')
  getTopics(
    @CurrentUser('id') userId: string,
    @Query('category') category?: string,
  ) {
    return this.learnService.getTopics(userId, category);
  }

  @Post('topics/:slug/start')
  startTopic(
    @CurrentUser('id') userId: string,
    @Param('slug') slug: string,
    @Body() body: { category?: string },
  ) {
    return this.learnService.startTopic(userId, slug, body.category);
  }

  @Post('topics/:slug/complete')
  completeTopic(
    @CurrentUser('id') userId: string,
    @Param('slug') slug: string,
    @Body() body: { xpEarned?: number; category?: string },
  ) {
    return this.learnService.completeTopic(userId, slug, body.xpEarned ?? 75, body.category);
  }
}
