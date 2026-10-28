import { Module } from '@nestjs/common';
import { LifecycleService } from './lifecycle.service';
import { LifecycleCronService } from './lifecycle-cron.service';

// PrismaModule, MailModule and FeatureFlagModule are @Global.
@Module({
  providers: [LifecycleService, LifecycleCronService],
  exports: [LifecycleService],
})
export class LifecycleModule {}
