import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import { ScoreController } from './score.controller';
import { ScoreService } from './score.service';

@Module({
  imports: [AiModule],
  controllers: [ScoreController],
  providers: [ScoreService],
})
export class ScoreModule {}
