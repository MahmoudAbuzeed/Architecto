import { Module } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { SubscriptionController } from './subscription.controller';
import { LemonSqueezyService } from './lemonsqueezy.service';
import { StripeProvider } from './providers/stripe.provider';
import { PaddleProvider } from './providers/paddle.provider';
import { PaymobProvider } from './providers/paymob.provider';
import { RevenueCatProvider } from './providers/revenuecat.provider';
import { PaymentProviderRegistry } from './providers/payment-provider.registry';
import { PlanLimitService } from './plan-limit.service';
import { SubscriptionCronService } from './subscription-cron.service';
import { CreditsModule } from '../credits/credits.module';
import { AnalyticsModule } from '../analytics/analytics.module';

@Module({
  imports: [CreditsModule, AnalyticsModule],
  controllers: [SubscriptionController],
  providers: [
    SubscriptionService,
    LemonSqueezyService,
    StripeProvider,
    PaddleProvider,
    PaymobProvider,
    RevenueCatProvider,
    PaymentProviderRegistry,
    PlanLimitService,
    SubscriptionCronService,
  ],
  exports: [
    SubscriptionService,
    LemonSqueezyService,
    PaymentProviderRegistry,
    PlanLimitService,
  ],
})
export class SubscriptionModule {}
