import { Global, Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PlanCapabilityService } from './plan-capability.service';

/**
 * Global so PlanLimitService, SubscriptionService and AdminController can all
 * inject PlanCapabilityService without import cycles (mirrors FeatureFlagModule).
 * FeatureFlagService is itself provided by the @Global() FeatureFlagModule.
 */
@Global()
@Module({
  imports: [PrismaModule],
  providers: [PlanCapabilityService],
  exports: [PlanCapabilityService],
})
export class PlanCapabilityModule {}
