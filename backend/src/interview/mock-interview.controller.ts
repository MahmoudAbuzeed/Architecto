import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { FeatureFlagGuard } from '../common/guards/feature-flag.guard.js';
import { RequireFeature } from '../common/decorators/require-feature.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { MockInterviewService } from './mock-interview.service.js';
import {
  MockInterviewRole,
  MockInterviewLevel,
  MockInterviewStatus,
  MockInterviewPhaseType,
} from '@prisma/client';

@Controller('interview/mock')
@UseGuards(JwtAuthGuard, FeatureFlagGuard)
@RequireFeature('interview')
export class MockInterviewController {
  constructor(private readonly mockInterviewService: MockInterviewService) {}

  @Get('tracks')
  getTracks() {
    return this.mockInterviewService.getAvailableTracks();
  }

  @Post('custom-role/validate')
  @Throttle({ short: { ttl: 60000, limit: 3 } })
  validateCustomRole(
    @CurrentUser('id') userId: string,
    @Body('title') title: string,
  ) {
    return this.mockInterviewService.validateCustomRole(userId, title);
  }

  @Post('start')
  startMockInterview(
    @CurrentUser('id') userId: string,
    @Body('role') role: MockInterviewRole,
    @Body('level') level: MockInterviewLevel,
    @Body('language') language?: string,
    @Body('customRoleTitle') customRoleTitle?: string,
    @Body('customTrack')
    customTrack?: {
      label: string;
      category: string;
      description: string;
      phases: {
        phaseType: MockInterviewPhaseType;
        durationMinutes: number;
        weight: number;
      }[];
    },
  ) {
    return this.mockInterviewService.startMockInterview(
      userId,
      role,
      level,
      language,
      customRoleTitle,
      customTrack,
    );
  }

  @Post(':id/phases/:order/start')
  startPhase(
    @CurrentUser('id') userId: string,
    @Param('id') mockInterviewId: string,
    @Param('order') order: string,
  ) {
    return this.mockInterviewService.startPhase(
      userId,
      mockInterviewId,
      parseInt(order, 10),
    );
  }

  @Post(':id/abandon')
  abandonMockInterview(
    @CurrentUser('id') userId: string,
    @Param('id') mockInterviewId: string,
  ) {
    return this.mockInterviewService.abandonMockInterview(
      userId,
      mockInterviewId,
    );
  }

  @Get('list')
  getMockInterviews(
    @CurrentUser('id') userId: string,
    @Query('role') role?: MockInterviewRole,
    @Query('level') level?: MockInterviewLevel,
    @Query('status') status?: MockInterviewStatus,
  ) {
    return this.mockInterviewService.getMockInterviews(userId, {
      role,
      level,
      status,
    });
  }

  @Get('stats')
  getMockInterviewStats(@CurrentUser('id') userId: string) {
    return this.mockInterviewService.getMockInterviewStats(userId);
  }

  @Get(':id')
  getMockInterviewDetail(
    @CurrentUser('id') userId: string,
    @Param('id') mockInterviewId: string,
  ) {
    return this.mockInterviewService.getMockInterviewDetail(
      mockInterviewId,
      userId,
    );
  }
}
