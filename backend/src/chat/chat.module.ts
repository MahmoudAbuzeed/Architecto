import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { AiModule } from '../ai/ai.module';
import { CreditsModule } from '../credits/credits.module';
import { SubscriptionModule } from '../subscription/subscription.module';
import { LearnModule } from '../learn/learn.module';
import { InterviewModule } from '../interview/interview.module';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [
    AiModule,
    CreditsModule,
    SubscriptionModule,
    LearnModule,
    InterviewModule,
    UploadModule,
  ],
  controllers: [ChatController],
  providers: [ChatService],
})
export class ChatModule {}
