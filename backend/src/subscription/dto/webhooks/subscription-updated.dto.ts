import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { LsMetaBaseDto } from './base.dto';

export class SubscriptionUpdatedAttributesDto {
  @IsString()
  status!: string;

  @IsOptional()
  @IsString()
  variant_id?: string | number;

  @IsOptional()
  @IsString()
  renews_at?: string | null;

  @IsOptional()
  @IsString()
  ends_at?: string | null;

  @IsOptional()
  @IsBoolean()
  cancelled?: boolean;
}

export class SubscriptionUpdatedDataDto {
  @IsString()
  id!: string;

  @IsObject()
  @ValidateNested()
  @Type(() => SubscriptionUpdatedAttributesDto)
  attributes!: SubscriptionUpdatedAttributesDto;
}

export class SubscriptionUpdatedMetaDto extends LsMetaBaseDto {
  @IsIn(['subscription_updated'])
  declare event_name: 'subscription_updated';
}

export class SubscriptionUpdatedWebhookDto {
  @IsObject()
  @ValidateNested()
  @Type(() => SubscriptionUpdatedMetaDto)
  meta!: SubscriptionUpdatedMetaDto;

  @IsObject()
  @ValidateNested()
  @Type(() => SubscriptionUpdatedDataDto)
  data!: SubscriptionUpdatedDataDto;
}
