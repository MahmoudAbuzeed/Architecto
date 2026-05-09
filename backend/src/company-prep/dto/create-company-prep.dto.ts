import { IsString, IsOptional, IsIn, MinLength } from 'class-validator';

export class CreateCompanyPrepDto {
  @IsString()
  @MinLength(2)
  companyName: string;

  @IsOptional()
  @IsString()
  companyUrl?: string;

  @IsOptional()
  @IsString()
  jobDescription?: string;

  @IsOptional()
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
  industry?: string;
}
