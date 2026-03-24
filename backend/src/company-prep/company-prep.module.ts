import { Module } from '@nestjs/common';
import { CompanyPrepController } from './company-prep.controller';
import { CompanyPrepService } from './company-prep.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [PrismaModule, AiModule],
  controllers: [CompanyPrepController],
  providers: [CompanyPrepService],
})
export class CompanyPrepModule {}
