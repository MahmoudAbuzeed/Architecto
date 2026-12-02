import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { UserThrottlerGuard } from './common/guards/user-throttler.guard';
import { APP_GUARD } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import nrPino from '@newrelic/pino-enricher';
import { envValidationSchema } from './config/env.validation';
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
import { LearnScheduleModule } from './learn-schedule/learn-schedule.module';
import { WalkthroughModule } from './walkthrough/walkthrough.module';

import { InterviewModule } from './interview/interview.module';
import { TeamModule } from './team/team.module';
import { MailModule } from './mail/mail.module';
import { AdminModule } from './admin/admin.module';
import { LammaBridgeModule } from './lamma-bridge/lamma-bridge.module';
import { CodeExecutionModule } from './code-execution/code-execution.module';
import { ContactModule } from './contact/contact.module';
import { CareerPathModule } from './career-path/career-path.module';
import { CompanyPrepModule } from './company-prep/company-prep.module';
import { ScreeningModule } from './screening/screening.module';
import { TtsModule } from './tts/tts.module';
import { RepModule } from './rep/rep.module';
import { UploadModule } from './upload/upload.module';
import { AuditModule } from './audit/audit.module';
import { ApiKeyModule } from './api-key/api-key.module';
import { WebhookModule } from './webhook/webhook.module';
import { WhiteboardModule } from './whiteboard/whiteboard.module';
import { FeatureFlagModule } from './feature-flag/feature-flag.module';
import { PlanCapabilityModule } from './subscription/plan-capability.module';
import { FreeTierBudgetModule } from './subscription/free-tier-budget.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { LifecycleModule } from './lifecycle/lifecycle.module';
import { McpModule } from './mcp/mcp.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
      validationOptions: { abortEarly: true },
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        transport:
          process.env.NODE_ENV !== 'production'
            ? {
                target: 'pino-pretty',
                options: { colorize: true, singleLine: true },
              }
            : undefined,
        level: process.env.NODE_ENV !== 'production' ? 'debug' : 'info',
        autoLogging: true,
        redact: ['req.headers.authorization', 'req.headers.cookie'],
        ...(process.env.NEW_RELIC_LICENSE_KEY ? nrPino() : {}),
      },
    }),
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
    LearnScheduleModule,
    WalkthroughModule,
    InterviewModule,
    TeamModule,
    AdminModule,
    LammaBridgeModule,
    CodeExecutionModule,
    ContactModule,
    CareerPathModule,
    CompanyPrepModule,
    ScreeningModule,
    UploadModule,
    AuditModule,
    ApiKeyModule,
    WebhookModule,
    WhiteboardModule,
    FeatureFlagModule,
    PlanCapabilityModule,
    FreeTierBudgetModule,
    AnalyticsModule,
    LifecycleModule,
    TtsModule,
    RepModule,
    McpModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: UserThrottlerGuard,
    },
  ],
})
export class AppModule {}
