import { IsString, IsOptional, IsArray, MaxLength } from 'class-validator';

// Cap inbound free text before it reaches the model. 20k chars (~5k tokens) is
// generous for a design prompt while blocking multi-MB dumps that would balloon
// a single call's token cost.
export const MAX_MESSAGE_CONTENT_LENGTH = 20_000;
// Base64 ceiling for the whiteboard PNG (~6MB raw image).
export const MAX_WHITEBOARD_IMAGE_LENGTH = 8_000_000;

export class SendMessageDto {
  /** Optional for Learn/Interview (backend injects "Begin"); required and non-empty for Design/Analyze */
  @IsOptional()
  @IsString()
  @MaxLength(MAX_MESSAGE_CONTENT_LENGTH)
  content?: string;

  /** Base64-encoded PNG of the whiteboard (interview mode only) */
  @IsString()
  @IsOptional()
  @MaxLength(MAX_WHITEBOARD_IMAGE_LENGTH)
  whiteboardImage?: string;

  /** URLs of uploaded attachments to include with this message */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachmentUrls?: string[];
}
