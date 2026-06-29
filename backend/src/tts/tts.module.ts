import { Module } from '@nestjs/common';
import { TtsService } from './tts.service.js';
import { TtsController } from './tts.controller.js';
import { TtsLexiconController } from './tts-lexicon.controller.js';
import { SubscriptionModule } from '../subscription/subscription.module.js';

@Module({
  imports: [SubscriptionModule],
  controllers: [TtsController, TtsLexiconController],
  providers: [TtsService],
  exports: [TtsService],
})
export class TtsModule {}
