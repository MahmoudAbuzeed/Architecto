import { z } from 'zod';

/**
 * AI-emitted JSON payloads we look for inside chat responses.
 *
 * Claude is instructed to emit a fenced ```json``` block when a learn-mode
 * topic, learn assessment, mock-interview phase, or full interview is
 * complete. The schemas below describe the *expected* shape — they're
 * permissive on optional fields so that a slightly-off model output still
 * advances the user (rather than silently dropping the completion event).
 */

export const AssessmentCompleteSchema = z.object({
  assessmentComplete: z.boolean().optional(),
  level: z.string().optional(),
  strengths: z.array(z.string()).optional(),
  weaknesses: z.array(z.string()).optional(),
  recommendedTopics: z.array(z.string()).optional(),
  notes: z.string().optional(),
});
export type AssessmentComplete = z.infer<typeof AssessmentCompleteSchema>;

export const TopicCompleteSchema = z.object({
  topicComplete: z.boolean().optional(),
  xpEarned: z.number().optional(),
  // Self-assessed mastery (1-5) the tutor emits at completion. Used to advance
  // the learner's proficiency level over time (Track B). Optional/permissive.
  performanceRating: z.number().optional(),
  // Tutor's suggested next topic slug. Informational; the server still computes
  // its own prerequisite-aware recommendation.
  nextRecommendedTopic: z.string().optional(),
  // Cliffhanger teaser the tutor plants for the next topic → surfaced as a
  // "previously on…" cold open when the learner returns. Optional/permissive.
  plantedHook: z.string().optional(),
});
export type TopicComplete = z.infer<typeof TopicCompleteSchema>;

export const MockPhaseCompleteSchema = z.object({
  phaseComplete: z.boolean().optional(),
  score: z.number().optional(),
  topicCovered: z.string().optional(),
  feedback: z.record(z.string()).optional(),
  strengths: z.array(z.string()).optional(),
  improvements: z.array(z.string()).optional(),
});
export type MockPhaseComplete = z.infer<typeof MockPhaseCompleteSchema>;

/**
 * Design output emitted in the final fenced ```json``` block of a design
 * session. Stored verbatim into the Design row's JSON columns — schemas
 * stay loose since each field is itself unstructured user content.
 */
export const DesignOutputSchema = z.object({
  summary: z.string().optional(),
  components: z.unknown().optional(),
  diagrams: z.unknown().optional(),
  databaseDesign: z.unknown().optional(),
  apiContracts: z.unknown().optional(),
  scalingNotes: z.unknown().optional(),
  tradeoffs: z.unknown().optional(),
  techStack: z.unknown().optional(),
});
export type DesignOutput = z.infer<typeof DesignOutputSchema>;

export const InterviewCompleteSchema = z.object({
  interviewComplete: z.boolean().optional(),
  overallScore: z.number().optional(),
  requirements: z.number().optional(),
  highLevelDesign: z.number().optional(),
  deepDive: z.number().optional(),
  tradeoffs: z.number().optional(),
  communication: z.number().optional(),
  diagramQuality: z.number().optional(),
  feedback: z.record(z.string()).optional(),
  strengths: z.array(z.string()).optional(),
  improvements: z.array(z.string()).optional(),
  summary: z.string().optional(),
});
export type InterviewComplete = z.infer<typeof InterviewCompleteSchema>;
