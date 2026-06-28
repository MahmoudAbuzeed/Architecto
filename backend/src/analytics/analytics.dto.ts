import { IsIn, IsObject, IsOptional } from 'class-validator';
import { CLIENT_EMITTABLE_EVENTS } from './conversion-events';
import type { ConversionEventType } from './conversion-events';

export class TrackEventDto {
  /** Only client-emittable funnel steps are accepted (see conversion-events.ts). */
  @IsIn(CLIENT_EMITTABLE_EVENTS)
  type: ConversionEventType;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
