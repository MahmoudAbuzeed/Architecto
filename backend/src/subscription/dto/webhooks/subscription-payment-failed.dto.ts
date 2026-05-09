import { Type } from 'class-transformer';
import {
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { LsMetaBaseDto } from './base.dto';

export class SubscriptionPaymentFailedAttributesDto {
  @IsOptional()
  @IsString()
  subscription_id?: string | number;
}

export class SubscriptionPaymentFailedDataDto {
  @IsString()
  id!: string;

  @IsObject()
  @ValidateNested()
  @Type(() => SubscriptionPaymentFailedAttributesDto)
  attributes!: SubscriptionPaymentFailedAttributesDto;
}

export class SubscriptionPaymentFailedMetaDto extends LsMetaBaseDto {
  @IsIn(['subscription_payment_failed'])
  declare event_name: 'subscription_payment_failed';
}

export class SubscriptionPaymentFailedWebhookDto {
  @IsObject()
  @ValidateNested()
  @Type(() => SubscriptionPaymentFailedMetaDto)
  meta!: SubscriptionPaymentFailedMetaDto;

  @IsObject()
  @ValidateNested()
  @Type(() => SubscriptionPaymentFailedDataDto)
  data!: SubscriptionPaymentFailedDataDto;
}
