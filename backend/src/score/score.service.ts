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
import { SCORING_SYSTEM_PROMPT } from './scoring-prompt';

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

    await this.creditsService.checkBalance(userId);

    const { text: aiResponse, usage } =
      await this.aiService.chatWithCustomPrompt(SCORING_SYSTEM_PROMPT, [
        { role: 'user', content: userMessage },
      ]);

    await this.creditsService.deductCredits(userId, usage.creditsUsed, {
      feature: 'score',
      sessionId,
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      model: usage.model,
      creditMultiplier: usage.creditMultiplier,
    });

    const scoreData = this.parseScoreResponse(aiResponse);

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

  private parseScoreResponse(raw: string): ScoreResponse {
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

      return parsed;
    } catch (error) {
      this.logger.error('Failed to parse AI scoring response', error);
      this.logger.debug('Raw AI response: ' + raw);
      throw new InternalServerErrorException(
        'Failed to parse the AI scoring response. Please try again.',
      );
    }
  }
}
