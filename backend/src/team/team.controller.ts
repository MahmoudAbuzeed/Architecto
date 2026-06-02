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
import { FeatureFlagGuard } from '../common/guards/feature-flag.guard';
import { RequireFeature } from '../common/decorators/require-feature.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { TeamService } from './team.service';
import {
  IsString,
  IsOptional,
  IsArray,
  IsIn,
  MinLength,
} from 'class-validator';
import { DecisionStatus, ReviewStatus, TeamRole } from '@prisma/client';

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

class UpdateReviewStatusDto {
  @IsString()
  @IsIn([
    'DRAFT',
    'PENDING_REVIEW',
    'IN_REVIEW',
    'CHANGES_REQUESTED',
    'APPROVED',
  ])
  status: ReviewStatus;
}

class UpdateMemberRoleDto {
  @IsString()
  @IsIn(['ADMIN', 'MEMBER', 'VIEWER'])
  role: TeamRole;
}

class UpdateDecisionDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  context?: string;

  @IsString()
  @IsOptional()
  decision?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  alternatives?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  consequences?: string[];

  @IsString()
  @IsOptional()
  sessionId?: string;
}

// ─── Controller ──────────────────────────────────────────────────────

@Controller('teams')
@UseGuards(JwtAuthGuard, FeatureFlagGuard)
@RequireFeature('teams')
export class TeamController {
  constructor(private teamService: TeamService) {}

  // ─── Teams ───────────────────────────────────────────────────────

  @Post()
  createTeam(@CurrentUser('id') userId: string, @Body() dto: CreateTeamDto) {
    return this.teamService.createTeam(userId, dto.name, dto.description);
  }

  @Get()
  getMyTeams(@CurrentUser('id') userId: string) {
    return this.teamService.getMyTeams(userId);
  }

  @Get(':id')
  getTeam(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.teamService.getTeam(id, userId);
  }

  @Delete(':id')
  deleteTeam(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.teamService.deleteTeam(id, userId);
  }

  // ─── Invites ─────────────────────────────────────────────────────

  @Get(':id/invite')
  getInviteLink(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.teamService.getInviteLink(id, userId);
  }

  @Post('join/:inviteCode')
  joinByInvite(
    @CurrentUser('id') userId: string,
    @Param('inviteCode') inviteCode: string,
  ) {
    return this.teamService.joinByInvite(inviteCode, userId);
  }

  @Post(':id/sync-credits')
  syncEnterpriseCredits(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.teamService.syncEnterpriseCredits(id, userId);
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
  getTeamSessions(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.teamService.getTeamSessions(id, userId);
  }

  // ─── Comments ────────────────────────────────────────────────────

  @Post('sessions/:sessionId/comments')
  addComment(
    @CurrentUser('id') userId: string,
    @Param('sessionId') sessionId: string,
    @Body() dto: AddCommentDto,
  ) {
    return this.teamService.addComment(
      sessionId,
      userId,
      dto.content,
      dto.parentId,
    );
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

  @Post(':id/decisions/from-session')
  createDecisionFromSession(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() body: { sessionId: string },
  ) {
    return this.teamService.createDecisionFromSession(
      id,
      userId,
      body.sessionId,
    );
  }

  @Get(':id/decisions')
  getDecisions(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.teamService.getDecisions(id, userId);
  }

  @Patch('decisions/:decisionId/status')
  updateDecisionStatus(
    @CurrentUser('id') userId: string,
    @Param('decisionId') decisionId: string,
    @Body() dto: UpdateDecisionStatusDto,
  ) {
    return this.teamService.updateDecisionStatus(
      decisionId,
      userId,
      dto.status,
    );
  }

  @Patch('decisions/:decisionId')
  updateDecision(
    @CurrentUser('id') userId: string,
    @Param('decisionId') decisionId: string,
    @Body() dto: UpdateDecisionDto,
  ) {
    return this.teamService.updateDecision(decisionId, userId, dto);
  }

  // ─── Review Workflow ──────────────────────────────────────────────

  @Post(':id/sessions/:sessionId/request-review')
  requestReview(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Param('sessionId') sessionId: string,
  ) {
    return this.teamService.requestReview(id, sessionId, userId);
  }

  @Patch(':id/sessions/:sessionId/review-status')
  updateReviewStatus(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Param('sessionId') sessionId: string,
    @Body() dto: UpdateReviewStatusDto,
  ) {
    return this.teamService.updateReviewStatus(
      id,
      sessionId,
      userId,
      dto.status,
    );
  }

  // ─── Role Management ──────────────────────────────────────────────

  @Patch(':id/members/:targetUserId/role')
  updateMemberRole(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Param('targetUserId') targetUserId: string,
    @Body() dto: UpdateMemberRoleDto,
  ) {
    return this.teamService.updateMemberRole(
      id,
      targetUserId,
      userId,
      dto.role,
    );
  }

  @Post(':id/leave')
  leaveTeam(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.teamService.leaveTeam(id, userId);
  }

  // ─── Activity Feed ────────────────────────────────────────────────

  @Get(':id/activity')
  getActivityFeed(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.teamService.getActivityFeed(id, userId);
  }

  // ─── Analytics ──────────────────────────────────────────────────

  @Get(':id/analytics')
  getTeamAnalytics(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.teamService.getTeamAnalytics(id, userId);
  }

  @Get(':id/members/:targetUserId/learning')
  getMemberLearning(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Param('targetUserId') targetUserId: string,
  ) {
    return this.teamService.getMemberLearningDetails(id, targetUserId, userId);
  }

  // ─── Org Hierarchy ──────────────────────────────────────────────

  @Get(':id/children')
  getChildTeams(
    @Param('id') teamId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.teamService.getChildTeams(teamId, userId);
  }

  @Patch(':id/parent')
  setParentTeam(
    @Param('id') teamId: string,
    @Body() body: { parentId: string | null },
    @CurrentUser('id') userId: string,
  ) {
    return this.teamService.setParentTeam(teamId, body.parentId, userId);
  }

  // ─── Team Settings ───────────────────────────────────────────────

  @Get(':id/settings')
  getTeamSettings(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.teamService.getTeamSettings(id, userId);
  }

  @Patch(':id/settings')
  updateTeamSettings(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() body: { settings: Record<string, unknown> },
  ) {
    return this.teamService.updateTeamSettings(id, userId, body.settings);
  }

  // ─── Diagram Imports ──────────────────────────────────────────────

  @Post(':id/imports')
  importDiagram(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body()
    body: {
      title: string;
      description?: string;
      imageUrl: string;
      sourceType?: string;
    },
  ) {
    return this.teamService.importDiagram(id, userId, body);
  }

  @Get(':id/imports')
  getImports(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.teamService.getImports(id, userId);
  }

  @Delete(':id/imports/:importId')
  deleteImport(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Param('importId') importId: string,
  ) {
    return this.teamService.deleteImport(id, importId, userId);
  }

  @Post(':id/imports/:importId/analyze')
  analyzeImport(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Param('importId') importId: string,
  ) {
    return this.teamService.analyzeImport(id, importId, userId);
  }
}
