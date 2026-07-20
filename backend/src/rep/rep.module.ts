import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import { LearnModule } from '../learn/learn.module';
import { SubscriptionModule } from '../subscription/subscription.module';
import { TtsModule } from '../tts/tts.module';
import { RepController } from './rep.controller';
import { RepService } from './rep.service';
import { RepGradingService } from './rep-grading.service';

// Mobile "daily rep" module: one featured question per day, single-shot AI
// grading, drill list, follow-up redemption, and spoken question audio.
// Composes existing services (gamification streak, plan limits, TTS, AI) —
// no changes to the interview/learn flows themselves.
@Module({
  imports: [AiModule, LearnModule, SubscriptionModule, TtsModule],
  controllers: [RepController],
  providers: [RepService, RepGradingService],
})
export class RepModule {}
