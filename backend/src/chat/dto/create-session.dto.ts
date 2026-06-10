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

  // Provenance for the Learn → Design bridge: records which learn topic /
  // challenge difficulty seeded this design session.
  @IsOptional()
  @IsString()
  topicSlug?: string;

  @IsOptional()
  @IsString()
  @IsIn(['learn', 'challenge', 'expert'])
  difficultyTier?: 'learn' | 'challenge' | 'expert';

  @IsOptional()
  @IsString()
  @IsIn([
    'en',
    'ar',
    'ar-eg',
    'ar-sa',
    'ar-lb',
    'ar-sy',
    'ar-iq',
    'ar-ma',
    'ar-dz',
    'ar-tn',
    'ar-jo',
    'ar-ae',
    'ar-kw',
    'ar-sd',
    'es',
    'fr',
    'hi',
    'de',
    'pt',
    'zh',
    'ja',
    'ko',
    'tr',
  ])
  language?: string;
}
