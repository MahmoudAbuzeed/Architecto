import { z } from 'zod';

/**
 * Shape returned when the AI is asked to validate a custom mock-interview
 * role title. The pipeline only fully trusts the structure if `valid`
 * is true and the phases/levels arrays narrow further at the call site.
 */
const PhaseSchema = z.object({
  phaseType: z.string(),
  durationMinutes: z.number().optional(),
  weight: z.number().optional(),
});

export const MockRoleValidationSchema = z.object({
  valid: z.boolean().optional(),
  reason: z.string().optional(),
  label: z.string().optional(),
  category: z.string().optional(),
  description: z.string().optional(),
  validLevels: z.array(z.string()).optional(),
  phases: z.array(PhaseSchema).optional(),
});
export type MockRoleValidation = z.infer<typeof MockRoleValidationSchema>;
