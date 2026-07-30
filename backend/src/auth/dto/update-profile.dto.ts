import {
  IsOptional,
  IsString,
  IsIn,
  MaxLength,
  IsArray,
} from 'class-validator';
import { LearningTrack } from '@prisma/client';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2048) // S3 / CloudFront URL
  avatarUrl?: string | null;

  @IsOptional()
  @IsIn(['male', 'female'])
  gender?: string;

  // Arabic TTS voice style. null clears the preference back to "auto" (backend
  // smart default). @IsOptional skips validation for null/undefined.
  @IsOptional()
  @IsIn(['dialect', 'multilingual'])
  arabicVoiceStyle?: 'dialect' | 'multilingual' | null;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(LearningTrack))
  primaryTrack?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsIn(Object.values(LearningTrack), { each: true })
  additionalTracks?: string[];
}
