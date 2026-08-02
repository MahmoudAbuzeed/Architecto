import { Module } from '@nestjs/common';
import { WalkthroughController } from './walkthrough.controller';
import { WalkthroughService } from './walkthrough.service';
import { WalkthroughReconcileCronService } from './walkthrough-reconcile-cron.service';
import { AiModule } from '../ai/ai.module';
import { CreditsModule } from '../credits/credits.module';
import { SubscriptionModule } from '../subscription/subscription.module';

@Module({
  imports: [AiModule, CreditsModule, SubscriptionModule],
  controllers: [WalkthroughController],
  providers: [WalkthroughService, WalkthroughReconcileCronService],
  exports: [WalkthroughService],
})
export class WalkthroughModule {}
