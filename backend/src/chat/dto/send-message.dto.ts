import { IsString, IsOptional, IsIn } from 'class-validator';

export class SendMessageDto {
  /** Optional for Learn/Interview (backend injects "Begin"); required and non-empty for Design/Analyze */
  @IsOptional()
  @IsString()
  content?: string;

  /** Base64-encoded PNG of the whiteboard (interview mode only) */
  @IsString()
  @IsOptional()
  whiteboardImage?: string;

  /** Response language preference */
  @IsOptional()
  @IsString()
  @IsIn(['en', 'ar'])
  language?: 'en' | 'ar';
}
