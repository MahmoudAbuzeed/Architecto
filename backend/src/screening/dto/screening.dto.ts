import { IsString, IsOptional, IsIn, MinLength, IsEmail } from 'class-validator';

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
