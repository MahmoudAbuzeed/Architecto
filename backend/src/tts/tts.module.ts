import { Module } from '@nestjs/common';
import { TtsService } from './tts.service.js';
import { TtsController } from './tts.controller.js';
import { SubscriptionModule } from '../subscription/subscription.module.js';

@Module({
  imports: [SubscriptionModule],
  controllers: [TtsController],
  providers: [TtsService],
  exports: [TtsService],
})
export class TtsModule {}
