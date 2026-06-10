import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { Prisma } from '@prisma/client';
import { buildScoringSystemPrompt } from './scoring-prompt';
import { getChallengeForTopic } from '../learn/design-challenges.config';

interface RubricResult {
  requirement: string;
  status: 'met' | 'partial' | 'unmet';
  note?: string;
}

interface ScoreResponse {
  overallScore: number;
  reliability: number;
  scalability: number;
  security: number;
  costEfficiency: number;
  maintainability: number;
  performance: number;
  feedback: {
    reliability: string;
    scalability: string;
    security: string;
    costEfficiency: string;
    maintainability: string;
    performance: string;
  };
  recommendations: string[];
  rubricResults?: RubricResult[];
  improvements?: Record<string, string[]>;
}

@Injectable()
export class ScoreService {
  private readonly logger = new Logger(ScoreService.name);

  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private creditsService: CreditsService,
  ) {}

  async scoreDesign(sessionId: string, userId: string) {
    // Fetch the session and verify ownership
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      include: { design: true },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (session.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    if (!session.design) {
      throw new NotFoundException('Design not yet generated for this session');
    }

    const design = session.design;

    // Build the design data for scoring
    const designData = {
      summary: design.summary,
      components: design.components,
      diagrams: design.diagrams,
      databaseDesign: design.databaseDesign,
      apiContracts: design.apiContracts,
      scalingNotes: design.scalingNotes,
      tradeoffs: design.tradeoffs,
      techStack: design.techStack,
    };

    const userMessage =
      'Here is the architecture design to evaluate:\n\n' +
      JSON.stringify(designData, null, 2);

    // If this design was launched from a practice challenge (provenance stored
    // on the session as topicSlug), grade it against that challenge's rubric.
    const challenge = session.topicSlug
      ? getChallengeForTopic(session.topicSlug)
      : undefined;
    if (session.topicSlug && !challenge) {
      // Provenance points at a challenge that no longer exists (renamed slug,
      // removed config). Don't grade silently without the rubric the user expects.
      this.logger.warn(
        `Session ${sessionId} has topicSlug "${session.topicSlug}" but no matching design challenge — scoring without rubric`,
      );
    }
    const rubric = challenge?.rubric;
    const systemPrompt = buildScoringSystemPrompt(rubric);

    await this.creditsService.checkBalance(userId);

    const { text: aiResponse, usage } =
      await this.aiService.chatWithCustomPrompt(systemPrompt, [
        { role: 'user', content: userMessage },
      ]);

    // Parse BEFORE deducting credits: if the AI returned an unusable
    // response, the user must not pay for it.
    const scoreData = this.parseScoreResponse(aiResponse, rubric);

    await this.creditsService.deductCredits(userId, usage.creditsUsed, {
      feature: 'score',
      sessionId,
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      model: usage.model,
      creditMultiplier: usage.creditMultiplier,
    });

    // Persist the score
    const score = await this.prisma.designScore.create({
      data: {
        designId: design.id,
        overallScore: scoreData.overallScore,
        reliability: scoreData.reliability,
        scalability: scoreData.scalability,
        security: scoreData.security,
        costEfficiency: scoreData.costEfficiency,
        maintainability: scoreData.maintainability,
        performance: scoreData.performance,
        feedback: scoreData.feedback,
        recommendations: scoreData.recommendations,
        // Cast: RubricResult[]'s optional `note` isn't directly assignable to
        // Prisma's InputJsonValue (which disallows `undefined` members).
        rubricResults: scoreData.rubricResults
          ? (scoreData.rubricResults as unknown as Prisma.InputJsonValue)
          : undefined,
        improvements: scoreData.improvements
          ? (scoreData.improvements as unknown as Prisma.InputJsonValue)
          : undefined,
      },
    });

    return score;
  }

  async getScores(sessionId: string, userId: string) {
    // Fetch the session and verify ownership
    const session = await this.prisma.designSession.findUnique({
      where: { id: sessionId },
      include: { design: true },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (session.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    if (!session.design) {
      throw new NotFoundException('Design not yet generated for this session');
    }

    return this.prisma.designScore.findMany({
      where: { designId: session.design.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  private parseScoreResponse(raw: string, rubric?: string[]): ScoreResponse {
    try {
      // Strip markdown fences if the AI included them despite instructions
      let cleaned = raw.trim();
      if (cleaned.startsWith('```')) {
        cleaned = cleaned
          .replace(/^```(?:json)?\s*\n?/, '')
          .replace(/\n?```\s*$/, '');
      }

      const parsed = JSON.parse(cleaned) as ScoreResponse;

      // Validate required fields exist and are numbers
      const numericFields = [
        'overallScore',
        'reliability',
        'scalability',
        'security',
        'costEfficiency',
        'maintainability',
        'performance',
      ] as const;

      for (const field of numericFields) {
        if (
          typeof parsed[field] !== 'number' ||
          parsed[field] < 0 ||
          parsed[field] > 10
        ) {
          throw new Error(`Invalid or missing numeric field: ${field}`);
        }
      }

      if (!parsed.feedback || typeof parsed.feedback !== 'object') {
        throw new Error('Missing feedback object');
      }

      if (
        !Array.isArray(parsed.recommendations) ||
        parsed.recommendations.length === 0
      ) {
        throw new Error('Missing or empty recommendations array');
      }

      // Per-dimension improvements are best-effort: keep only string-array
      // entries for known dimensions; drop anything malformed rather than fail.
      if (parsed.improvements && typeof parsed.improvements === 'object') {
        const clean: Record<string, string[]> = {};
        for (const field of numericFields) {
          const steps = parsed.improvements[field];
          if (Array.isArray(steps)) {
            const valid = steps.filter((s) => typeof s === 'string' && s.trim());
            if (valid.length > 0) clean[field] = valid;
          }
        }
        parsed.improvements = Object.keys(clean).length > 0 ? clean : undefined;
      } else {
        parsed.improvements = undefined;
      }

      // Rubric grading is best-effort: if a rubric was requested, keep only
      // well-formed entries rather than failing the whole score on a bad shape.
      if (rubric && rubric.length > 0) {
        const validStatuses = ['met', 'partial', 'unmet'];
        parsed.rubricResults = Array.isArray(parsed.rubricResults)
          ? parsed.rubricResults.filter(
              (r): r is RubricResult =>
                !!r &&
                typeof r.requirement === 'string' &&
                validStatuses.includes(r.status),
            )
          : undefined;
      } else {
        delete parsed.rubricResults;
      }

      return parsed;
    } catch (error) {
      this.logger.error('Failed to parse AI scoring response', error);
      // Warn level so the raw response is visible in production logs —
      // this is the only way to debug what the model actually returned.
      this.logger.warn('Raw AI scoring response: ' + raw);
      throw new InternalServerErrorException(
        'The AI scoring response could not be processed. You have not been charged — please try again.',
      );
    }
  }
}
