import {
  IsBoolean,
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
import { LearnCategory, LearningTrack } from '@prisma/client';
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

  // Opt-in probing session: a weak answer opens 1-3 targeted probes instead
  // of finishing immediately. Omitted/false = legacy single-shot behavior.
  @IsOptional()
  @IsBoolean()
  probing?: boolean;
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

export class SubmitProbeDto {
  @IsString()
  @MinLength(1)
  @MaxLength(8000)
  transcript: string;

  @IsString()
  @IsIn(['voice', 'typed'])
  inputMode: 'voice' | 'typed';

  // Accepted for parity with SubmitAnswerDto (mobile always sends it);
  // grading uses the language stored on the attempt, not this field.
  @IsOptional()
  @IsString()
  @IsIn([...REP_LANGUAGES])
  language?: string;
}

export class DrillsQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(['all', 'engineering', 'management', 'product'])
  group?: 'all' | 'engineering' | 'management' | 'product';

  // Finer-grained than group: filters win by specificity —
  // category > track > group.
  @IsOptional()
  @IsString()
  @IsIn(Object.values(LearnCategory))
  category?: LearnCategory;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(LearningTrack))
  track?: LearningTrack;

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

export class TrackParamDto {
  @IsString()
  @IsIn(Object.values(LearningTrack))
  track: LearningTrack;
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
