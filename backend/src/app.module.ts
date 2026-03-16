import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { AiModule } from './ai/ai.module';
import { ChatModule } from './chat/chat.module';
import { DesignModule } from './design/design.module';
import { TemplateModule } from './template/template.module';
import { ScoreModule } from './score/score.module';
import { GalleryModule } from './gallery/gallery.module';
import { ExportModule } from './export/export.module';
import { CreditsModule } from './credits/credits.module';
import { SubscriptionModule } from './subscription/subscription.module';
import { LearnModule } from './learn/learn.module';
import { AnalyzeModule } from './analyze/analyze.module';
import { InterviewModule } from './interview/interview.module';
import { TeamModule } from './team/team.module';
import { IntelligenceModule } from './intelligence/intelligence.module';
import { RepositoryModule } from './repository/repository.module';
import { MailModule } from './mail/mail.module';
import { AdminModule } from './admin/admin.module';
import { CodeExecutionModule } from './code-execution/code-execution.module';
import { ContactModule } from './contact/contact.module';
import { CareerPathModule } from './career-path/career-path.module';
import { UploadModule } from './upload/upload.module';
import { AuditModule } from './audit/audit.module';
import { ApiKeyModule } from './api-key/api-key.module';
import { WebhookModule } from './webhook/webhook.module';
import { NewsletterModule } from './newsletter/newsletter.module';
import { WhiteboardModule } from './whiteboard/whiteboard.module';
import { FeatureFlagModule } from './feature-flag/feature-flag.module';
import { TtsModule } from './tts/tts.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000,
        limit: 3,
      },
      {
        name: 'medium',
        ttl: 10000,
        limit: 20,
      },
      {
        name: 'long',
        ttl: 60000,
        limit: 60,
      },
    ]),
    MailModule,
    PrismaModule,
    AuthModule,
    AiModule,
    ChatModule,
    DesignModule,
    TemplateModule,
    ScoreModule,
    GalleryModule,
    ExportModule,
    CreditsModule,
    SubscriptionModule,
    LearnModule,
    AnalyzeModule,
    InterviewModule,
    TeamModule,
    IntelligenceModule,
    RepositoryModule,
    AdminModule,
    CodeExecutionModule,
    ContactModule,
    CareerPathModule,
    UploadModule,
    AuditModule,
    ApiKeyModule,
    WebhookModule,
    NewsletterModule,
    WhiteboardModule,
    FeatureFlagModule,
    TtsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
