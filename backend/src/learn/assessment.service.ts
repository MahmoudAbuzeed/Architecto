import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { LearnCategory, LearnerLevel } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { buildAssessmentGenerationPrompt } from './learn-prompts';
import { toLearnCategory } from './learn.service';
import type { LearnCategorySlug } from './topics.config';

type Difficulty = 'easy' | 'medium' | 'hard';

// Base language codes the product generates content in (region stripped, e.g.
// "ar-eg" → "ar"). The assessment set is cached globally per (category,
// language), so an UNVALIDATED language was a permanent cache-miss + fresh Haiku
// generation + DB row for any junk code an attacker sends. Normalize anything
// outside this allowlist to 'en' so the cache key space stays bounded.
const SUPPORTED_ASSESSMENT_LANGUAGES = new Set([
  'en',
  'ar',
  'es',
  'fr',
  'hi',
  'de',
  'pt',
  'zh',
  'ja',
  'ko',
  'tr',
]);

const DIFFICULTY_WEIGHT: Record<Difficulty, number> = {
  easy: 1,
  medium: 2,
  hard: 3,
};

interface RawGeneratedQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: Difficulty;
}

export interface AssessmentClientQuestion {
  id: string;
  order: number;
  question: string;
  options: string[];
  difficulty: Difficulty;
}

export interface AssessmentClientSet {
  setId: string;
  category: LearnCategory;
  language: string;
  questions: AssessmentClientQuestion[];
}

export interface AssessmentSubmitResult {
  score: number;
  level: LearnerLevel;
  results: Array<{
    questionId: string;
    correct: boolean;
    correctAnswer: string;
    explanation: string;
    difficulty: Difficulty;
  }>;
}

@Injectable()
export class AssessmentService {
  private readonly logger = new Logger(AssessmentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly ai: AiService,
  ) {}

  async getAssessmentForUser(
    userId: string,
    category: string | undefined,
    language: string | undefined,
  ): Promise<AssessmentClientSet> {
    const cat = toLearnCategory(category);
    const baseLang = (language || 'en').split('-')[0].toLowerCase();
    // Clamp to the supported set so an arbitrary language code can't force an
    // uncached Claude generation (and a new cached row) on every request.
    const lang = SUPPORTED_ASSESSMENT_LANGUAGES.has(baseLang) ? baseLang : 'en';
    const set = await this.getOrGenerateQuestionSet(cat, lang);

    const questions = await this.prisma.assessmentQuestion.findMany({
      where: { setId: set.id },
      orderBy: { order: 'asc' },
    });

    this.logger.log(
      `Serving assessment set ${set.id} (cat=${cat}, lang=${lang}) to user ${userId}`,
    );

    return {
      setId: set.id,
      category: set.category,
      language: set.language,
      questions: questions.map((q) => ({
        id: q.id,
        order: q.order,
        question: q.question,
        options: q.options as string[],
        difficulty: q.difficulty as Difficulty,
      })),
    };
  }

  async submitAssessment(
    userId: string,
    setId: string,
    answers: Record<string, string>,
    category: string | undefined,
    dialect: string | undefined,
  ): Promise<AssessmentSubmitResult> {
    if (!setId || typeof answers !== 'object' || answers === null) {
      throw new BadRequestException('setId and answers are required');
    }

    const set = await this.prisma.assessmentQuestionSet.findUnique({
      where: { id: setId },
      include: { questions: { orderBy: { order: 'asc' } } },
    });
    if (!set) throw new NotFoundException('Assessment set not found');

    let earned = 0;
    let totalWeight = 0;
    const results: AssessmentSubmitResult['results'] = [];
    const strengths: string[] = [];
    const weaknesses: string[] = [];

    for (const q of set.questions) {
      const difficulty = (q.difficulty as Difficulty) ?? 'medium';
      const weight = DIFFICULTY_WEIGHT[difficulty] ?? 1;
      totalWeight += weight;
      const userAnswer = answers[q.id];
      const correct = userAnswer === q.correctAnswer;
      if (correct) {
        earned += weight;
        if (difficulty === 'hard') {
          strengths.push(
            `Aced a hard question: "${this.firstWords(q.question)}"`,
          );
        } else if (difficulty === 'medium') {
          strengths.push(`Solid on: "${this.firstWords(q.question)}"`);
        }
      } else {
        weaknesses.push(`Review: "${this.firstWords(q.question)}"`);
      }
      results.push({
        questionId: q.id,
        correct,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        difficulty,
      });
    }

    const scorePct =
      totalWeight === 0 ? 0 : Math.round((earned / totalWeight) * 100);
    const level = this.scoreToLevel(scorePct);
    const correctCount = results.filter((r) => r.correct).length;
    const notes = `Scored ${scorePct}% (${correctCount}/${results.length}) on your ${level.toLowerCase()} placement.`;

    const cat = toLearnCategory(category ?? (set.category as string));
    const lang = set.language || 'en';
    const dial = dialect ?? null;

    await this.prisma.$transaction([
      this.prisma.assessmentAttempt.create({
        data: {
          userId,
          setId,
          category: cat,
          answers,
          score: scorePct,
          level,
        },
      }),
      this.prisma.learnerProfile.upsert({
        where: { userId_category: { userId, category: cat } },
        create: {
          userId,
          category: cat,
          level,
          assessmentCompleted: true,
          assessmentSummary: {
            mode: 'mcq',
            level,
            score: scorePct,
            total: 100,
            strengths,
            weaknesses,
            notes,
          },
          language: lang,
          dialect: dial,
          completedTopics: [],
          customTopicOrder: [],
        },
        update: {
          level,
          assessmentCompleted: true,
          assessmentSummary: {
            mode: 'mcq',
            level,
            score: scorePct,
            total: 100,
            strengths,
            weaknesses,
            notes,
          },
          language: lang,
          ...(dialect !== undefined ? { dialect: dial } : {}),
        },
      }),
    ]);

    this.logger.log(
      `User ${userId} completed MCQ assessment ${setId} (cat=${cat}, score=${scorePct}%, level=${level})`,
    );

    return { score: scorePct, level, results };
  }

  private firstWords(text: string, wordCount = 8): string {
    const words = text.trim().split(/\s+/);
    if (words.length <= wordCount) return text;
    return words.slice(0, wordCount).join(' ') + '…';
  }

  private scoreToLevel(scorePct: number): LearnerLevel {
    if (scorePct >= 71) return LearnerLevel.ADVANCED;
    if (scorePct >= 41) return LearnerLevel.INTERMEDIATE;
    return LearnerLevel.BEGINNER;
  }

  private async getOrGenerateQuestionSet(
    category: LearnCategory,
    language: string,
  ) {
    const existing = await this.prisma.assessmentQuestionSet.findFirst({
      where: { category, language, isActive: true },
      orderBy: { version: 'desc' },
    });
    if (existing) return existing;

    this.logger.log(
      `No assessment set cached for (${category}, ${language}); generating via Claude…`,
    );
    const raw = await this.generateQuestionsViaAi(category, language);
    return this.persistQuestionSet(category, language, raw);
  }

  private async generateQuestionsViaAi(
    category: LearnCategory,
    language: string,
  ): Promise<RawGeneratedQuestion[]> {
    const prompt = buildAssessmentGenerationPrompt(
      category as LearnCategorySlug,
      language,
    );

    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        // Haiku via generateText (was Sonnet via chatWithCustomPrompt): a 6-MCQ
        // structured-JSON extraction is well within Haiku's ability and the
        // parseAndValidate retry below guards quality. The set is cached globally
        // per (category, language), so this runs at most twice per track ever —
        // routing it through the cheaper model removes the last Sonnet call in
        // the free-tier flow. temperature: 0 for deterministic, cache-friendly JSON.
        const { text } = await this.ai.generateText(
          'Generate the assessment now.',
          {
            system: prompt,
            temperature: 0,
            maxTokens: 2000,
          },
        );
        const parsed = this.parseAndValidate(text);
        return parsed;
      } catch (err) {
        const message = (err as Error).message;
        this.logger.warn(
          `Assessment generation attempt ${attempt} failed for ${category}/${language}: ${message}`,
        );
        if (attempt === 2) {
          throw new InternalServerErrorException(
            'Could not generate the assessment. Please try again.',
          );
        }
      }
    }
    // Unreachable, but TypeScript needs it.
    throw new InternalServerErrorException('Assessment generation failed');
  }

  private parseAndValidate(rawText: string): RawGeneratedQuestion[] {
    const trimmed = rawText.trim();
    const jsonStart = trimmed.indexOf('[');
    const jsonEnd = trimmed.lastIndexOf(']');
    if (jsonStart === -1 || jsonEnd === -1 || jsonEnd <= jsonStart) {
      throw new Error('Response did not contain a JSON array');
    }
    const sliced = trimmed.slice(jsonStart, jsonEnd + 1);
    let parsed: unknown;
    try {
      parsed = JSON.parse(sliced);
    } catch {
      throw new Error('Response was not valid JSON');
    }
    if (!Array.isArray(parsed) || parsed.length !== 6) {
      throw new Error(
        `Expected exactly 6 questions, got ${Array.isArray(parsed) ? parsed.length : 'non-array'}`,
      );
    }

    const validDifficulties: Difficulty[] = ['easy', 'medium', 'hard'];
    const result: RawGeneratedQuestion[] = parsed.map((q, i) => {
      const obj = q as Partial<RawGeneratedQuestion> & {
        options?: unknown;
        difficulty?: unknown;
      };
      if (typeof obj.question !== 'string' || obj.question.length < 5) {
        throw new Error(`Question ${i + 1} missing/invalid 'question' field`);
      }
      if (
        !Array.isArray(obj.options) ||
        obj.options.length !== 4 ||
        !obj.options.every((o) => typeof o === 'string')
      ) {
        throw new Error(`Question ${i + 1} must have 4 string options`);
      }
      if (typeof obj.correctAnswer !== 'string') {
        throw new Error(`Question ${i + 1} missing 'correctAnswer'`);
      }
      if (!obj.options.includes(obj.correctAnswer)) {
        throw new Error(
          `Question ${i + 1}: correctAnswer not present in options`,
        );
      }
      if (typeof obj.explanation !== 'string' || obj.explanation.length < 5) {
        throw new Error(`Question ${i + 1} missing 'explanation'`);
      }
      const diff = String(obj.difficulty).toLowerCase() as Difficulty;
      if (!validDifficulties.includes(diff)) {
        throw new Error(
          `Question ${i + 1} invalid difficulty '${obj.difficulty}'`,
        );
      }
      return {
        question: obj.question,
        options: obj.options,
        correctAnswer: obj.correctAnswer,
        explanation: obj.explanation,
        difficulty: diff,
      };
    });

    const counts = result.reduce<Record<string, number>>((acc, q) => {
      acc[q.difficulty] = (acc[q.difficulty] ?? 0) + 1;
      return acc;
    }, {});
    if (counts.easy !== 2 || counts.medium !== 2 || counts.hard !== 2) {
      throw new Error(
        `Distribution must be 2 easy / 2 medium / 2 hard, got ${JSON.stringify(counts)}`,
      );
    }

    return result;
  }

  private async persistQuestionSet(
    category: LearnCategory,
    language: string,
    raw: RawGeneratedQuestion[],
  ) {
    const set = await this.prisma.$transaction(async (tx) => {
      const newest = await tx.assessmentQuestionSet.findFirst({
        where: { category, language },
        orderBy: { version: 'desc' },
        select: { version: true },
      });
      const nextVersion = (newest?.version ?? 0) + 1;
      const created = await tx.assessmentQuestionSet.create({
        data: {
          category,
          language,
          version: nextVersion,
          isActive: true,
          questions: {
            create: raw.map((q, idx) => ({
              order: idx + 1,
              question: q.question,
              options: q.options,
              correctAnswer: q.correctAnswer,
              explanation: q.explanation,
              difficulty: q.difficulty,
            })),
          },
        },
      });
      return created;
    });
    this.logger.log(
      `Persisted new assessment set ${set.id} for (${category}, ${language}) v${set.version}`,
    );
    return set;
  }
}
