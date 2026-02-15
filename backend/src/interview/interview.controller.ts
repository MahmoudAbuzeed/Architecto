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

  /** List all interview questions with user attempt stats */
  @Get('questions')
  getQuestions(@CurrentUser('id') userId: string) {
    return this.interviewService.getQuestions(userId);
  }

  /** Start a new interview for a question */
  @Post('start/:slug')
  startInterview(
    @CurrentUser('id') userId: string,
    @Param('slug') slug: string,
  ) {
    return this.interviewService.startInterview(userId, slug);
  }

  /** Get interview history (completed results) */
  @Get('results')
  getResults(@CurrentUser('id') userId: string) {
    return this.interviewService.getResults(userId);
  }

  /** Get a single interview result */
  @Get('results/:id')
  getResult(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.interviewService.getResult(id, userId);
  }

  /** Get interview statistics */
  @Get('stats')
  getStats(@CurrentUser('id') userId: string) {
    return this.interviewService.getStats(userId);
  }

  /** Save whiteboard state for an interview session */
  @Put('whiteboard/:sessionId')
  saveWhiteboard(
    @CurrentUser('id') userId: string,
    @Param('sessionId') sessionId: string,
    @Body() body: { data: Record<string, unknown> },
  ) {
    return this.interviewService.saveWhiteboard(sessionId, userId, body.data);
  }

  /** Load whiteboard state for an interview session */
  @Get('whiteboard/:sessionId')
  loadWhiteboard(
    @CurrentUser('id') userId: string,
    @Param('sessionId') sessionId: string,
  ) {
    return this.interviewService.loadWhiteboard(sessionId, userId);
  }

  /** Get global leaderboard */
  @Get('leaderboard')
  getLeaderboard(
    @Query('sortBy') sortBy?: 'averageScore' | 'bestScore' | 'totalInterviews',
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? Math.min(parseInt(limit, 10) || 50, 100) : 50;
    return this.interviewService.getLeaderboard(sortBy || 'averageScore', parsedLimit);
  }

  /** Get the current user's rank */
  @Get('leaderboard/me')
  getUserRank(@CurrentUser('id') userId: string) {
    return this.interviewService.getUserRank(userId);
  }
}
