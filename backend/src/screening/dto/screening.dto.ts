import {
  IsString,
  IsOptional,
  IsIn,
  MinLength,
  MaxLength,
  IsNotEmpty,
  IsEmail,
  IsNumber,
  IsBoolean,
  IsArray,
  IsDateString,
  IsInt,
  Min,
  ValidateNested,
  ValidateIf,
  ArrayMaxSize,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBlueprintDto {
  @IsString()
  @MinLength(2)
  title: string;

  @IsIn([
    'FINTECH',
    'PROPTECH',
    'ECOMMERCE',
    'HEALTHCARE',
    'SAAS',
    'LOGISTICS',
    'EDTECH',
    'MEDIA',
    'GAMING',
    'SOCIAL',
    'MARKETPLACE',
    'OTHER',
  ])
  industry: string;

  @IsString()
  @MinLength(2)
  role: string;

  @IsString()
  @IsIn(['junior', 'mid', 'senior', 'staff', 'lead'])
  level: string;

  // Spoken/natural language for the interview (app code, e.g. 'en', 'ar-eg').
  // Loosely validated: unknown codes degrade to English via buildLanguageInstruction
  // / toSpeechLocale rather than erroring. The recruiter UI offers a fixed list.
  @IsOptional()
  @IsString()
  @MaxLength(10)
  language?: string;

  @IsOptional()
  @IsIn(['QUIZ', 'CHAT', 'QUIZ_THEN_CHAT'])
  screeningMode?: string;

  @IsOptional()
  @IsString()
  trackId?: string;

  @IsOptional()
  @IsString()
  trackKey?: string;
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

export class UpdateCandidateStatusDto {
  @IsIn([
    'PENDING',
    'CV_SCREENING',
    'CV_REJECTED',
    'INVITED',
    'IN_PROGRESS',
    'QUIZ_COMPLETED',
    'CHAT_IN_PROGRESS',
    'COMPLETED',
    'SCORED',
    'PASSED',
    'REJECTED',
    'HUMAN_REVIEW',
    'REVIEWED',
    'HIRED',
  ])
  status: string;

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
  @IsString()
  experienceRange?: string;

  @IsOptional()
  @IsString()
  educationPreference?: string;

  @IsOptional()
  @IsString()
  workStyle?: string;
}

// ─── Track Standards ─────────────────────────────────────────────

export class CreateTrackDto {
  @IsString()
  @MinLength(1)
  key: string;

  @IsString()
  @MinLength(1)
  label: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mustHaveSkills?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  niceToHaveSkills?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  techStack?: string[];
}

export class UpdateTrackDto {
  @IsOptional()
  @IsString()
  label?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mustHaveSkills?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  niceToHaveSkills?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  techStack?: string[];
}

export class GenerateTrackStandardsDto {
  @IsString()
  trackKey: string;

  @IsString()
  trackLabel: string;

  @IsOptional()
  @IsString()
  trackDescription?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  primaryTech?: string[];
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

  @IsOptional()
  @ValidateIf((o: BatchCandidateEntryDto) => !!o.candidateEmail)
  @IsEmail()
  candidateEmail?: string;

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

  @IsIn([
    'QUIZ',
    'CHAT',
    'CODING',
    'REFACTORING',
    'SYSTEM_DESIGN',
    'DOCUMENT_REVIEW',
    'CUSTOM',
  ])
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

  @IsOptional()
  @IsIn(['EASY', 'MEDIUM', 'HARD'])
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
}

export class UpdateBlueprintStepDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsIn([
    'QUIZ',
    'CHAT',
    'CODING',
    'REFACTORING',
    'SYSTEM_DESIGN',
    'DOCUMENT_REVIEW',
    'CUSTOM',
  ])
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

  @IsOptional()
  @IsIn(['EASY', 'MEDIUM', 'HARD'])
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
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

export class AiEditStepDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  instruction: string;
}

export class WizardMessageDto {
  @IsIn(['user', 'assistant'])
  role: 'user' | 'assistant';

  @IsString()
  @MaxLength(4096)
  content: string;
}

// ─── Generic AI Wizard (any free-text surface) ───────────────────────

const WIZARD_TARGET_TYPES = [
  'STEP_QUIZ',
  'STEP_CODING',
  'STEP_CHAT',
  'STEP_SYSTEM_DESIGN',
  'STEP_DOCUMENT_REVIEW',
  'STEP_REFACTORING',
  'STEP_CUSTOM',
  'STEP_COMPANY_REQUIREMENTS',
  'BLUEPRINT_JOB_DESCRIPTION',
  'BLUEPRINT_NAME_TAGLINE',
  'STANDARDS_CULTURE_VALUES',
  'TRACK_DESCRIPTION',
  'TRACK_MUST_HAVE_SKILLS',
  'TRACK_NICE_TO_HAVE_SKILLS',
  'TRACK_TECH_STACK',
] as const;

export class GenericWizardChatDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => WizardMessageDto)
  messages: WizardMessageDto[];

  /**
   * The user's current draft of the value being edited. Required so the AI
   * sees in-progress edits, not the DB row. Shape varies per target.
   */
  @IsOptional()
  currentValue?: unknown;
}

export class WizardTargetParamDto {
  @IsIn(WIZARD_TARGET_TYPES as unknown as string[])
  targetType: string;
}
