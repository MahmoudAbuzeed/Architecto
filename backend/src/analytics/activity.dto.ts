import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export const ACTIVITY_EVENT_TYPES = [
  'page_view',
  'page_leave',
  'interaction',
] as const;
export type ActivityEventType = (typeof ACTIVITY_EVENT_TYPES)[number];

export class ActivityEventItemDto {
  @IsIn(ACTIVITY_EVENT_TYPES)
  type: ActivityEventType;

  @IsString()
  @MaxLength(512)
  path: string;

  /** Interaction name; nameless 'interaction' items are dropped server-side. */
  @IsOptional()
  @IsString()
  @MaxLength(128)
  name?: string;

  /** Visible-time delta in ms (page_leave only), capped at 6h. */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(21_600_000)
  durationMs?: number;

  @IsOptional()
  @IsString()
  @MaxLength(512)
  referrer?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

export class TrackActivityBatchDto {
  /** Client-generated per-tab session id (crypto.randomUUID shape). */
  @IsString()
  @Matches(/^[A-Za-z0-9-]{8,64}$/)
  sessionId: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ActivityEventItemDto)
  events: ActivityEventItemDto[];
}
