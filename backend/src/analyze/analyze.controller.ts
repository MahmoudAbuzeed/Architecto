import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { AnalyzeService } from './analyze.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('analyze')
@UseGuards(JwtAuthGuard)
export class AnalyzeController {
  constructor(private analyzeService: AnalyzeService) {}

  /**
   * Submit a project report for architecture analysis.
   * Called by the CLI after deep scanning a codebase.
   */
  @Post('report')
  @SkipThrottle()
  async submitReport(
    @CurrentUser('id') userId: string,
    @Body() projectReport: Record<string, unknown>,
  ) {
    return this.analyzeService.submitReport(userId, projectReport);
  }

  /**
   * List all analysis reports for the current user.
   */
  @Get('reports')
  async getReports(@CurrentUser('id') userId: string) {
    return this.analyzeService.getReports(userId);
  }

  /**
   * Get a specific analysis report with full details.
   */
  @Get('reports/:id')
  async getReport(
    @Param('id') reportId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.analyzeService.getReport(reportId, userId);
  }
}
