import { Module } from '@nestjs/common';
import { LearnService } from './learn.service';
import { LearnController } from './learn.controller';
import { LearnGamificationService } from './learn-gamification.service';
import { LearnGamificationController } from './learn-gamification.controller';
import { LearnCacheService } from './learn-cache.service';
import { LearnCertificateService } from './learn-certificate.service';
import { LearnContentSeedService } from './learn-content-seed.service';
import { AssessmentService } from './assessment.service';
import { CreditsModule } from '../credits/credits.module';
import { AiModule } from '../ai/ai.module';
import { SubscriptionModule } from '../subscription/subscription.module';
import { MailModule } from '../mail/mail.module';
import { LearnScheduleModule } from '../learn-schedule/learn-schedule.module';

@Module({
  imports: [
    CreditsModule,
    AiModule,
    SubscriptionModule,
    MailModule,
    LearnScheduleModule,
  ],
  controllers: [LearnController, LearnGamificationController],
  providers: [
    LearnService,
    LearnGamificationService,
    LearnCacheService,
    LearnCertificateService,
    LearnContentSeedService,
    AssessmentService,
  ],
  exports: [
    LearnService,
    LearnGamificationService,
    LearnCacheService,
    LearnCertificateService,
    AssessmentService,
  ],
})
export class LearnModule {}
