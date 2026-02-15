import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { AiModule } from '../ai/ai.module';
import { CreditsModule } from '../credits/credits.module';
import { LearnModule } from '../learn/learn.module';
import { InterviewModule } from '../interview/interview.module';

@Module({
  imports: [AiModule, CreditsModule, LearnModule, InterviewModule],
  controllers: [ChatController],
  providers: [ChatService],
})
export class ChatModule {}
