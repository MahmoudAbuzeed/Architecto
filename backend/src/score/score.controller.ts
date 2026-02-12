import { Controller, Post, Get, Param, UseGuards } from '@nestjs/common';
import { ScoreService } from './score.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('designs')
@UseGuards(JwtAuthGuard)
export class ScoreController {
  constructor(private scoreService: ScoreService) {}

  @Post(':sessionId/score')
  scoreDesign(
    @Param('sessionId') sessionId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.scoreService.scoreDesign(sessionId, userId);
  }

  @Get(':sessionId/scores')
  getScores(
    @Param('sessionId') sessionId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.scoreService.getScores(sessionId, userId);
  }
}
