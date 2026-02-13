import { IsString, MinLength, IsOptional, IsIn } from 'class-validator';

export class CreateSessionDto {
  @IsString()
  @MinLength(3)
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @MinLength(1)
  initialMessage: string;

  @IsOptional()
  @IsString()
  @IsIn(['DESIGN', 'LEARN', 'ANALYZE'])
  mode?: 'DESIGN' | 'LEARN' | 'ANALYZE';
}
