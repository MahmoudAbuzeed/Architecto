import { Module } from '@nestjs/common';
import { AnalyzeService } from './analyze.service';
import { AnalyzeController } from './analyze.controller';
import { AiModule } from '../ai/ai.module';
import { CreditsModule } from '../credits/credits.module';
import { SubscriptionModule } from '../subscription/subscription.module';
import { IntelligenceModule } from '../intelligence/intelligence.module';
import { RepositoryModule } from '../repository/repository.module';

@Module({
  imports: [AiModule, CreditsModule, SubscriptionModule, IntelligenceModule, RepositoryModule],
  controllers: [AnalyzeController],
  providers: [AnalyzeService],
  exports: [AnalyzeService],
})
export class AnalyzeModule {}
