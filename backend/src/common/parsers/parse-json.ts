/* eslint-disable @typescript-eslint/no-unsafe-return -- zod's ZodTypeAny output flows as `any`; the runtime safeParse guarantees the shape, the static cast is informational. */
import { Logger } from '@nestjs/common';
import type { z } from 'zod';

const log = new Logger('parseJson');

/**
 * Narrow a Prisma `Json` column to a typed shape.
 *
 * Prisma types JSON fields as `Prisma.JsonValue` (effectively `any`),
 * which makes every property access unsafe and downstream code defensive.
 * This helper runs the value through a zod schema — on success the caller
 * gets a fully-typed object, on failure it gets back a configurable fallback
 * (instead of throwing into a request handler).
 *
 * Use `parseJsonOrThrow` when the value is required to be well-formed for
 * the operation to make sense (e.g. webhook payloads). Use this loose
 * variant when older DB rows might predate the current schema and you'd
 * rather degrade gracefully than 500.
 */
export function parseJson<T extends z.ZodTypeAny>(
  schema: T,
  raw: unknown,
  context: string,
  fallback: z.infer<T>,
): z.infer<T> {
  if (raw === null || raw === undefined) return fallback;
  const result = schema.safeParse(raw);
  if (result.success) return result.data as z.infer<T>;
  log.warn(
    `[${context}] JSON shape did not match schema, using fallback: ${result.error.message.slice(0, 200)}`,
  );
  return fallback;
}

/**
 * Strict variant — throws if the JSON shape is invalid.
 * Use for inbound payloads (webhooks, API requests) where bad shape
 * should reject the request, not silently fall through.
 */
export function parseJsonOrThrow<T extends z.ZodTypeAny>(
  schema: T,
  raw: unknown,
  context: string,
): z.infer<T> {
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw new Error(
      `[${context}] JSON shape invalid: ${result.error.message.slice(0, 200)}`,
    );
  }
  return result.data as z.infer<T>;
}
