import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { CodeExecutionService } from './code-execution.service';
import { CodeExecutionController } from './code-execution.controller';

@Module({
  imports: [PrismaModule],
  controllers: [CodeExecutionController],
  providers: [CodeExecutionService],
  exports: [CodeExecutionService],
})
export class CodeExecutionModule {}
