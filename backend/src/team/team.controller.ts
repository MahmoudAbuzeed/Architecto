import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { TeamService } from './team.service';
import { IsString, IsOptional, IsArray, IsIn, MinLength } from 'class-validator';
import { DecisionStatus } from '@prisma/client';

// ─── DTOs ────────────────────────────────────────────────────────────

class CreateTeamDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @IsOptional()
  description?: string;
}

class ShareSessionDto {
  @IsString()
  sessionId: string;
}

class AddCommentDto {
  @IsString()
  @MinLength(1)
  content: string;

  @IsString()
  @IsOptional()
  parentId?: string;
}

class CreateDecisionDto {
  @IsString()
  @MinLength(3)
  title: string;

  @IsString()
  @MinLength(10)
  context: string;

  @IsString()
  @MinLength(10)
  decision: string;

  @IsArray()
  @IsString({ each: true })
  alternatives: string[];

  @IsArray()
  @IsString({ each: true })
  consequences: string[];

  @IsString()
  @IsOptional()
  sessionId?: string;
}

class UpdateDecisionStatusDto {
  @IsString()
  @IsIn(['PROPOSED', 'ACCEPTED', 'DEPRECATED', 'SUPERSEDED'])
  status: DecisionStatus;
}

// ─── Controller ──────────────────────────────────────────────────────

@Controller('teams')
@UseGuards(JwtAuthGuard)
export class TeamController {
  constructor(private teamService: TeamService) {}

  // ─── Teams ───────────────────────────────────────────────────────

  @Post()
  createTeam(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateTeamDto,
  ) {
    return this.teamService.createTeam(userId, dto.name, dto.description);
  }

  @Get()
  getMyTeams(@CurrentUser('id') userId: string) {
    return this.teamService.getMyTeams(userId);
  }

  @Get(':id')
  getTeam(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.teamService.getTeam(id, userId);
  }

  @Delete(':id')
  deleteTeam(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.teamService.deleteTeam(id, userId);
  }

  // ─── Invites ─────────────────────────────────────────────────────

  @Get(':id/invite')
  getInviteLink(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.teamService.getInviteLink(id, userId);
  }

  @Post('join/:inviteCode')
  joinByInvite(
    @CurrentUser('id') userId: string,
    @Param('inviteCode') inviteCode: string,
  ) {
    return this.teamService.joinByInvite(inviteCode, userId);
  }

  @Delete(':id/members/:targetUserId')
  removeMember(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Param('targetUserId') targetUserId: string,
  ) {
    return this.teamService.removeMember(id, targetUserId, userId);
  }

  // ─── Shared Sessions ────────────────────────────────────────────

  @Post(':id/sessions')
  shareSession(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: ShareSessionDto,
  ) {
    return this.teamService.shareSession(id, dto.sessionId, userId);
  }

  @Get(':id/sessions')
  getTeamSessions(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.teamService.getTeamSessions(id, userId);
  }

  // ─── Comments ────────────────────────────────────────────────────

  @Post('sessions/:sessionId/comments')
  addComment(
    @CurrentUser('id') userId: string,
    @Param('sessionId') sessionId: string,
    @Body() dto: AddCommentDto,
  ) {
    return this.teamService.addComment(sessionId, userId, dto.content, dto.parentId);
  }

  @Get('sessions/:sessionId/comments')
  getComments(
    @CurrentUser('id') userId: string,
    @Param('sessionId') sessionId: string,
  ) {
    return this.teamService.getComments(sessionId, userId);
  }

  @Delete('comments/:commentId')
  deleteComment(
    @CurrentUser('id') userId: string,
    @Param('commentId') commentId: string,
  ) {
    return this.teamService.deleteComment(commentId, userId);
  }

  // ─── Architecture Decisions ──────────────────────────────────────

  @Post(':id/decisions')
  createDecision(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: CreateDecisionDto,
  ) {
    return this.teamService.createDecision(id, userId, dto);
  }

  @Get(':id/decisions')
  getDecisions(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.teamService.getDecisions(id, userId);
  }

  @Patch('decisions/:decisionId/status')
  updateDecisionStatus(
    @CurrentUser('id') userId: string,
    @Param('decisionId') decisionId: string,
    @Body() dto: UpdateDecisionStatusDto,
  ) {
    return this.teamService.updateDecisionStatus(decisionId, userId, dto.status);
  }
}
