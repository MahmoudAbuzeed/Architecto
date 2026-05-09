import { Type } from 'class-transformer';
import {
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { LsMetaBaseDto } from './base.dto';

export class OrderCreatedAttributesDto {
  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  user_email?: string;
}

export class OrderCreatedDataDto {
  @IsString()
  id!: string;

  @IsObject()
  @ValidateNested()
  @Type(() => OrderCreatedAttributesDto)
  attributes!: OrderCreatedAttributesDto;
}

export class OrderCreatedMetaDto extends LsMetaBaseDto {
  @IsIn(['order_created'])
  declare event_name: 'order_created';
}

export class OrderCreatedWebhookDto {
  @IsObject()
  @ValidateNested()
  @Type(() => OrderCreatedMetaDto)
  meta!: OrderCreatedMetaDto;

  @IsObject()
  @ValidateNested()
  @Type(() => OrderCreatedDataDto)
  data!: OrderCreatedDataDto;
}
