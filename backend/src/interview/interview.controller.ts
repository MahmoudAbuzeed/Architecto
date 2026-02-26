import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { InterviewService } from './interview.service';

@Controller('interview')
@UseGuards(JwtAuthGuard)
export class InterviewController {
  constructor(private interviewService: InterviewService) {}

  @Get('questions')
  getQuestions(
    @CurrentUser('id') userId: string,
    @Query('category') category?: string,
  ) {
    return this.interviewService.getQuestions(userId, category);
  }

  @Post('start/:slug')
  startInterview(
    @CurrentUser('id') userId: string,
    @Param('slug') slug: string,
  ) {
    return this.interviewService.startInterview(userId, slug);
  }

  @Get('session/:sessionId/question')
  getSessionQuestion(
    @CurrentUser('id') userId: string,
    @Param('sessionId') sessionId: string,
  ) {
    return this.interviewService.getSessionQuestion(sessionId, userId);
  }

  @Get('results')
  getResults(
    @CurrentUser('id') userId: string,
    @Query('category') category?: string,
  ) {
    return this.interviewService.getResults(userId, category);
  }

  @Get('results/:id')
  getResult(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.interviewService.getResult(id, userId);
  }

  @Get('stats')
  getStats(
    @CurrentUser('id') userId: string,
    @Query('category') category?: string,
  ) {
    return this.interviewService.getStats(userId, category);
  }

  @Put('whiteboard/:sessionId')
  saveWhiteboard(
    @CurrentUser('id') userId: string,
    @Param('sessionId') sessionId: string,
    @Body() body: { data: Record<string, unknown> },
  ) {
    return this.interviewService.saveWhiteboard(sessionId, userId, body.data);
  }

  @Get('whiteboard/:sessionId')
  loadWhiteboard(
    @CurrentUser('id') userId: string,
    @Param('sessionId') sessionId: string,
  ) {
    return this.interviewService.loadWhiteboard(sessionId, userId);
  }

  @Get('leaderboard')
  getLeaderboard(
    @Query('sortBy') sortBy?: 'averageScore' | 'bestScore' | 'totalInterviews',
    @Query('limit') limit?: string,
    @Query('category') category?: string,
  ) {
    const parsedLimit = limit ? Math.min(parseInt(limit, 10) || 50, 100) : 50;
    return this.interviewService.getLeaderboard(sortBy || 'averageScore', parsedLimit, category);
  }

  @Get('leaderboard/me')
  getUserRank(
    @CurrentUser('id') userId: string,
    @Query('category') category?: string,
  ) {
    return this.interviewService.getUserRank(userId, category);
  }
}
