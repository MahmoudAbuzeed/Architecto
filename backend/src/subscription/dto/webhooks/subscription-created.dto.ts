import { Type } from 'class-transformer';
import {
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { LsMetaBaseDto } from './base.dto';

export class SubscriptionCreatedAttributesDto {
  @IsString()
  status!: string;

  @IsOptional()
  @IsString()
  customer_id?: string | number;

  @IsOptional()
  @IsString()
  order_id?: string | number;

  @IsOptional()
  @IsString()
  variant_id?: string | number;

  @IsOptional()
  @IsString()
  user_email?: string;

  @IsOptional()
  @IsString()
  renews_at?: string | null;
}

export class SubscriptionCreatedDataDto {
  @IsString()
  id!: string;

  @IsObject()
  @ValidateNested()
  @Type(() => SubscriptionCreatedAttributesDto)
  attributes!: SubscriptionCreatedAttributesDto;
}

export class SubscriptionCreatedMetaDto extends LsMetaBaseDto {
  @IsIn(['subscription_created'])
  declare event_name: 'subscription_created';
}

export class SubscriptionCreatedWebhookDto {
  @IsObject()
  @ValidateNested()
  @Type(() => SubscriptionCreatedMetaDto)
  meta!: SubscriptionCreatedMetaDto;

  @IsObject()
  @ValidateNested()
  @Type(() => SubscriptionCreatedDataDto)
  data!: SubscriptionCreatedDataDto;
}
