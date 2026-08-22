import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AdminGuard } from '../common/guards/admin.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AnalyticsService } from './analytics.service';
import { TrackEventDto } from './analytics.dto';
import { ActivityService } from './activity.service';
import { TrackActivityBatchDto } from './activity.dto';

@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly analytics: AnalyticsService,
    private readonly activity: ActivityService,
  ) {}

  /** Record a client-side funnel event for the current user. */
  @Post('event')
  @UseGuards(JwtAuthGuard)
  @Throttle({ long: { limit: 60, ttl: 60000 } })
  @HttpCode(HttpStatus.NO_CONTENT)
  async track(
    @CurrentUser('id') userId: string,
    @Body() dto: TrackEventDto,
  ): Promise<void> {
    await this.analytics.track(userId, dto.type, dto.metadata);
  }

  /** Batched first-party activity ingest (page views / time-on-page / interactions). */
  @Post('activity')
  @UseGuards(JwtAuthGuard)
  @Throttle({ long: { limit: 60, ttl: 60000 } })
  @HttpCode(HttpStatus.NO_CONTENT)
  async trackActivity(
    @CurrentUser('id') userId: string,
    @Body() dto: TrackActivityBatchDto,
  ): Promise<void> {
    await this.activity.ingest(userId, dto);
  }

  /** Admin-only conversion funnel over a trailing window (default 30 days). */
  @Get('funnel')
  @UseGuards(AdminGuard)
  async funnel(@Query('days') days?: string) {
    const parsed = Number(days);
    const window = Number.isFinite(parsed) && parsed > 0 ? parsed : 30;
    const since = new Date(Date.now() - window * 24 * 60 * 60 * 1000);
    return this.analytics.getFunnel(since);
  }

  /** Admin-only signups + paid conversions by marketing source (default 30 days). */
  @Get('sources')
  @UseGuards(AdminGuard)
  async sources(@Query('days') days?: string) {
    const parsed = Number(days);
    const window = Number.isFinite(parsed) && parsed > 0 ? parsed : 30;
    const since = new Date(Date.now() - window * 24 * 60 * 60 * 1000);
    return this.analytics.getSources(since);
  }
}
