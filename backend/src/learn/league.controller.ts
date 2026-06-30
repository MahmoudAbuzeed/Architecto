import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { LeagueService } from './league.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('learn/leagues')
@UseGuards(JwtAuthGuard)
export class LeagueController {
  constructor(private readonly leagueService: LeagueService) {}

  @Get('me')
  getMyLeague(@CurrentUser('id') userId: string) {
    return this.leagueService.getMyLeague(userId);
  }

  @Post('preference')
  setEnabled(
    @CurrentUser('id') userId: string,
    @Body() body: { enabled: boolean },
  ) {
    return this.leagueService.setLeaguesEnabled(userId, body.enabled !== false);
  }
}
