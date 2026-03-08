import { IsString, IsUrl, IsArray, ArrayNotEmpty } from 'class-validator';

export class CreateWebhookDto {
  @IsString()
  @IsUrl()
  url: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  events: string[];
}
