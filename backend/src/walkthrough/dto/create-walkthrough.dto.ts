import { IsString, IsIn, IsOptional, MinLength } from 'class-validator';

const SUPPORTED_WALKTHROUGH_LANGUAGES = [
  'en-US',
  'ar-SA',
  'es-ES',
  'fr-FR',
  'de-DE',
  'pt-BR',
  'ja-JP',
] as const;

export class CreateWalkthroughDto {
  @IsString()
  @MinLength(1)
  topicSlug!: string;

  @IsIn(['learn', 'interview', 'enterprise'])
  audience!: 'learn' | 'interview' | 'enterprise';

  @IsOptional()
  @IsIn(SUPPORTED_WALKTHROUGH_LANGUAGES)
  language?: (typeof SUPPORTED_WALKTHROUGH_LANGUAGES)[number];
}
