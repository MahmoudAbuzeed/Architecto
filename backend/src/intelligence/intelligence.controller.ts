import {
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { IntelligenceService } from './intelligence.service';

@Controller('intelligence')
@UseGuards(JwtAuthGuard)
export class IntelligenceController {
  constructor(private intelligenceService: IntelligenceService) {}

  /** Get benchmark data for comparison */
  @Get('benchmarks')
  getBenchmarks(@Query('scale') scale?: string) {
    return this.intelligenceService.getBenchmarks(scale);
  }

  /** Get pattern usage stats */
  @Get('patterns')
  getPatternStats() {
    return this.intelligenceService.getPatternStats();
  }

  /** Get recommendations for weak dimensions */
  @Get('recommendations')
  getRecommendations(
    @Query('scale') scale: string,
    @Query('dimensions') dimensions: string,
  ) {
    const dims = dimensions ? dimensions.split(',') : [];
    return this.intelligenceService.getRecommendations(scale || 'medium', dims);
  }

  /** Manually trigger benchmark recalculation (admin) */
  @Post('recalculate')
  recalculateBenchmarks() {
    return this.intelligenceService.recalculateBenchmarks();
  }
}
