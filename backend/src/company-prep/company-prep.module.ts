import { Module } from '@nestjs/common';
import { CompanyPrepController } from './company-prep.controller';
import { CompanyPrepService } from './company-prep.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AiModule } from '../ai/ai.module';
import { CreditsModule } from '../credits/credits.module';

@Module({
  imports: [PrismaModule, AiModule, CreditsModule],
  controllers: [CompanyPrepController],
  providers: [CompanyPrepService],
})
export class CompanyPrepModule {}
