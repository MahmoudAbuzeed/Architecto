import { Module } from '@nestjs/common';
import { InterviewController } from './interview.controller';
import { InterviewService } from './interview.service';
import { MockInterviewController } from './mock-interview.controller';
import { MockInterviewService } from './mock-interview.service';
import { SubscriptionModule } from '../subscription/subscription.module';
import { AiModule } from '../ai/ai.module';
import { CreditsModule } from '../credits/credits.module';

@Module({
  imports: [SubscriptionModule, AiModule, CreditsModule],
  controllers: [InterviewController, MockInterviewController],
  providers: [InterviewService, MockInterviewService],
  exports: [InterviewService, MockInterviewService],
})
export class InterviewModule {}
