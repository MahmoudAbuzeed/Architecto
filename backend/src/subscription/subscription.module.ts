import { Module } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { SubscriptionController } from './subscription.controller';
import { LemonSqueezyService } from './lemonsqueezy.service';
import { PlanLimitService } from './plan-limit.service';
import { CreditsModule } from '../credits/credits.module';

@Module({
  imports: [CreditsModule],
  controllers: [SubscriptionController],
  providers: [SubscriptionService, LemonSqueezyService, PlanLimitService],
  exports: [SubscriptionService, LemonSqueezyService, PlanLimitService],
})
export class SubscriptionModule {}
