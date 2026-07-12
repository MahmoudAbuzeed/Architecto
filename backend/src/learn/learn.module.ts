import { Module } from '@nestjs/common';
import { LearnService } from './learn.service';
import { LearnController } from './learn.controller';
import { LearnGamificationService } from './learn-gamification.service';
import { LearnGamificationController } from './learn-gamification.controller';
import { LearnCacheService } from './learn-cache.service';
import { LearnCachePrewarmService } from './learn-cache-prewarm.service';
import { LearnCertificateService } from './learn-certificate.service';
import { LearnContentSeedService } from './learn-content-seed.service';
import { LearnMaintenanceCronService } from './learn-maintenance-cron.service';
import { LeagueService } from './league.service';
import { LeagueController } from './league.controller';
import { StudyBuddyService } from './study-buddy.service';
import { StudyBuddyController } from './study-buddy.controller';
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
  controllers: [
    LearnController,
    LearnGamificationController,
    LeagueController,
    StudyBuddyController,
  ],
  providers: [
    LearnService,
    LearnGamificationService,
    LearnCacheService,
    LearnCachePrewarmService,
    LearnCertificateService,
    LearnContentSeedService,
    LearnMaintenanceCronService,
    LeagueService,
    StudyBuddyService,
    AssessmentService,
  ],
  exports: [
    LearnService,
    LearnGamificationService,
    LearnCacheService,
    LearnCertificateService,
    LeagueService,
    StudyBuddyService,
    AssessmentService,
  ],
})
export class LearnModule {}
