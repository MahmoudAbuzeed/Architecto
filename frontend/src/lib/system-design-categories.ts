/**
 * Categories visible to Solo users.
 * Enterprise users see ALL categories.
 */
export const SYSTEM_DESIGN_CATEGORIES = [
  'SYSTEM_DESIGN',
  'DISTRIBUTED_SYSTEMS',
  'MICROSERVICES',
  'DATABASE_DESIGN',
  'API_DESIGN',
  'CACHING_STRATEGIES',
  'MESSAGING_SYSTEMS',
  'EVENT_DRIVEN',
  'CLOUD_ARCHITECTURE',
  'SERVERLESS',
  'DESIGN_PATTERNS',
] as const;

export function isSystemDesignCategory(category: string): boolean {
  return SYSTEM_DESIGN_CATEGORIES.includes(category as (typeof SYSTEM_DESIGN_CATEGORIES)[number]);
}
