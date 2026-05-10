import { z } from 'zod';

export const GeneratedTemplateSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  category: z.string().optional(),
  difficulty: z.string().optional(),
  tags: z.array(z.string()).optional(),
  designJson: z.unknown().optional(),
});
export type GeneratedTemplate = z.infer<typeof GeneratedTemplateSchema>;
