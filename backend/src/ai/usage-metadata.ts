import type { TokenUsage } from './ai.service';

/**
 * Build the standard `creditTransaction.metadata` payload for an AiService
 * call. Always includes the Anthropic prompt-cache observability fields
 * (`cacheCreationInputTokens` / `cacheReadInputTokens`) so cache hit-rate and
 * cache-adjusted cost are measurable per feature in the admin analytics — these
 * were previously dropped at the deduct sites, making caching impossible to
 * verify. Pass feature/session-specific fields (e.g. `{ feature, sessionId }`)
 * via `extra`.
 */
export function buildUsageMetadata(
  usage: Pick<
    TokenUsage,
    | 'inputTokens'
    | 'outputTokens'
    | 'model'
    | 'creditMultiplier'
    | 'cacheCreationInputTokens'
    | 'cacheReadInputTokens'
  >,
  extra?: Record<string, unknown>,
): Record<string, unknown> {
  return {
    ...extra,
    inputTokens: usage.inputTokens,
    outputTokens: usage.outputTokens,
    model: usage.model,
    creditMultiplier: usage.creditMultiplier,
    cacheCreationInputTokens: usage.cacheCreationInputTokens ?? 0,
    cacheReadInputTokens: usage.cacheReadInputTokens ?? 0,
  };
}
