import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { REP_LANGUAGES } from '../rep.config';

export class SubmitAnswerDto {
  @IsString()
  @MinLength(1)
  @MaxLength(8000)
  transcript: string;

  @IsString()
  @IsIn(['voice', 'typed'])
  inputMode: 'voice' | 'typed';

  @IsOptional()
  @IsString()
  @IsIn([...REP_LANGUAGES])
  language?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3600)
  durationSeconds?: number;
}

export class SubmitFollowUpDto {
  @IsString()
  @MinLength(1)
  @MaxLength(8000)
  transcript: string;

  @IsString()
  @IsIn(['voice', 'typed'])
  inputMode: 'voice' | 'typed';
}

export class DrillsQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(['all', 'engineering', 'management', 'product'])
  group?: 'all' | 'engineering' | 'management' | 'product';

  @IsOptional()
  @IsString()
  @IsIn(['easy', 'medium', 'hard'])
  difficulty?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class RepAudioQueryDto {
  @IsOptional()
  @IsString()
  @IsIn([...REP_LANGUAGES])
  lang?: string;

  @IsOptional()
  @IsString()
  @IsIn(['male', 'female'])
  gender?: 'male' | 'female';
}
