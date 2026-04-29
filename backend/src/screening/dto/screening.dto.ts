import { IsString, IsOptional, IsIn, MinLength, IsEmail, IsNumber, IsBoolean, IsArray, IsDateString, IsInt, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBlueprintDto {
  @IsString()
  @MinLength(2)
  title: string;

  @IsIn([
    'FINTECH', 'PROPTECH', 'ECOMMERCE', 'HEALTHCARE', 'SAAS',
    'LOGISTICS', 'EDTECH', 'MEDIA', 'GAMING', 'SOCIAL', 'MARKETPLACE', 'OTHER',
  ])
  industry: string;

  @IsString()
  @MinLength(2)
  role: string;

  @IsString()
  @IsIn(['junior', 'mid', 'senior', 'staff', 'lead'])
  level: string;

  @IsOptional()
  @IsIn(['QUIZ', 'CHAT', 'QUIZ_THEN_CHAT'])
  screeningMode?: string;
}

export class AddCandidateDto {
  @IsString()
  @MinLength(2)
  candidateName: string;

  @IsEmail()
  candidateEmail: string;

  @IsString()
  blueprintId: string;

  @IsString()
  cvUrl: string;
}

export class UpdatePipelineConfigDto {
  @IsOptional()
  @IsNumber()
  cvScoreThreshold?: number;

  @IsOptional()
  @IsNumber()
  quizScoreThreshold?: number;

  @IsOptional()
  @IsNumber()
  interviewScoreThreshold?: number;

  @IsOptional()
  @IsBoolean()
  autoInvite?: boolean;

  @IsOptional()
  @IsBoolean()
  autoScore?: boolean;

  @IsOptional()
  @IsBoolean()
  autoRejectBelowCv?: boolean;

  @IsOptional()
  @IsBoolean()
  autoRejectBelowQuiz?: boolean;

  @IsOptional()
  @IsBoolean()
  autoRejectBelowInterview?: boolean;

  @IsOptional()
  @IsBoolean()
  autoNotifyOnPass?: boolean;

  @IsOptional()
  @IsBoolean()
  reminderEnabled?: boolean;
}

export class ManualActionDto {
  @IsOptional()
  @IsString()
  notes?: string;
}

export class ManualEmailDto {
  @IsOptional()
  @IsString()
  customMessage?: string;
}

export class UpdateCompanyStandardsDto {
  @IsOptional()
  @IsString()
  companyName?: string;

  @IsOptional()
  @IsString()
  companyDescription?: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  cultureValues?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  techStack?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mustHaveSkills?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  niceToHaveSkills?: string[];

  @IsOptional()
  @IsString()
  experienceRange?: string;

  @IsOptional()
  @IsString()
  educationPreference?: string;

  @IsOptional()
  @IsString()
  workStyle?: string;
}

export class GenerateStandardsDto {
  @IsString()
  companyName: string;

  @IsString()
  industry: string;

  @IsOptional()
  @IsString()
  companySize?: string;

  @IsOptional()
  @IsString()
  companyDescription?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keyValues?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  primaryTech?: string[];
}

export class CreateBatchDto {
  @IsString()
  @MinLength(2)
  title: string;

  @IsString()
  blueprintId: string;

  @IsOptional()
  @IsDateString()
  deadline?: string;
}

class BatchCandidateEntryDto {
  @IsString()
  @MinLength(2)
  candidateName: string;

  @IsEmail()
  candidateEmail: string;

  @IsString()
  cvUrl: string;
}

export class AddBatchCandidatesDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BatchCandidateEntryDto)
  candidates: BatchCandidateEntryDto[];
}

// ─── Blueprint Steps ─────────────────────────────────────────────────

export class CreateBlueprintStepDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsIn(['QUIZ', 'CHAT', 'CODING', 'DOCUMENT_REVIEW', 'CUSTOM'])
  type: string;

  @IsInt()
  @Min(0)
  order: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  durationMinutes?: number;

  @IsOptional()
  @IsString()
  companyRequirements?: string;
}

export class UpdateBlueprintStepDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsIn(['QUIZ', 'CHAT', 'CODING', 'DOCUMENT_REVIEW', 'CUSTOM'])
  type?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  durationMinutes?: number;

  @IsOptional()
  @IsString()
  companyRequirements?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class ReorderStepsDto {
  @IsArray()
  @IsString({ each: true })
  orderedIds: string[];
}

export class UpdateJobDescriptionDto {
  @IsOptional()
  @IsString()
  jobDescription?: string | null;
}

export class UpdateStepContentDto {
  @IsOptional()
  generatedContent?: unknown;

  @IsOptional()
  @IsString()
  aiRefinedRequirements?: string;

  @IsOptional()
  aiAppendedContent?: unknown;
}
