import { Module } from '@nestjs/common';
import { ScreeningController } from './screening.controller';
import { ScreeningService } from './screening.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AiModule } from '../ai/ai.module';
import { MailModule } from '../mail/mail.module';
import { UploadModule } from '../upload/upload.module';
import { CreditsModule } from '../credits/credits.module';
import { SubscriptionModule } from '../subscription/subscription.module';
import { CodeExecutionModule } from '../code-execution/code-execution.module';

@Module({
  imports: [
    PrismaModule,
    AiModule,
    MailModule,
    UploadModule,
    CreditsModule,
    SubscriptionModule,
    CodeExecutionModule,
  ],
  controllers: [ScreeningController],
  providers: [ScreeningService],
})
export class ScreeningModule {}
