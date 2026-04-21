import {
  IsArray,
  IsDateString,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
  ArrayMaxSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { LearnCategory, LearnScheduleStatus } from '@prisma/client';

export class CreateScheduleDto {
  @IsString()
  topicSlug: string;

  @IsDateString()
  scheduledFor: string; // YYYY-MM-DD

  @IsOptional()
  @IsEnum(LearnCategory)
  category?: LearnCategory;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class UpdateScheduleDto {
  @IsOptional()
  @IsDateString()
  scheduledFor?: string;

  @IsOptional()
  @IsEnum(LearnScheduleStatus)
  status?: LearnScheduleStatus;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class BulkCreateScheduleDto {
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => CreateScheduleDto)
  entries: CreateScheduleDto[];
}

export class ListScheduleQueryDto {
  @IsDateString()
  from: string;

  @IsDateString()
  to: string;
}
