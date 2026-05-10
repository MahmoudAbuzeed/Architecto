import { z } from 'zod';

/**
 * Metadata recorded on every CreditTransaction of type USAGE.
 * Lets the admin AI-cost dashboard attribute spend by model.
 */
export const CreditTransactionMetadataSchema = z.object({
  inputTokens: z.number().optional(),
  outputTokens: z.number().optional(),
  model: z.string().optional(),
});
export type CreditTransactionMetadata = z.infer<
  typeof CreditTransactionMetadataSchema
>;
