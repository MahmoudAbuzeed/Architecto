import { Controller, Get, Post, Param, Body, Query, UseGuards } from '@nestjs/common';
import { LearnGamificationService } from './learn-gamification.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

@Controller('learn')
@UseGuards(JwtAuthGuard)
export class LearnGamificationController {
  constructor(
    private gamification: LearnGamificationService,
    private prisma: PrismaService,
  ) {}

  // ─── Challenges ────────────────────────────────────────────────────

  @Get('challenges')
  getChallenges(
    @CurrentUser('id') userId: string,
    @Query('topicSlug') topicSlug: string,
  ) {
    return this.gamification.getChallengesForTopic(topicSlug, userId);
  }

  @Post('challenges/:id/run')
  runChallenge(
    @CurrentUser('id') userId: string,
    @Param('id') challengeId: string,
    @Body() body?: { language?: string; code?: string },
  ) {
    return this.gamification.runChallengeCode(userId, challengeId, body?.language ?? 'javascript', body?.code ?? '');
  }

  @Post('challenges/:id/submit')
  submitChallenge(
    @CurrentUser('id') userId: string,
    @Param('id') challengeId: string,
    @Body() body?: { language?: string; code?: string },
  ) {
    return this.gamification.submitChallengeCode(userId, challengeId, body?.language ?? 'javascript', body?.code ?? '');
  }

  // ─── Quizzes ───────────────────────────────────────────────────────

  @Get('quiz')
  getQuiz(
    @CurrentUser('id') userId: string,
    @Query('topicSlug') topicSlug: string,
    @Query('phase') phase: string,
  ) {
    return this.gamification.getQuizForTopic(topicSlug, parseInt(phase ?? '2', 10), userId);
  }

  @Post('quiz/:id/submit')
  submitQuiz(
    @CurrentUser('id') userId: string,
    @Param('id') quizId: string,
    @Body() body: { answers: Record<string, string> },
  ) {
    return this.gamification.submitQuizAnswers(userId, quizId, body.answers);
  }

  // ─── Spaced Repetition ─────────────────────────────────────────────

  @Get('reviews/due')
  getDueReviews(
    @CurrentUser('id') userId: string,
    @Query('category') category?: string,
  ) {
    return this.gamification.getDueReviews(userId, category);
  }

  @Post('reviews/:topicSlug')
  submitReview(
    @CurrentUser('id') userId: string,
    @Param('topicSlug') topicSlug: string,
    @Body() body: { quality: number },
  ) {
    return this.gamification.submitReview(userId, topicSlug, body.quality ?? 3);
  }

  @Get('masteries')
  getMasteries(@CurrentUser('id') userId: string) {
    return this.gamification.getTopicMasteries(userId);
  }

  // ─── Leaderboard ───────────────────────────────────────────────────

  @Get('leaderboard')
  getLeaderboard(@Query('category') category?: string) {
    return this.gamification.getLearnLeaderboard(category);
  }

  @Get('leaderboard/me')
  getMyRank(
    @CurrentUser('id') userId: string,
    @Query('category') category?: string,
  ) {
    return this.gamification.getUserLeaderboardEntry(userId, category);
  }

  // ─── Achievements ──────────────────────────────────────────────────

  @Get('achievements')
  getAchievements(@CurrentUser('id') userId: string) {
    return this.gamification.getAchievements(userId);
  }

  @Post('achievements/check')
  checkAchievements(@CurrentUser('id') userId: string) {
    return this.gamification.checkAchievements(userId);
  }

  // ─── Daily Challenges (per-category) ────────────────────────────────

  @Get('daily')
  getDailyChallenges(@CurrentUser('id') userId: string) {
    return this.gamification.getDailyChallenges(userId);
  }

  @Get('daily/:category')
  getDailyChallengeForCategory(
    @CurrentUser('id') userId: string,
    @Param('category') category: string,
  ) {
    return this.gamification.getDailyChallengeForCategory(userId, category);
  }

  @Post('daily/:id/submit')
  submitDailyQuiz(
    @CurrentUser('id') userId: string,
    @Param('id') dailyChallengeId: string,
    @Body() body: { answers: Record<string, string> },
  ) {
    return this.gamification.submitDailyQuizAttempt(userId, dailyChallengeId, body.answers);
  }

  // ─── Analytics ─────────────────────────────────────────────────────

  @Get('analytics')
  getAnalytics(@CurrentUser('id') userId: string) {
    return this.gamification.getAnalytics(userId);
  }

  // ─── Streak ────────────────────────────────────────────────────────

  @Post('streak')
  updateStreak(
    @CurrentUser('id') userId: string,
    @Body() body: { category: string },
  ) {
    return this.gamification.updateStreak(userId, body.category ?? 'SYSTEM_DESIGN');
  }

  // ─── Team Leaderboard ──────────────────────────────────────────────

  @Get('leaderboard/team')
  async getTeamLeaderboard(
    @CurrentUser('id') userId: string,
    @Query('category') category?: string,
  ) {
    // Find the user's team(s)
    const memberships = await this.prisma.teamMember.findMany({
      where: { userId },
      select: { teamId: true },
    });
    if (!memberships.length) return [];

    const teamId = memberships[0].teamId;
    const teamMembers = await this.prisma.teamMember.findMany({
      where: { teamId },
      select: { userId: true },
    });
    const memberIds = teamMembers.map((m) => m.userId);

    // Get global leaderboard and filter to team members
    const globalBoard = await this.gamification.getLearnLeaderboard(category);
    return globalBoard.filter((entry) => memberIds.includes(entry.userId));
  }

  // ─── Refresh Leaderboard (after topic complete) ─────────────────────

  @Post('leaderboard/refresh')
  refreshLeaderboard(@CurrentUser('id') userId: string) {
    return this.gamification.refreshLeaderboard(userId);
  }
}
