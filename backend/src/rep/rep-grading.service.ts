import { Injectable, Logger } from '@nestjs/common';
import { z } from 'zod';
import { AiService } from '../ai/ai.service';
import { AiUnavailableException } from '../common/exceptions/ai-unavailable.exception';
import { extractJsonObject } from '../common/parsers/extract-json-object';
import {
  buildFollowUpPrompt,
  buildGradingPrompt,
  buildProbePrompt,
  RETRY_SUFFIX,
} from './rep-prompts';

const GradingSchema = z.object({
  verdict: z.string().min(1),
  score: z.number(),
  covered: z.array(z.string()).default([]),
  missed: z.array(z.string()).default([]),
  followUp: z.string().nullish(),
});

const FollowUpSchema = z.object({
  addressed: z.boolean(),
  feedback: z.string().min(1),
});

const ProbeSchema = z.object({
  addressed: z.boolean(),
  feedback: z.string().min(1),
  remainingGaps: z.array(z.string()).default([]),
  nextProbe: z.string().nullish(),
  combinedScore: z.number(),
  combinedVerdict: z.string().min(1),
});

export interface GradingResult {
  verdict: string;
  score: number;
  covered: string[];
  missed: string[];
  followUp: string | null;
}

export interface FollowUpResult {
  addressed: boolean;
  feedback: string;
}

export interface ProbeGradingResult {
  addressed: boolean;
  feedback: string;
  remainingGaps: string[];
  nextProbe: string | null;
  combinedScore: number;
  combinedVerdict: string;
}

@Injectable()
export class RepGradingService {
  private readonly logger = new Logger(RepGradingService.name);

  constructor(private readonly aiService: AiService) {}

  async gradeAnswer(input: {
    title: string;
    description: string;
    keyTopics: string[];
    interviewerNotes?: string;
    transcript: string;
    inputMode: string;
    language?: string;
  }): Promise<GradingResult> {
    const { system, userMessage } = buildGradingPrompt(input);
    const raw = await this.completeJson(system, userMessage, GradingSchema, {
      useLight: false,
    });
    return {
      verdict: raw.verdict.trim().slice(0, 200),
      score: Math.min(10, Math.max(0, Math.round(raw.score))),
      covered: raw.covered.map((s) => s.trim()).filter(Boolean),
      missed: raw.missed.map((s) => s.trim()).filter(Boolean),
      followUp: raw.followUp?.trim() || null,
    };
  }

  async gradeFollowUp(input: {
    title: string;
    followUpQuestion: string;
    transcript: string;
    inputMode: string;
    language?: string;
  }): Promise<FollowUpResult> {
    const { system, userMessage } = buildFollowUpPrompt(input);
    const raw = await this.completeJson(system, userMessage, FollowUpSchema, {
      useLight: true,
    });
    return { addressed: raw.addressed, feedback: raw.feedback.trim() };
  }

  async gradeProbe(input: {
    title: string;
    keyTopics: string[];
    initialScore: number;
    initialTranscript: string;
    priorProbes: { question: string; transcript: string; addressed: boolean }[];
    openGaps: string[];
    probeQuestion: string;
    transcript: string;
    inputMode: string;
    language?: string;
  }): Promise<ProbeGradingResult> {
    const { system, userMessage } = buildProbePrompt(input);
    const raw = await this.completeJson(system, userMessage, ProbeSchema, {
      useLight: true,
    });
    // The prompt demands remainingGaps ⊆ openGaps; enforce it anyway so a
    // hallucinated gap can never keep a session open forever.
    const openSet = new Set(input.openGaps);
    return {
      addressed: raw.addressed,
      feedback: raw.feedback.trim(),
      remainingGaps: raw.remainingGaps
        .map((s) => s.trim())
        .filter((s) => openSet.has(s)),
      nextProbe: raw.nextProbe?.trim() || null,
      combinedScore: Math.min(10, Math.max(0, Math.round(raw.combinedScore))),
      combinedVerdict: raw.combinedVerdict.trim().slice(0, 200),
    };
  }

  // One-shot completion → JSON extraction → zod validation, with a single
  // "return only the JSON" retry before giving up. A second failure surfaces
  // as AI_UNAVAILABLE (503): no XP moves, the client offers a retry.
  private async completeJson<T extends z.ZodTypeAny>(
    system: Parameters<AiService['chatWithCustomPrompt']>[0],
    userMessage: string,
    schema: T,
    options: { useLight: boolean },
  ): Promise<z.infer<T>> {
    let lastError = '';
    for (let attempt = 0; attempt < 2; attempt++) {
      const content =
        attempt === 0 ? userMessage : `${userMessage}${RETRY_SUFFIX}`;
      const { text } = await this.aiService.chatWithCustomPrompt(
        system,
        [{ role: 'user', content }],
        { useLight: options.useLight },
      );
      const { parsed, error } = extractJsonObject(text);
      if (parsed) {
        const result = schema.safeParse(parsed);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return -- zod's safeParse guarantees the shape; the cast is informational (same pattern as common/parsers/parse-json.ts)
        if (result.success) return result.data as z.infer<T>;
        lastError = result.error.message.slice(0, 200);
      } else {
        lastError = error ?? 'unknown parse failure';
      }
      this.logger.warn(
        `Rep grading JSON parse failed (attempt ${attempt + 1}): ${lastError}`,
      );
    }
    throw new AiUnavailableException(
      'Grading hiccuped on our side. Your answer is safe — try submitting again.',
    );
  }
}
