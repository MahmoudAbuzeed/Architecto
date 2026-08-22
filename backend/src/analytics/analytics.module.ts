import { Module } from '@nestjs/common';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { ActivityService } from './activity.service';
import { ActivityAnalyticsService } from './activity-analytics.service';
import { ActivityCronService } from './activity-cron.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AnalyticsController],
  providers: [
    AnalyticsService,
    ActivityService,
    ActivityAnalyticsService,
    ActivityCronService,
  ],
  exports: [AnalyticsService, ActivityAnalyticsService],
})
export class AnalyticsModule {}
