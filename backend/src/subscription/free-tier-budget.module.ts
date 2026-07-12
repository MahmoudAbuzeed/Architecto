import { Global, Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { FreeTierBudgetService } from './free-tier-budget.service';

/**
 * Global so any feature that makes a FREE (creditless) live-AI call — chat
 * (Learn/Design/Interview), walkthrough, etc. — can inject the budget fuse
 * without threading module imports. Mirrors PlanCapabilityModule / FeatureFlagModule.
 */
@Global()
@Module({
  imports: [PrismaModule],
  providers: [FreeTierBudgetService],
  exports: [FreeTierBudgetService],
})
export class FreeTierBudgetModule {}
