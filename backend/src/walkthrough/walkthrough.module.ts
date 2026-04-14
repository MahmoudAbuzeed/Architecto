import { Module } from '@nestjs/common';
import { WalkthroughController } from './walkthrough.controller';
import { WalkthroughService } from './walkthrough.service';
import { AiModule } from '../ai/ai.module';
import { CreditsModule } from '../credits/credits.module';

@Module({
  imports: [AiModule, CreditsModule],
  controllers: [WalkthroughController],
  providers: [WalkthroughService],
  exports: [WalkthroughService],
})
export class WalkthroughModule {}
