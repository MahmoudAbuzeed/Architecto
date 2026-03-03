import { IsOptional, IsString, IsNumber, IsBoolean, IsArray } from 'class-validator';

export class CategoryBodyDto {
  @IsOptional()
  @IsString()
  category?: string;
}

export class CompleteAssessmentDto {
  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsOptional()
  @IsString()
  level?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  strengths?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  weaknesses?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  recommendedTopics?: string[];

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  category?: string;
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
}

export class CompleteTopicBodyDto {
  @IsOptional()
  @IsNumber()
  xpEarned?: number;

  @IsOptional()
  @IsString()
  category?: string;
}

export class ExerciseResultDto {
  @IsString()
  sessionId: string;

  @IsBoolean()
  correct: boolean;

  @IsNumber()
  xp: number;
}

export class SearchTopicsDto {
  @IsString()
  query: string;
}

export class GenerateTopicDto {
  @IsString()
  topicRequest: string;
}
