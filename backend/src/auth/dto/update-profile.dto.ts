import { IsOptional, IsString, IsIn, MaxLength } from 'class-validator';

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
}
