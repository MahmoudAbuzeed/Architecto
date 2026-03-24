import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ScreeningService } from './screening.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreateBlueprintDto, AddCandidateDto } from './dto/screening.dto';

@Controller('screening')
export class ScreeningController {
  constructor(private screeningService: ScreeningService) {}

  // ─── Blueprints (Protected) ─────────────────────────────────

  @Post('blueprints')
  @UseGuards(JwtAuthGuard)
  createBlueprint(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Body() dto: CreateBlueprintDto,
  ) {
    return this.screeningService.createBlueprint(userId, teamId, dto);
  }

  @Get('blueprints')
  @UseGuards(JwtAuthGuard)
  listBlueprints(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
  ) {
    return this.screeningService.listBlueprints(userId, teamId);
  }

  @Get('blueprints/:id')
  @UseGuards(JwtAuthGuard)
  getBlueprint(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
  ) {
    return this.screeningService.getBlueprint(userId, teamId, id);
  }

  // ─── Candidates (Protected) ─────────────────────────────────

  @Post('candidates')
  @UseGuards(JwtAuthGuard)
  addCandidate(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Body() dto: AddCandidateDto,
  ) {
    return this.screeningService.addCandidate(userId, teamId, dto);
  }

  @Get('candidates')
  @UseGuards(JwtAuthGuard)
  listCandidates(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Query('status') status?: string,
  ) {
    return this.screeningService.listCandidates(userId, teamId, status);
  }

  @Get('candidates/:id')
  @UseGuards(JwtAuthGuard)
  getCandidate(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
  ) {
    return this.screeningService.getCandidate(userId, teamId, id);
  }

  @Post('candidates/:id/invite')
  @UseGuards(JwtAuthGuard)
  inviteCandidate(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
  ) {
    return this.screeningService.inviteCandidate(userId, teamId, id);
  }

  @Post('candidates/:id/score')
  @UseGuards(JwtAuthGuard)
  scoreCandidate(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
  ) {
    return this.screeningService.scoreCandidate(userId, teamId, id);
  }

  // ─── Public (Candidate-facing, token-based) ─────────────────

  @Get('interview/:token')
  getInterview(@Param('token') token: string) {
    return this.screeningService.getInterviewByToken(token);
  }

  @Post('interview/:token/start')
  startInterview(@Param('token') token: string) {
    return this.screeningService.startInterview(token);
  }

  @Post('interview/:token/complete')
  completeInterview(
    @Param('token') token: string,
    @Body() body: { interviewData: object },
  ) {
    return this.screeningService.completeInterview(token, body.interviewData);
  }
}
