import { IsString, IsOptional, IsIn, MinLength, IsEmail, IsNumber, IsBoolean, IsArray, IsDateString } from 'class-validator';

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

  @IsOptional()
  @IsString()
  cvUrl?: string;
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
  autoRejectBelowInterview?: boolean;

  @IsOptional()
  @IsBoolean()
  reminderEnabled?: boolean;
}

export class ManualActionDto {
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateCompanyStandardsDto {
  @IsOptional()
  @IsString()
  companyName?: string;

  @IsOptional()
  @IsString()
  companyDescription?: string;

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

export class AddBatchCandidatesDto {
  @IsArray()
  candidates: Array<{
    candidateName: string;
    candidateEmail: string;
    cvUrl?: string;
  }>;
}
