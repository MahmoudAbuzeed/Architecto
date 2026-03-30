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
import { CreateBlueprintDto, AddCandidateDto, UpdatePipelineConfigDto, ManualActionDto, UpdateCompanyStandardsDto, GenerateStandardsDto, CreateBatchDto, AddBatchCandidatesDto } from './dto/screening.dto';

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
}
