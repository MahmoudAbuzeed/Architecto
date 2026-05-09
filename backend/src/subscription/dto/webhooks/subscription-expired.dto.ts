import { Type } from 'class-transformer';
import { IsIn, IsObject, IsString, ValidateNested } from 'class-validator';
import { LsMetaBaseDto } from './base.dto';

export class SubscriptionExpiredDataDto {
  @IsString()
  id!: string;
}

export class SubscriptionExpiredMetaDto extends LsMetaBaseDto {
  @IsIn(['subscription_expired'])
  declare event_name: 'subscription_expired';
}

export class SubscriptionExpiredWebhookDto {
  @IsObject()
  @ValidateNested()
  @Type(() => SubscriptionExpiredMetaDto)
  meta!: SubscriptionExpiredMetaDto;

  @IsObject()
  @ValidateNested()
  @Type(() => SubscriptionExpiredDataDto)
  data!: SubscriptionExpiredDataDto;
}
