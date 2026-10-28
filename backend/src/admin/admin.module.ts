import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminAnalyticsService } from './admin-analytics.service';
import { PrismaModule } from '../prisma/prisma.module';
import { CreditsModule } from '../credits/credits.module';
import { ContactModule } from '../contact/contact.module';
import { MailModule } from '../mail/mail.module';
import { LearnModule } from '../learn/learn.module';
import { AiModule } from '../ai/ai.module';
import { SubscriptionModule } from '../subscription/subscription.module';
import { AnalyticsModule } from '../analytics/analytics.module';
import { LifecycleModule } from '../lifecycle/lifecycle.module';

@Module({
  imports: [
    PrismaModule,
    CreditsModule,
    ContactModule,
    MailModule,
    LearnModule,
    AiModule,
    SubscriptionModule,
    AnalyticsModule,
    LifecycleModule,
  ],
  controllers: [AdminController],
  providers: [AdminService, AdminAnalyticsService],
})
export class AdminModule {}
