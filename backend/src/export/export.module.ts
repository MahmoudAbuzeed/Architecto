import { Module } from '@nestjs/common';
import { ExportService } from './export.service';
import { ExportController } from './export.controller';
import { AiModule } from '../ai/ai.module';
import { SubscriptionModule } from '../subscription/subscription.module';

@Module({
  imports: [AiModule, SubscriptionModule],
  controllers: [ExportController],
  providers: [ExportService],
})
export class ExportModule {}
