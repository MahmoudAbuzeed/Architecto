import { Type } from 'class-transformer';
import {
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

/**
 * Field shape for `meta.custom_data` — what we sent at checkout time and
 * what comes back attached to the webhook event. All values arrive as
 * strings even if they were booleans at the source, because LemonSqueezy
 * stringifies all custom data.
 */
export class LsCustomDataDto {
  @IsString()
  user_id!: string;

  @IsOptional()
  @IsString()
  plan_slug?: string;

  @IsOptional()
  @IsIn(['monthly', 'annual'])
  billing?: 'monthly' | 'annual';

  @IsOptional()
  @IsString()
  is_top_up?: string;

  @IsOptional()
  @IsString()
  top_up_slug?: string;
}

/**
 * Base for the `meta` envelope present on every LemonSqueezy webhook.
 * Subclasses narrow `event_name` via @IsIn for a single discriminator value.
 */
export class LsMetaBaseDto {
  @IsString()
  event_name!: string;

  @IsObject()
  @ValidateNested()
  @Type(() => LsCustomDataDto)
  custom_data!: LsCustomDataDto;
}
