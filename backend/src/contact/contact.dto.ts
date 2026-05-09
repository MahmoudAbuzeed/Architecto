import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateContactInquiryDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  name: string;

  @IsEmail()
  @MaxLength(200)
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  company?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  teamSize?: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(2000)
  message: string;
}

export class CreateFeedbackDto {
  @IsNotEmpty()
  @IsString()
  @IsIn(['feature_request', 'bug_report', 'feedback', 'other'])
  type: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(2000)
  message: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  page?: string;
}
