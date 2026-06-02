import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { CompanyPrepService } from './company-prep.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { FeatureFlagGuard } from '../common/guards/feature-flag.guard';
import { RequireFeature } from '../common/decorators/require-feature.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreateCompanyPrepDto } from './dto/create-company-prep.dto';

@Controller('company-prep')
@UseGuards(JwtAuthGuard, FeatureFlagGuard)
@RequireFeature('company_prep')
export class CompanyPrepController {
  constructor(private companyPrepService: CompanyPrepService) {}

  @Post()
  create(@CurrentUser('id') userId: string, @Body() dto: CreateCompanyPrepDto) {
    return this.companyPrepService.create(userId, dto);
  }

  @Get()
  list(@CurrentUser('id') userId: string) {
    return this.companyPrepService.list(userId);
  }

  @Get(':id')
  get(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.companyPrepService.get(id, userId);
  }

  @Post(':id/generate')
  generatePlan(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.companyPrepService.generatePlan(id, userId);
  }

  @Delete(':id')
  archive(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.companyPrepService.archive(id, userId);
  }
}
