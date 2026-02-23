import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { RepositoryService } from '../repository/repository.service';
import { SessionMode, SessionStatus, Prisma } from '@prisma/client';
import {
  ANALYZE_SYSTEM_PROMPT,
  buildAnalysisUserMessage,
} from './analyze-prompt';
import { IntelligenceService } from '../intelligence/intelligence.service';
import { MailService } from '../mail/mail.service';

@Injectable()
export class AnalyzeService {
  private readonly logger = new Logger(AnalyzeService.name);

  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private creditsService: CreditsService,
    private planLimitService: PlanLimitService,
    private repositoryService: RepositoryService,
    private intelligenceService: IntelligenceService,
    private mailService: MailService,
  ) {}

  /**
   * Recursively strip \u0000 null bytes from any value.
   * PostgreSQL cannot store \u0000 in text / jsonb columns.
   */
  private sanitize<T>(value: T): T {
    if (typeof value === 'string') {
      // eslint-disable-next-line no-control-regex
      return value.replace(/\u0000/g, '') as unknown as T;
    }
    if (Array.isArray(value)) {
      return value.map((v) => this.sanitize(v)) as unknown as T;
    }
    if (value !== null && typeof value === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(value)) {
        out[k] = this.sanitize(v);
      }
      return out as unknown as T;
    }
    return value;
  }

  /**
   * Submit a project report for AI analysis.
   * Creates an ANALYZE session, calls the AI, parses the response, and saves scores/findings.
   */
  async submitReport(
    userId: string,
    projectReport: Record<string, unknown>,
  ): Promise<{
    sessionId: string;
    reportId: string;
    overallScore: number | null;
    scores: Record<string, number | null> | null;
  }> {
    await this.planLimitService.checkUsageLimit(userId, 'analyses');
    await this.creditsService.checkBalance(userId);

    const projectName =
      (projectReport.name as string) || 'Unknown Project';

    // 1. Create an ANALYZE session
    const session = await this.prisma.designSession.create({
      data: {
        title: `Analysis: ${projectName}`,
        description: `Architecture analysis of ${projectName}`,
        userId,
        mode: SessionMode.ANALYZE,
        status: SessionStatus.GENERATING,
      },
    });

    // 2. Auto-link to a repository (creates one if needed)
    const repositoryId = await this.repositoryService.findOrCreateByName(userId, projectName);

    // 3. Create the AnalysisReport (initially without scores)
    const sanitizedReport = this.sanitize(projectReport);
    const report = await this.prisma.analysisReport.create({
      data: {
        sessionId: session.id,
        projectName,
        projectReport: sanitizedReport as object,
        repositoryId,
      },
    });

    // 3. Call AI for analysis (non-streaming, since we need the full JSON)
    const userMessage = buildAnalysisUserMessage(projectReport);
    const { text: aiResponse, usage } =
      await this.aiService.chatWithCustomPrompt(ANALYZE_SYSTEM_PROMPT, [
        { role: 'user', content: userMessage },
      ]);

    // 4. Deduct credits
    await this.creditsService.deductCredits(userId, usage.creditsUsed, {
      sessionId: session.id,
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      model: usage.model,
      creditMultiplier: usage.creditMultiplier,
      feature: 'analyze',
    });

    // 5. Parse the AI response
    let parsedAnalysis: Record<string, unknown> | null = null;
    try {
      // Try to extract JSON from code block first
      const jsonMatch = aiResponse.match(/```json\s*([\s\S]*?)\s*```/);
      const jsonStr = jsonMatch ? jsonMatch[1] : aiResponse;
      parsedAnalysis = JSON.parse(jsonStr.trim());
    } catch (err) {
      this.logger.warn(
        `Failed to parse AI analysis JSON for report ${report.id}`,
        err,
      );
    }

    // 6. Update report with scores and findings
    if (parsedAnalysis) {
      const scores = parsedAnalysis.scores as Record<string, number> | undefined;
      const findings = parsedAnalysis.findings as object | undefined;
      const recommendations = parsedAnalysis.recommendations as object | undefined;

      await this.prisma.analysisReport.update({
        where: { id: report.id },
        data: {
          overallScore: scores?.overall ?? null,
          architecture: scores?.architecture ?? null,
          scalability: scores?.scalability ?? null,
          security: scores?.security ?? null,
          reliability: scores?.reliability ?? null,
          maintainability: scores?.maintainability ?? null,
          devops: scores?.devops ?? null,
          performance: scores?.performance ?? null,
          findings: (findings as Prisma.InputJsonValue) ?? Prisma.JsonNull,
          recommendations: (recommendations as Prisma.InputJsonValue) ?? Prisma.JsonNull,
        },
      });
    }

    // Collect anonymized architecture patterns for intelligence
    if (parsedAnalysis) {
      const parsedScores = parsedAnalysis.scores as Record<string, number> | undefined;
      const intelligenceScores = parsedScores
        ? {
            overall: parsedScores.overall ?? null,
            architecture: parsedScores.architecture ?? null,
            scalability: parsedScores.scalability ?? null,
            security: parsedScores.security ?? null,
            reliability: parsedScores.reliability ?? null,
            maintainability: parsedScores.maintainability ?? null,
            devops: parsedScores.devops ?? null,
            performance: parsedScores.performance ?? null,
          }
        : null;
      this.intelligenceService
        .collectFromAnalysis(projectReport, intelligenceScores)
        .catch(() => {});
    }

    // Save the AI response as a message in the session for chat continuity
    await this.prisma.message.create({
      data: {
        role: 'ASSISTANT',
        content: this.sanitize(aiResponse),
        sessionId: session.id,
      },
    });

    // Mark session as completed
    await this.prisma.designSession.update({
      where: { id: session.id },
      data: { status: SessionStatus.COMPLETED },
    });

    this.logger.log(
      `Analysis report ${report.id} created for project "${projectName}" (session: ${session.id})`,
    );

    // Send analysis complete email (non-blocking)
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });
    if (user) {
      const finalScore = parsedAnalysis
        ? (parsedAnalysis.scores as Record<string, number> | undefined)?.overall ?? null
        : null;
      this.mailService.sendAnalysisCompleteEmail(user.email, user.name, {
        projectName,
        overallScore: finalScore,
        reportId: report.id,
      }).catch(() => {});
    }

    // Fetch the updated report to return scores
    const updatedReport = await this.prisma.analysisReport.findUnique({
      where: { id: report.id },
      select: {
        overallScore: true,
        architecture: true,
        scalability: true,
        security: true,
        reliability: true,
        maintainability: true,
        devops: true,
        performance: true,
      },
    });

    return {
      sessionId: session.id,
      reportId: report.id,
      overallScore: updatedReport?.overallScore ?? null,
      scores: updatedReport
        ? {
            architecture: updatedReport.architecture,
            scalability: updatedReport.scalability,
            security: updatedReport.security,
            reliability: updatedReport.reliability,
            maintainability: updatedReport.maintainability,
            devops: updatedReport.devops,
            performance: updatedReport.performance,
          }
        : null,
    };
  }

  /**
   * Get a specific analysis report with full details.
   */
  async getReport(reportId: string, userId: string) {
    const report = await this.prisma.analysisReport.findUnique({
      where: { id: reportId },
      include: {
        session: {
          select: { id: true, userId: true, createdAt: true },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('Analysis report not found');
    }

    if (report.session.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return report;
  }

  /**
   * List all analysis reports for a user (summary view).
   */
  async getReports(userId: string) {
    const reports = await this.prisma.analysisReport.findMany({
      where: { session: { userId } },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        projectName: true,
        overallScore: true,
        architecture: true,
        scalability: true,
        security: true,
        reliability: true,
        maintainability: true,
        devops: true,
        performance: true,
        createdAt: true,
        sessionId: true,
      },
    });

    return reports;
  }
}
