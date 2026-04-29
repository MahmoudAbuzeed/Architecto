import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { SkipThrottle } from '@nestjs/throttler';
import { ScreeningService } from './screening.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreateBlueprintDto, AddCandidateDto, UpdatePipelineConfigDto, ManualActionDto, ManualEmailDto, UpdateCompanyStandardsDto, GenerateStandardsDto, CreateBatchDto, AddBatchCandidatesDto, CreateBlueprintStepDto, UpdateBlueprintStepDto, ReorderStepsDto, UpdateStepContentDto, UpdateJobDescriptionDto } from './dto/screening.dto';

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

  // ─── Job Description ─────────────────────────────────────────

  @Post('blueprints/:id/job-description/generate')
  @SkipThrottle()
  @UseGuards(JwtAuthGuard)
  generateJobDescription(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
  ) {
    return this.screeningService.generateJobDescription(userId, teamId, id);
  }

  @Post('blueprints/:id/job-description')
  @UseGuards(JwtAuthGuard)
  updateJobDescription(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
    @Body() dto: UpdateJobDescriptionDto,
  ) {
    return this.screeningService.updateJobDescription(userId, teamId, id, dto.jobDescription ?? null);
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
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.screeningService.listCandidates(userId, teamId, status, page ? Number(page) : 1, limit ? Number(limit) : 20);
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

  @SkipThrottle()
  @Post('candidates/:id/score')
  @UseGuards(JwtAuthGuard)
  scoreCandidate(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
  ) {
    return this.screeningService.scoreCandidate(userId, teamId, id);
  }

  @Post('candidates/:id/promote')
  @UseGuards(JwtAuthGuard)
  promoteCandidate(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
    @Body() dto: ManualActionDto,
  ) {
    return this.screeningService.promoteCandidate(userId, teamId, id, dto.notes);
  }

  @Post('candidates/:id/reject')
  @UseGuards(JwtAuthGuard)
  rejectCandidate(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
    @Body() dto: ManualActionDto,
  ) {
    return this.screeningService.rejectCandidate(userId, teamId, id, dto.notes);
  }

  // ─── Manual Emails ────────────────────────────────────────────

  @Post('candidates/:id/email/acceptance')
  @UseGuards(JwtAuthGuard)
  sendAcceptanceEmail(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
    @Body() dto: ManualEmailDto,
  ) {
    return this.screeningService.sendAcceptanceEmail(userId, teamId, id, dto.customMessage);
  }

  @Post('candidates/:id/email/rejection')
  @UseGuards(JwtAuthGuard)
  sendRejectionEmail(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
    @Body() dto: ManualEmailDto,
  ) {
    return this.screeningService.sendRejectionEmail(userId, teamId, id, dto.customMessage);
  }

  // ─── CV (re-)analysis + full report ───────────────────────────

  @Post('candidates/:id/cv/reanalyze')
  @UseGuards(JwtAuthGuard)
  reanalyzeCv(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
  ) {
    return this.screeningService.reanalyzeCv(userId, teamId, id);
  }

  @Get('candidates/:id/full-report')
  @UseGuards(JwtAuthGuard)
  getFullReport(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
  ) {
    return this.screeningService.getFullReport(userId, teamId, id);
  }

  // ─── Pipeline Config ──────────────────────────────────────────

  @Post('blueprints/:id/config')
  @UseGuards(JwtAuthGuard)
  createOrUpdateConfig(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') blueprintId: string,
    @Body() dto: UpdatePipelineConfigDto,
  ) {
    return this.screeningService.createOrUpdatePipelineConfig(userId, teamId, blueprintId, dto);
  }

  @Get('blueprints/:id/config')
  @UseGuards(JwtAuthGuard)
  getConfig(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') blueprintId: string,
  ) {
    return this.screeningService.getPipelineConfig(userId, teamId, blueprintId);
  }

  // ─── Company Standards ───────────────────────────────────────

  @Get('standards')
  @UseGuards(JwtAuthGuard)
  getStandards(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
  ) {
    return this.screeningService.getCompanyStandards(userId, teamId);
  }

  @Post('standards')
  @UseGuards(JwtAuthGuard)
  updateStandards(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Body() dto: UpdateCompanyStandardsDto,
  ) {
    return this.screeningService.updateCompanyStandards(userId, teamId, dto);
  }

  @Post('standards/generate')
  @UseGuards(JwtAuthGuard)
  generateStandards(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Body() dto: GenerateStandardsDto,
  ) {
    return this.screeningService.generateCompanyStandards(userId, teamId, dto);
  }

  // ─── Screening Batches ──────────────────────────────────────

  @Post('batches')
  @UseGuards(JwtAuthGuard)
  createBatch(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Body() dto: CreateBatchDto,
  ) {
    return this.screeningService.createBatch(userId, teamId, dto);
  }

  @Get('batches')
  @UseGuards(JwtAuthGuard)
  listBatches(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
  ) {
    return this.screeningService.listBatches(userId, teamId);
  }

  @Get('batches/:id')
  @UseGuards(JwtAuthGuard)
  getBatch(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
  ) {
    return this.screeningService.getBatch(userId, teamId, id);
  }

  @Post('batches/:id/candidates')
  @UseGuards(JwtAuthGuard)
  addBatchCandidates(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
    @Body() dto: AddBatchCandidatesDto,
  ) {
    return this.screeningService.addBatchCandidates(userId, teamId, id, dto);
  }

  @Post('batches/:id/start')
  @UseGuards(JwtAuthGuard)
  startBatch(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
  ) {
    return this.screeningService.startBatch(userId, teamId, id);
  }

  @Post('batches/:id/evaluate')
  @UseGuards(JwtAuthGuard)
  evaluateBatch(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') id: string,
  ) {
    return this.screeningService.evaluateBatch(userId, teamId, id);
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

  // ─── Live Chat Screening (Public, token-based, SSE) ────────

  @SkipThrottle()
  @Post('interview/:token/chat')
  async streamChatMessage(
    @Param('token') token: string,
    @Body() body: { message: string },
    @Res() res: Response,
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    try {
      const stream = this.screeningService.streamChatMessage(token, body.message);
      for await (const event of stream) {
        if (event.type === 'chunk') {
          res.write(`data: ${JSON.stringify({ type: 'chunk', text: event.text })}\n\n`);
        } else if (event.type === 'usage') {
          res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Streaming failed';
      res.write(`data: ${JSON.stringify({ type: 'error', message })}\n\n`);
    }

    res.end();
  }

  @Post('interview/:token/chat/complete')
  completeChatInterview(@Param('token') token: string) {
    return this.screeningService.completeChatInterview(token);
  }

  // ─── Per-step submission (Public, token-based) ─────────────

  @Post('interview/:token/steps/:stepId/submit')
  submitStep(
    @Param('token') token: string,
    @Param('stepId') stepId: string,
    @Body() body: { submission: unknown },
  ) {
    return this.screeningService.submitStepResult(token, stepId, body.submission);
  }

  // ─── Blueprint Steps (Protected) ───────────────────────────

  @Get('blueprints/:id/steps')
  @UseGuards(JwtAuthGuard)
  listBlueprintSteps(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') blueprintId: string,
  ) {
    return this.screeningService.listBlueprintSteps(userId, teamId, blueprintId);
  }

  @Post('blueprints/:id/steps')
  @UseGuards(JwtAuthGuard)
  createBlueprintStep(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') blueprintId: string,
    @Body() dto: CreateBlueprintStepDto,
  ) {
    return this.screeningService.createBlueprintStep(userId, teamId, blueprintId, dto);
  }

  @Post('blueprints/:id/steps/reorder')
  @UseGuards(JwtAuthGuard)
  reorderBlueprintSteps(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') blueprintId: string,
    @Body() dto: ReorderStepsDto,
  ) {
    return this.screeningService.reorderBlueprintSteps(userId, teamId, blueprintId, dto);
  }

  @Post('blueprints/:id/steps/:stepId')
  @UseGuards(JwtAuthGuard)
  updateBlueprintStep(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') blueprintId: string,
    @Param('stepId') stepId: string,
    @Body() dto: UpdateBlueprintStepDto,
  ) {
    return this.screeningService.updateBlueprintStep(userId, teamId, blueprintId, stepId, dto);
  }

  @Post('blueprints/:id/steps/:stepId/refine')
  @SkipThrottle()
  @UseGuards(JwtAuthGuard)
  refineBlueprintStep(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') blueprintId: string,
    @Param('stepId') stepId: string,
  ) {
    return this.screeningService.refineBlueprintStep(userId, teamId, blueprintId, stepId);
  }

  @Post('blueprints/:id/steps/:stepId/content')
  @UseGuards(JwtAuthGuard)
  updateBlueprintStepContent(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') blueprintId: string,
    @Param('stepId') stepId: string,
    @Body() dto: UpdateStepContentDto,
  ) {
    return this.screeningService.updateBlueprintStepContent(userId, teamId, blueprintId, stepId, dto);
  }

  @Post('blueprints/:id/steps/:stepId/delete')
  @UseGuards(JwtAuthGuard)
  deleteBlueprintStep(
    @CurrentUser('id') userId: string,
    @Query('teamId') teamId: string,
    @Param('id') blueprintId: string,
    @Param('stepId') stepId: string,
  ) {
    return this.screeningService.deleteBlueprintStep(userId, teamId, blueprintId, stepId);
  }
}
