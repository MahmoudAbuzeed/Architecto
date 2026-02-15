import { Module } from '@nestjs/common';
import { AnalyzeService } from './analyze.service';
import { AnalyzeController } from './analyze.controller';
import { AiModule } from '../ai/ai.module';
import { CreditsModule } from '../credits/credits.module';
import { IntelligenceModule } from '../intelligence/intelligence.module';

@Module({
  imports: [AiModule, CreditsModule, IntelligenceModule],
  controllers: [AnalyzeController],
  providers: [AnalyzeService],
  exports: [AnalyzeService],
})
export class AnalyzeModule {}
