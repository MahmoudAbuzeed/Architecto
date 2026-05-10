import { z } from 'zod';

const PhaseSchema = z.object({
  phaseName: z.string().optional(),
  description: z.string().optional(),
  weeks: z.number().optional(),
  topics: z.array(z.unknown()).optional(),
});

export const GeneratedPathSchema = z.object({
  pathName: z.string().optional(),
  description: z.string().optional(),
  estimatedWeeks: z.number().optional(),
  phases: z.array(PhaseSchema).optional(),
});
export type GeneratedPath = z.infer<typeof GeneratedPathSchema>;
