import {
  IsString,
  IsOptional,
  IsArray,
  MinLength,
  IsUUID,
} from 'class-validator';

export class PublishDesignDto {
  @IsUUID()
  sessionId: string;

  @IsString()
  @MinLength(1)
  title: string;

  @IsString()
  @MinLength(1)
  description: string;

  @IsString()
  @MinLength(1)
  category: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
