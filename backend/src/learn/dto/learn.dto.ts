import {
  IsOptional,
  IsString,
  IsNumber,
  IsBoolean,
  IsArray,
  IsIn,
  IsInt,
  Min,
  Max,
  IsObject,
  MaxLength,
} from 'class-validator';
import { LearningTrack } from '@prisma/client';

export class CategoryBodyDto {
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  @IsIn([
    'en',
    'ar',
    'ar-eg',
    'ar-sa',
    'ar-lb',
    'ar-sy',
    'ar-iq',
    'ar-ma',
    'ar-dz',
    'ar-tn',
    'ar-jo',
    'ar-ae',
    'ar-kw',
    'ar-sd',
    'es',
    'fr',
    'hi',
    'de',
    'pt',
    'zh',
    'ja',
    'ko',
    'tr',
  ])
  language?: string;

  @IsOptional()
  @IsString()
  dialect?: string;
}

export class SubmitAssessmentMCQDto {
  @IsString()
  setId: string;

  @IsString()
  category: string;

  @IsOptional()
  @IsString()
  dialect?: string;

  @IsObject()
  answers: Record<string, string>;
}

export class UpdatePathDto {
  @IsString()
  category: string;

  @IsArray()
  @IsString({ each: true })
  topicOrder: string[];
}

export class StartTopicBodyDto {
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  @IsIn([
    'en',
    'ar',
    'ar-eg',
    'ar-sa',
    'ar-lb',
    'ar-sy',
    'ar-iq',
    'ar-ma',
    'ar-dz',
    'ar-tn',
    'ar-jo',
    'ar-ae',
    'ar-kw',
    'ar-sd',
    'es',
    'fr',
    'hi',
    'de',
    'pt',
    'zh',
    'ja',
    'ko',
    'tr',
  ])
  language?: string;

  @IsOptional()
  @IsBoolean()
  forceNew?: boolean;

  @IsOptional()
  @IsString()
  @IsIn(['learn', 'challenge', 'expert'])
  difficultyTier?: string;

  @IsOptional()
  @IsBoolean()
  isDeepDive?: boolean;

  @IsOptional()
  @IsString()
  @IsIn(['adventure', 'calm'])
  presentationMode?: 'adventure' | 'calm';

  /**
   * Set when the start request originates from a career/learning path. A path is
   * its own ordered curriculum with its own progression, so its topics bypass
   * the per-category skill-assessment/level gate — provided the topic really
   * belongs to a path the user can access (validated server-side).
   */
  @IsOptional()
  @IsString()
  pathId?: string;
}

export class CompleteTopicBodyDto {
  @IsOptional()
  @IsNumber()
  xpEarned?: number;

  @IsOptional()
  @IsString()
  category?: string;
}

export class SetPresentationModeDto {
  @IsString()
  @IsIn(['adventure', 'calm'])
  mode: 'adventure' | 'calm';
}

export class ExerciseResultDto {
  @IsString()
  sessionId: string;

  @IsBoolean()
  correct: boolean;

  @IsNumber()
  xp: number;
}

export class CompleteDeepDiveDto {
  @IsOptional()
  @IsNumber()
  xpEarned?: number;

  @IsOptional()
  @IsString()
  category?: string;
}

export class SearchTopicsDto {
  @IsString()
  @MaxLength(500)
  query: string;

  @IsString()
  @IsOptional()
  category?: string;
}

export class SearchGlobalTopicsDto {
  @IsString()
  @MaxLength(500)
  query: string;
}

export class GenerateTopicDto {
  @IsString()
  @MaxLength(2000)
  topicRequest: string;

  @IsString()
  @IsOptional()
  category?: string;
}

export class PrewarmCacheDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2000)
  maxCombos?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  languages?: string[];

  @IsOptional()
  @IsArray()
  @IsIn(['adventure', 'calm'], { each: true })
  presentationModes?: ('adventure' | 'calm')[];
}

export class SubmitLearnFeedbackDto {
  @IsString()
  category: string;

  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  message?: string;

  @IsString()
  @IsIn(['topic_completion', 'certificate', 'streak_milestone'])
  trigger: string;

  @IsOptional()
  @IsObject()
  context?: Record<string, any>;
}

// ─── Daily micro-lesson DTOs ──────────────────────────────────────────

export class DailyLessonQueryDto {
  // Defaults to the user's primaryTrack server-side when omitted.
  @IsOptional()
  @IsString()
  @IsIn(Object.values(LearningTrack))
  track?: LearningTrack;

  // Region tag allowed (e.g. "ar-eg"); the service clamps to a base language.
  @IsOptional()
  @IsString()
  language?: string;
}

export class DailyAudioQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(Object.values(LearningTrack))
  track?: LearningTrack;

  // `lang` (not `language`) to mirror RepAudioQueryDto — the mobile TTS client
  // appends `?lang=` to a bare audio path.
  @IsOptional()
  @IsString()
  lang?: string;

  @IsOptional()
  @IsString()
  @IsIn(['male', 'female'])
  gender?: 'male' | 'female';
}

export class SubmitDailyLessonDto {
  @IsString()
  @IsIn(Object.values(LearningTrack))
  track: LearningTrack;

  @IsString()
  topicSlug: string;

  // Pins grading to the exact lesson/version/language the learner read.
  @IsOptional()
  @IsString()
  lessonId?: string;

  // Record<questionId, optionIndex>. Range-checked in the service.
  @IsObject()
  answers: Record<string, number>;
}

// ─── Topic-browse lesson DTOs (Learn tab: any topic's lesson, off the daily
// dose track). topicSlug travels in the path, not the body/query. ────────────

export class TopicLessonQueryDto {
  // Region tag allowed (e.g. "ar-eg"); the service clamps to a base language.
  @IsOptional()
  @IsString()
  language?: string;
}

export class SubmitTopicLessonDto {
  // Pins grading to the exact lesson/version/language the learner read.
  @IsOptional()
  @IsString()
  lessonId?: string;

  // Record<questionId, optionIndex>. Range-checked in the service.
  @IsObject()
  answers: Record<string, number>;
}
