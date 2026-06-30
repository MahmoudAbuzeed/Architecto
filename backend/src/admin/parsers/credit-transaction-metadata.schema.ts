import { z } from 'zod';

/**
 * Metadata recorded on every CreditTransaction of type USAGE.
 * Lets the admin AI-cost dashboard attribute spend by model and measure
 * prompt-cache effectiveness (hit-rate + cache-adjusted cost).
 */
export const CreditTransactionMetadataSchema = z.object({
  inputTokens: z.number().optional(),
  outputTokens: z.number().optional(),
  model: z.string().optional(),
  // Feature that produced the call (e.g. 'chat_learn', 'chat_design',
  // 'walkthrough_generate', 'template_generation'). Set via buildUsageMetadata's
  // `extra` at each deduct site; needed for the per-feature cost/cache breakdown.
  feature: z.string().optional(),
  // Anthropic prompt-cache observability (non-cached input is in inputTokens;
  // these are billed separately — reads at ~10% of input price, writes at a
  // small premium). Populated via buildUsageMetadata at the deduct sites.
  cacheCreationInputTokens: z.number().optional(),
  cacheReadInputTokens: z.number().optional(),
});
export type CreditTransactionMetadata = z.infer<
  typeof CreditTransactionMetadataSchema
>;
