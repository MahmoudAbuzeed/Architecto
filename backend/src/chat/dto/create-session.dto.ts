import { IsString, MinLength, IsOptional, IsIn } from 'class-validator';

export class CreateSessionDto {
  @IsString()
  @MinLength(3)
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  initialMessage?: string;

  @IsOptional()
  @IsString()
  @IsIn(['DESIGN', 'LEARN', 'ANALYZE', 'INTERVIEW'])
  mode?: 'DESIGN' | 'LEARN' | 'ANALYZE' | 'INTERVIEW';
}
