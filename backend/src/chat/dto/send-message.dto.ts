import { IsString, MinLength, IsOptional } from 'class-validator';

export class SendMessageDto {
  @IsString()
  @MinLength(1)
  content: string;

  /** Base64-encoded PNG of the whiteboard (interview mode only) */
  @IsString()
  @IsOptional()
  whiteboardImage?: string;
}
