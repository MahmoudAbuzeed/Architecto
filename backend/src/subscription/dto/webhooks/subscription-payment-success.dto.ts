import { Type } from 'class-transformer';
import {
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { LsMetaBaseDto } from './base.dto';

export class SubscriptionPaymentSuccessAttributesDto {
  @IsOptional()
  @IsString()
  subscription_id?: string | number;
}

export class SubscriptionPaymentSuccessDataDto {
  @IsString()
  id!: string;

  @IsObject()
  @ValidateNested()
  @Type(() => SubscriptionPaymentSuccessAttributesDto)
  attributes!: SubscriptionPaymentSuccessAttributesDto;
}

export class SubscriptionPaymentSuccessMetaDto extends LsMetaBaseDto {
  @IsIn(['subscription_payment_success'])
  declare event_name: 'subscription_payment_success';
}

export class SubscriptionPaymentSuccessWebhookDto {
  @IsObject()
  @ValidateNested()
  @Type(() => SubscriptionPaymentSuccessMetaDto)
  meta!: SubscriptionPaymentSuccessMetaDto;

  @IsObject()
  @ValidateNested()
  @Type(() => SubscriptionPaymentSuccessDataDto)
  data!: SubscriptionPaymentSuccessDataDto;
}
