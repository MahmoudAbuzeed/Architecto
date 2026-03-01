import { Module } from '@nestjs/common';
import { LearnService } from './learn.service';
import { LearnController } from './learn.controller';
import { LearnGamificationService } from './learn-gamification.service';
import { LearnGamificationController } from './learn-gamification.controller';
import { CreditsModule } from '../credits/credits.module';
import { AiModule } from '../ai/ai.module';
import { SubscriptionModule } from '../subscription/subscription.module';

@Module({
  imports: [CreditsModule, AiModule, SubscriptionModule],
  controllers: [LearnController, LearnGamificationController],
  providers: [LearnService, LearnGamificationService],
  exports: [LearnService, LearnGamificationService],
})
export class LearnModule {}
