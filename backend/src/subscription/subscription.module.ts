import { Module } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { SubscriptionController } from './subscription.controller';
import { PlanLimitService } from './plan-limit.service';
import { CreditsModule } from '../credits/credits.module';

@Module({
  imports: [CreditsModule],
  controllers: [SubscriptionController],
  providers: [SubscriptionService, PlanLimitService],
  exports: [SubscriptionService, PlanLimitService],
})
export class SubscriptionModule {}
