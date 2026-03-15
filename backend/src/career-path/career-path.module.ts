import { Module } from '@nestjs/common';
import { CareerPathService } from './career-path.service';
import { CareerPathController } from './career-path.controller';
import { SubscriptionModule } from '../subscription/subscription.module';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [SubscriptionModule, AiModule],
  controllers: [CareerPathController],
  providers: [CareerPathService],
  exports: [CareerPathService],
})
export class CareerPathModule {}
