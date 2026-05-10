import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { ClassConstructor, plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { EVENT_DTO_MAP, LsEventName, LsWebhookDto } from '../dto/webhooks';

/**
 * Transforms a raw LemonSqueezy webhook body into a typed, validated DTO.
 *
 * Selection: reads `meta.event_name` from the raw body and looks up the
 * matching DTO class in EVENT_DTO_MAP. Unknown events are rejected with
 * 400 — this is intentional, otherwise typos in event names would silently
 * skip validation and reach the handler as undefined.
 *
 * Validation: runs class-validator with `whitelist: true` (strips unknown
 * properties) but `forbidNonWhitelisted: false` (LS may add new fields
 * over time without breaking the integration).
 */
@Injectable()
export class LsWebhookValidationPipe implements PipeTransform {
  async transform(value: unknown): Promise<LsWebhookDto> {
    if (!value || typeof value !== 'object') {
      throw new BadRequestException('Webhook body must be an object');
    }

    const eventName = (value as { meta?: { event_name?: unknown } })?.meta
      ?.event_name;

    if (typeof eventName !== 'string' || eventName.length === 0) {
      throw new BadRequestException('Missing meta.event_name');
    }

    if (!(eventName in EVENT_DTO_MAP)) {
      throw new BadRequestException(
        `Unsupported LemonSqueezy event: ${eventName}`,
      );
    }

    const Cls = EVENT_DTO_MAP[
      eventName as LsEventName
    ] as ClassConstructor<LsWebhookDto>;
    const dto = plainToInstance(Cls, value as object);

    const errors = await validate(dto, {
      whitelist: true,
      forbidNonWhitelisted: false,
      forbidUnknownValues: true,
    });

    if (errors.length > 0) {
      throw new BadRequestException({
        message: `Invalid LemonSqueezy ${eventName} payload`,
        errors: errors.map((e) => ({
          property: e.property,
          constraints: e.constraints,
        })),
      });
    }

    return dto;
  }
}
