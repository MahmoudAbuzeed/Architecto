import { IsString, IsOptional, IsArray } from 'class-validator';

export class SendMessageDto {
  /** Optional for Learn/Interview (backend injects "Begin"); required and non-empty for Design/Analyze */
  @IsOptional()
  @IsString()
  content?: string;

  /** Base64-encoded PNG of the whiteboard (interview mode only) */
  @IsString()
  @IsOptional()
  whiteboardImage?: string;

  /** URLs of uploaded attachments to include with this message */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachmentUrls?: string[];
}
