import { Injectable, NotFoundException, ForbiddenException, BadRequestException, BadGatewayException, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { MailService } from '../mail/mail.service';
import { UploadService } from '../upload/upload.service';
import { CreateBlueprintDto, AddCandidateDto, UpdatePipelineConfigDto, UpdateCompanyStandardsDto, GenerateStandardsDto, CreateBatchDto, AddBatchCandidatesDto, CreateBlueprintStepDto, UpdateBlueprintStepDto, ReorderStepsDto } from './dto/screening.dto';
import { buildBlueprintPrompt, buildScoringPrompt, buildCompanyStandardsPrompt, buildCvAnalysisWithStandardsPrompt, buildChatScreeningSystemPrompt, buildChatScoringPrompt, buildStepGenerationPrompt, buildStepReviewerPrompt, buildJobDescriptionPrompt, CompanyStandardsLite } from './screening-prompts';
import { Industry, ScreeningStatus, ScreeningMode, BatchStatus, StepType, CompanyStandards } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

interface CompanyBranding {
  companyName: string;
  logoUrl: string | null;
}

function toStandardsLite(s: CompanyStandards | null): CompanyStandardsLite | undefined {
  if (!s) return undefined;
  return {
    cultureValues: s.cultureValues,
    techStack: s.techStack,
    mustHaveSkills: s.mustHaveSkills,
    niceToHaveSkills: s.niceToHaveSkills,
    experienceRange: s.experienceRange ?? undefined,
    educationPreference: s.educationPreference ?? undefined,
    workStyle: s.workStyle ?? undefined,
    companyName: s.companyName ?? undefined,
    companyDescription: s.companyDescription ?? undefined,
  };
}

@Injectable()
export class ScreeningService {
  private readonly logger = new Logger(ScreeningService.name);

  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private creditsService: CreditsService,
    private planLimitService: PlanLimitService,
    private mailService: MailService,
    private uploadService: UploadService,
    private configService: ConfigService,
  ) {}

  // ─── Blueprints ───────────────────────────────────────────────

  async createBlueprint(userId: string, teamId: string, dto: CreateBlueprintDto) {
    await this.planLimitService.checkFeatureAccess(userId, 'candidateScreening');
    await this.ensureTeamMember(userId, teamId);

    const standardsRow = await this.prisma.companyStandards.findUnique({ where: { teamId } });
    const standards = toStandardsLite(standardsRow);

    const prompt = buildBlueprintPrompt(dto.industry, dto.role, dto.level, standards);
    const { text, usage } = await this.aiService.generateText(prompt, { maxTokens: 2000 });

    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'screening_blueprint', inputTokens: usage.inputTokens, outputTokens: usage.outputTokens, model: usage.model, creditMultiplier: usage.creditMultiplier,
      });
    }

    let aiResult: { phases?: unknown; scoringCriteria?: unknown; redFlags?: unknown; focusAreas?: string[] } = {};
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      aiResult = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      aiResult = { phases: [], scoringCriteria: {}, redFlags: [], focusAreas: [] };
    }

    const mode = (dto.screeningMode as ScreeningMode) || ScreeningMode.QUIZ;
    const focusAreas = aiResult.focusAreas ?? [];
    const scoringCriteria = aiResult.scoringCriteria ?? {};
    const redFlags = (aiResult.redFlags ?? []) as string[];

    // Generate chat system prompt for CHAT or QUIZ_THEN_CHAT modes
    let chatSystemPrompt: string | null = null;
    if (mode === ScreeningMode.CHAT || mode === ScreeningMode.QUIZ_THEN_CHAT) {
      chatSystemPrompt = buildChatScreeningSystemPrompt(
        dto.industry, dto.role, dto.level, focusAreas, scoringCriteria, redFlags, standards,
      );
    }

    return this.prisma.interviewBlueprint.create({
      data: {
        teamId,
        title: dto.title,
        industry: dto.industry as Industry,
        role: dto.role,
        level: dto.level,
        screeningMode: mode,
        phases: aiResult.phases ?? [],
        chatSystemPrompt,
        scoringCriteria,
        redFlags,
        focusAreas,
        createdBy: userId,
      },
    });
  }

  async listBlueprints(userId: string, teamId: string) {
    await this.ensureTeamMember(userId, teamId);
    return this.prisma.interviewBlueprint.findMany({
      where: { teamId, isActive: true },
      include: { _count: { select: { screenings: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getBlueprint(userId: string, teamId: string, blueprintId: string) {
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({
      where: { id: blueprintId, teamId },
      include: { screenings: { orderBy: { createdAt: 'desc' }, take: 20 }, pipelineConfig: true },
    });
    if (!blueprint) throw new NotFoundException('Blueprint not found');
    return blueprint;
  }

  // ─── Job Description ───────────────────────────────────────

  /**
   * Generate (or regenerate) the AI job description for a blueprint.
   * Uses CompanyStandards for tech stack / culture / experience grounding.
   * Returns the updated blueprint (with new `jobDescription` markdown).
   */
  async generateJobDescription(userId: string, teamId: string, blueprintId: string) {
    await this.planLimitService.checkFeatureAccess(userId, 'candidateScreening');
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({ where: { id: blueprintId, teamId } });
    if (!blueprint) throw new NotFoundException('Blueprint not found');

    const standards = toStandardsLite(await this.prisma.companyStandards.findUnique({ where: { teamId } }));
    const prompt = buildJobDescriptionPrompt(
      { industry: blueprint.industry, role: blueprint.role, level: blueprint.level, focusAreas: blueprint.focusAreas },
      standards,
    );

    const { text, usage } = await this.aiService.generateText(prompt, { maxTokens: 1800 });
    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'screening_job_description', sessionId: blueprintId,
        inputTokens: usage.inputTokens, outputTokens: usage.outputTokens,
        model: usage.model, creditMultiplier: usage.creditMultiplier,
      });
    }

    return this.prisma.interviewBlueprint.update({
      where: { id: blueprintId },
      data: { jobDescription: text.trim() },
    });
  }

  /**
   * Manual edit of a blueprint's job description (markdown). Pass null to clear.
   */
  async updateJobDescription(userId: string, teamId: string, blueprintId: string, jobDescription: string | null) {
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({ where: { id: blueprintId, teamId } });
    if (!blueprint) throw new NotFoundException('Blueprint not found');

    return this.prisma.interviewBlueprint.update({
      where: { id: blueprintId },
      data: { jobDescription },
    });
  }

  // ─── Candidates ───────────────────────────────────────────────

  async addCandidate(userId: string, teamId: string, dto: AddCandidateDto) {
    await this.planLimitService.checkFeatureAccess(userId, 'candidateScreening');
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({
      where: { id: dto.blueprintId, teamId },
      include: { steps: { where: { isActive: true }, orderBy: { order: 'asc' } } },
    });
    if (!blueprint) throw new NotFoundException('Blueprint not found');

    const initialStepResults = blueprint.steps.map((s) => ({
      stepId: s.id,
      name: s.name,
      type: s.type,
      status: 'NOT_STARTED' as const,
      score: null as number | null,
      submittedAt: null as string | null,
      submission: null as unknown,
      analysis: null as unknown,
    }));

    const candidate = await this.prisma.candidateScreening.create({
      data: {
        teamId,
        blueprintId: dto.blueprintId,
        candidateName: dto.candidateName,
        candidateEmail: dto.candidateEmail,
        cvUrl: dto.cvUrl,
        stepResults: initialStepResults.length > 0 ? (initialStepResults as object) : undefined,
        currentStepIndex: initialStepResults.length > 0 ? 0 : null,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    // Run CV analysis synchronously so the company sees the score before sending the task.
    // On failure we leave cvFitScore null and surface a flag so the UI can offer retry.
    const standards = await this.prisma.companyStandards.findUnique({ where: { teamId } });
    try {
      await this.analyzeCvWithStandards(candidate.id, blueprint.industry, blueprint.role, userId, standards);
    } catch (err) {
      this.logger.warn(`CV analysis failed during addCandidate ${candidate.id}: ${err}`);
    }

    return this.prisma.candidateScreening.findUnique({ where: { id: candidate.id } });
  }

  async reanalyzeCv(userId: string, teamId: string, candidateId: string) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);
    if (!candidate.cvUrl) throw new BadRequestException('Candidate has no CV uploaded');
    const standards = await this.prisma.companyStandards.findUnique({ where: { teamId } });
    await this.analyzeCvWithStandards(candidateId, candidate.blueprint.industry, candidate.blueprint.role, userId, standards);
    return this.prisma.candidateScreening.findUnique({ where: { id: candidateId } });
  }

  async listCandidates(userId: string, teamId: string, status?: string, page = 1, limit = 20) {
    await this.ensureTeamMember(userId, teamId);
    const where = {
      teamId,
      ...(status && { status: status as ScreeningStatus }),
    };
    const [data, total] = await Promise.all([
      this.prisma.candidateScreening.findMany({
        where,
        include: { blueprint: { select: { title: true, role: true, industry: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.candidateScreening.count({ where }),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getCandidate(userId: string, teamId: string, candidateId: string) {
    await this.ensureTeamMember(userId, teamId);
    const candidate = await this.prisma.candidateScreening.findFirst({
      where: { id: candidateId, teamId },
      include: { blueprint: true },
    });
    if (!candidate) throw new NotFoundException('Candidate not found');
    return candidate;
  }

  async inviteCandidate(userId: string, teamId: string, candidateId: string) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);
    const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:5173';
    const interviewLink = `${frontendUrl}/screening/interview/${candidate.interviewToken}`;
    const branding = await this.getCompanyBranding(teamId);

    await this.mailService.sendScreeningInviteEmail(
      candidate.candidateEmail,
      candidate.candidateName,
      candidate.blueprint.role,
      interviewLink,
      branding.companyName,
      branding.logoUrl,
      candidate.blueprint.jobDescription,
    ).catch(() => {});

    return this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: { status: ScreeningStatus.INVITED, invitedAt: new Date() },
    });
  }

  async scoreCandidate(userId: string, teamId: string, candidateId: string) {
    await this.planLimitService.checkFeatureAccess(userId, 'candidateScreening');
    const candidate = await this.getCandidate(userId, teamId, candidateId);

    const hasQuizData = !!candidate.interviewData;
    const hasChatData = !!(candidate.chatTranscript && Array.isArray(candidate.chatTranscript) && (candidate.chatTranscript as unknown[]).length > 0);

    if (!hasQuizData && !hasChatData) {
      throw new NotFoundException('No interview data to score');
    }

    const standards = toStandardsLite(await this.prisma.companyStandards.findUnique({ where: { teamId } }));

    let prompt: string;
    if (hasChatData && !hasQuizData) {
      // Chat-only interview
      prompt = buildChatScoringPrompt(
        candidate.chatTranscript as Array<{ role: string; content: string }>,
        {
          industry: candidate.blueprint.industry,
          role: candidate.blueprint.role,
          level: candidate.blueprint.level,
          scoringCriteria: candidate.blueprint.scoringCriteria as object ?? {},
          redFlags: candidate.blueprint.redFlags,
        },
        standards,
      );
    } else {
      // Quiz or quiz+chat interview
      prompt = buildScoringPrompt(
        candidate.interviewData as object,
        {
          industry: candidate.blueprint.industry,
          role: candidate.blueprint.role,
          scoringCriteria: candidate.blueprint.scoringCriteria as object ?? {},
        },
        standards,
      );
    }

    const { text, usage } = await this.aiService.generateText(prompt, { maxTokens: 2000 });

    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'screening_score', sessionId: candidateId, inputTokens: usage.inputTokens, outputTokens: usage.outputTokens, model: usage.model, creditMultiplier: usage.creditMultiplier,
      });
    }

    let report: { overallScore?: number; recommendation?: string } = {};
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      report = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      report = { overallScore: 0 };
    }

    return this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: {
        status: ScreeningStatus.SCORED,
        overallScore: (report.overallScore as number) ?? 0,
        report,
        recommendation: report.recommendation ?? 'MAYBE',
      },
    });
  }

  // ─── Public (Candidate-facing, token-based) ───────────────────

  async getInterviewByToken(token: string) {
    const screening = await this.prisma.candidateScreening.findUnique({
      where: { interviewToken: token },
      include: {
        blueprint: {
          select: {
            title: true, role: true, industry: true, level: true, phases: true,
            screeningMode: true, chatSystemPrompt: true, scoringCriteria: true, redFlags: true,
            jobDescription: true,
            teamId: true,
            steps: { where: { isActive: true }, orderBy: { order: 'asc' } },
          },
        },
      },
    });
    if (!screening) throw new NotFoundException('Interview not found');
    if (screening.expiresAt && screening.expiresAt < new Date()) {
      throw new ForbiddenException('Interview link has expired');
    }

    const branding = await this.getCompanyBranding(screening.blueprint.teamId);
    const hasSteps = screening.blueprint.steps.length > 0;
    const stepDurations = hasSteps ? screening.blueprint.steps.map((s) => s.durationMinutes) : [];
    const totalDurationMinutes = hasSteps
      ? stepDurations.reduce((sum, d) => sum + d, 0)
      : Array.isArray(screening.blueprint.phases)
        ? (screening.blueprint.phases as Array<{ durationMinutes?: number }>).reduce((sum, p) => sum + (p.durationMinutes || 10), 0)
        : 30;

    return {
      candidateName: screening.candidateName,
      role: screening.blueprint.role,
      industry: screening.blueprint.industry,
      title: screening.blueprint.title,
      jobDescription: screening.blueprint.jobDescription,
      phases: screening.blueprint.phases,
      steps: screening.blueprint.steps.map((s) => ({
        id: s.id,
        order: s.order,
        name: s.name,
        type: s.type,
        durationMinutes: s.durationMinutes,
        aiRefinedRequirements: s.aiRefinedRequirements,
        aiAppendedContent: s.aiAppendedContent,
        generatedContent: s.generatedContent,
      })),
      screeningMode: screening.blueprint.screeningMode,
      currentStep: screening.currentStep,
      currentStepIndex: screening.currentStepIndex,
      stepResults: screening.stepResults,
      chatTranscript: screening.chatTranscript,
      status: screening.status,
      startedAt: screening.startedAt?.toISOString() ?? null,
      totalDurationMinutes,
      companyName: branding.companyName,
      companyLogoUrl: branding.logoUrl,
    };
  }

  async startInterview(token: string) {
    const screening = await this.prisma.candidateScreening.findUnique({
      where: { interviewToken: token },
    });
    if (!screening) throw new NotFoundException('Interview not found');

    const terminalStatuses: ScreeningStatus[] = [ScreeningStatus.COMPLETED, ScreeningStatus.SCORED, ScreeningStatus.PASSED, ScreeningStatus.REJECTED, ScreeningStatus.HUMAN_REVIEW, ScreeningStatus.REVIEWED, ScreeningStatus.HIRED];
    if (terminalStatuses.includes(screening.status)) {
      throw new ForbiddenException('This interview has already been completed');
    }

    // If already in progress, return the existing record without resetting startedAt
    if (([ScreeningStatus.IN_PROGRESS, ScreeningStatus.CHAT_IN_PROGRESS] as ScreeningStatus[]).includes(screening.status)) {
      return screening;
    }

    if (screening.status !== ScreeningStatus.INVITED) {
      throw new ForbiddenException('Interview cannot be started in its current state');
    }

    return this.prisma.candidateScreening.update({
      where: { id: screening.id },
      data: { status: ScreeningStatus.IN_PROGRESS, startedAt: new Date() },
    });
  }

  async completeInterview(token: string, interviewData: object) {
    const screening = await this.prisma.candidateScreening.findUnique({
      where: { interviewToken: token },
      include: { blueprint: { include: { pipelineConfig: true } } },
    });
    if (!screening) throw new NotFoundException('Interview not found');

    const terminalStatuses: ScreeningStatus[] = [ScreeningStatus.COMPLETED, ScreeningStatus.SCORED, ScreeningStatus.PASSED, ScreeningStatus.REJECTED, ScreeningStatus.HUMAN_REVIEW, ScreeningStatus.REVIEWED, ScreeningStatus.HIRED];
    if (terminalStatuses.includes(screening.status)) {
      throw new ForbiddenException('This interview has already been completed and cannot be submitted again');
    }

    const isQuizThenChat = screening.blueprint.screeningMode === ScreeningMode.QUIZ_THEN_CHAT;

    if (isQuizThenChat) {
      // Quiz step completed — score the quiz portion, then decide if candidate advances to chat
      const quizScore = this.calculateQuizScore(interviewData);
      const threshold = screening.blueprint.pipelineConfig?.quizScoreThreshold ?? 60;

      if (quizScore >= threshold) {
        // Passed quiz — advance to chat step
        const updated = await this.prisma.candidateScreening.update({
          where: { id: screening.id },
          data: {
            status: ScreeningStatus.QUIZ_COMPLETED,
            interviewData,
            quizScore,
            currentStep: 'chat',
          },
        });
        return { ...updated, nextStep: 'chat' as const, quizScore };
      } else {
        // Failed quiz — auto-reject (status only). Email is sent only if the team opted in to auto-notify.
        const updated = await this.prisma.candidateScreening.update({
          where: { id: screening.id },
          data: {
            status: ScreeningStatus.REJECTED,
            interviewData,
            quizScore,
            overallScore: quizScore,
            recommendation: 'NO',
            completedAt: new Date(),
          },
        });
        if (screening.blueprint.pipelineConfig?.autoRejectBelowQuiz) {
          await this.sendRejectedEmail(screening, screening.blueprint.role).catch(() => {});
          await this.prisma.candidateScreening.update({
            where: { id: screening.id },
            data: { rejectionEmailSentAt: new Date() },
          });
        }
        return { ...updated, nextStep: 'rejected' as const, quizScore };
      }
    }

    // Standard quiz-only completion
    const updated = await this.prisma.candidateScreening.update({
      where: { id: screening.id },
      data: {
        status: ScreeningStatus.COMPLETED,
        interviewData,
        completedAt: new Date(),
      },
    });

    // Auto-score if pipeline config enables it
    if (screening.blueprint.pipelineConfig?.autoScore) {
      this.autoScoreCandidate(screening.id, screening.blueprint).catch((err) => {
        this.logger.warn(`Auto-score failed for candidate ${screening.id}: ${err}`);
      });
    }

    // Notify team
    this.notifyTeamOfCompletion({
      teamId: screening.teamId,
      candidateName: screening.candidateName,
      candidateEmail: screening.candidateEmail,
      blueprint: screening.blueprint,
    });

    return updated;
  }

  /**
   * Calculate a quick quiz score based on MCQ correct answers.
   * Returns 0-100 score.
   */
  private calculateQuizScore(interviewData: object): number {
    try {
      const data = interviewData as { responses?: Array<{ questions?: Array<{ type?: string; correct?: boolean }> }> };
      if (!data.responses) return 0;

      let totalMcq = 0;
      let correctMcq = 0;
      for (const phase of data.responses) {
        for (const q of phase.questions ?? []) {
          if (q.type === 'mcq') {
            totalMcq++;
            if (q.correct) correctMcq++;
          }
        }
      }

      return totalMcq > 0 ? Math.round((correctMcq / totalMcq) * 100) : 50;
    } catch {
      return 50;
    }
  }

  // ─── Live Chat Screening ─────────────────────────────────────

  async getChatScreening(token: string) {
    const screening = await this.prisma.candidateScreening.findUnique({
      where: { interviewToken: token },
      include: { blueprint: { select: { chatSystemPrompt: true, screeningMode: true, role: true, industry: true, level: true, scoringCriteria: true, redFlags: true, focusAreas: true } } },
    });
    if (!screening) throw new NotFoundException('Interview not found');
    if (screening.expiresAt && screening.expiresAt < new Date()) {
      throw new ForbiddenException('Interview link has expired');
    }
    if (!screening.blueprint.chatSystemPrompt) {
      throw new ForbiddenException('This screening does not support live chat mode');
    }
    return screening;
  }

  async *streamChatMessage(token: string, message: string): AsyncGenerator<{ type: string; text?: string; usage?: object }> {
    const screening = await this.getChatScreening(token);

    // Build conversation history from stored transcript
    const transcript = (screening.chatTranscript as Array<{ role: string; content: string }>) || [];
    const messages = [
      ...transcript.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
      { role: 'user' as const, content: message },
    ];

    // Stream AI response
    let fullResponse = '';
    const stream = this.aiService.streamWithCustomPrompt(screening.blueprint.chatSystemPrompt!, messages);

    for await (const event of stream) {
      if (event.type === 'chunk') {
        fullResponse += event.text;
        yield { type: 'chunk', text: event.text };
      } else if (event.type === 'usage') {
        // Deduct credits from the blueprint creator (team pays, not candidate)
        const bp = await this.prisma.interviewBlueprint.findUnique({
          where: { id: screening.blueprintId },
          select: { createdBy: true },
        });
        if (bp && event.usage) {
          const usage = event.usage as { creditsUsed: number; inputTokens: number; outputTokens: number; model: string; creditMultiplier: number };
          await this.creditsService.deductCredits(bp.createdBy, usage.creditsUsed, {
            feature: 'screening_chat', inputTokens: usage.inputTokens, outputTokens: usage.outputTokens, model: usage.model, creditMultiplier: usage.creditMultiplier,
          });
        }
        yield { type: 'usage', usage: event.usage };
      }
    }

    // Persist the updated transcript
    const updatedTranscript = [
      ...transcript,
      { role: 'user', content: message },
      { role: 'assistant', content: fullResponse },
    ];

    await this.prisma.candidateScreening.update({
      where: { id: screening.id },
      data: {
        chatTranscript: updatedTranscript,
        status: screening.status === ScreeningStatus.INVITED ? ScreeningStatus.CHAT_IN_PROGRESS : screening.status,
        startedAt: screening.startedAt ?? new Date(),
      },
    });
  }

  async completeChatInterview(token: string) {
    const screening = await this.prisma.candidateScreening.findUnique({
      where: { interviewToken: token },
      include: { blueprint: { include: { pipelineConfig: true } } },
    });
    if (!screening) throw new NotFoundException('Interview not found');

    const updated = await this.prisma.candidateScreening.update({
      where: { id: screening.id },
      data: { status: ScreeningStatus.COMPLETED, completedAt: new Date() },
    });

    // Auto-score the chat transcript
    if (screening.blueprint.pipelineConfig?.autoScore && screening.chatTranscript) {
      this.autoScoreChatCandidate(screening.id, screening.blueprint).catch((err) => {
        this.logger.warn(`Auto-score chat failed for candidate ${screening.id}: ${err}`);
      });
    }

    // Notify team
    this.notifyTeamOfCompletion({
      teamId: screening.teamId,
      candidateName: screening.candidateName,
      candidateEmail: screening.candidateEmail,
      blueprint: screening.blueprint,
    });

    return updated;
  }

  private async autoScoreChatCandidate(candidateId: string, blueprint: { id: string; industry: string; role: string; level: string; scoringCriteria: unknown; redFlags: unknown; createdBy: string }) {
    const candidate = await this.prisma.candidateScreening.findUnique({ where: { id: candidateId } });
    if (!candidate?.chatTranscript) return;

    const standards = toStandardsLite(await this.prisma.companyStandards.findUnique({ where: { teamId: candidate.teamId } }));
    const transcript = candidate.chatTranscript as Array<{ role: string; content: string }>;
    const prompt = buildChatScoringPrompt(transcript, {
      industry: blueprint.industry,
      role: blueprint.role,
      level: blueprint.level,
      scoringCriteria: blueprint.scoringCriteria as object,
      redFlags: blueprint.redFlags,
    }, standards);

    await this.creditsService.checkBalance(blueprint.createdBy);
    const { text, usage } = await this.aiService.generateText(prompt, { maxTokens: 2000 });

    if (usage) {
      await this.creditsService.deductCredits(blueprint.createdBy, usage.creditsUsed, {
        feature: 'screening_chat_score', inputTokens: usage.inputTokens, outputTokens: usage.outputTokens, model: usage.model, creditMultiplier: usage.creditMultiplier,
      });
    }

    let result: { overallScore?: number; recommendation?: string; [key: string]: unknown } = {};
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      result = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      this.logger.warn(`Failed to parse chat scoring result for candidate ${candidateId}`);
      return;
    }

    await this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: {
        status: ScreeningStatus.SCORED,
        overallScore: result.overallScore ?? null,
        report: result as object,
        recommendation: result.recommendation ?? null,
      },
    });

    // Run post-interview automation
    await this.runPostInterviewAutomation(candidateId);
  }

  // ─── Pipeline Config ─────────────────────────────────────────

  async createOrUpdatePipelineConfig(userId: string, teamId: string, blueprintId: string, dto: UpdatePipelineConfigDto) {
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({
      where: { id: blueprintId, teamId },
    });
    if (!blueprint) throw new NotFoundException('Blueprint not found');

    return this.prisma.pipelineConfig.upsert({
      where: { blueprintId },
      create: { blueprintId, ...dto },
      update: dto,
    });
  }

  async getPipelineConfig(userId: string, teamId: string, blueprintId: string) {
    await this.ensureTeamMember(userId, teamId);
    return this.prisma.pipelineConfig.findUnique({ where: { blueprintId } });
  }

  // ─── Company Standards ───────────────────────────────────────

  async getCompanyStandards(userId: string, teamId: string) {
    await this.ensureTeamMember(userId, teamId);
    return this.prisma.companyStandards.findUnique({ where: { teamId } });
  }

  async updateCompanyStandards(userId: string, teamId: string, dto: UpdateCompanyStandardsDto) {
    await this.ensureTeamMember(userId, teamId);
    return this.prisma.companyStandards.upsert({
      where: { teamId },
      create: { teamId, ...dto },
      update: dto,
    });
  }

  async generateCompanyStandards(userId: string, teamId: string, dto: GenerateStandardsDto) {
    await this.planLimitService.checkFeatureAccess(userId, 'candidateScreening');
    await this.ensureTeamMember(userId, teamId);

    const prompt = buildCompanyStandardsPrompt(dto);
    const { text, usage } = await this.aiService.generateText(prompt, { maxTokens: 1500 });

    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'screening_standards', inputTokens: usage.inputTokens, outputTokens: usage.outputTokens, model: usage.model, creditMultiplier: usage.creditMultiplier,
      });
    }

    let standards: Record<string, unknown> = {};
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      standards = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      standards = {};
    }

    return this.prisma.companyStandards.upsert({
      where: { teamId },
      create: {
        teamId,
        companyName: dto.companyName,
        companyDescription: dto.companyDescription,
        cultureValues: (standards.cultureValues as string[]) ?? [],
        techStack: (standards.techStack as string[]) ?? dto.primaryTech ?? [],
        mustHaveSkills: (standards.mustHaveSkills as string[]) ?? [],
        niceToHaveSkills: (standards.niceToHaveSkills as string[]) ?? [],
        experienceRange: (standards.experienceRange as string) ?? null,
        educationPreference: (standards.educationPreference as string) ?? null,
        workStyle: (standards.workStyle as string) ?? null,
        aiGenerated: true,
        questionnaireData: dto as object,
      },
      update: {
        companyName: dto.companyName,
        companyDescription: dto.companyDescription,
        cultureValues: (standards.cultureValues as string[]) ?? [],
        techStack: (standards.techStack as string[]) ?? dto.primaryTech ?? [],
        mustHaveSkills: (standards.mustHaveSkills as string[]) ?? [],
        niceToHaveSkills: (standards.niceToHaveSkills as string[]) ?? [],
        experienceRange: (standards.experienceRange as string) ?? null,
        educationPreference: (standards.educationPreference as string) ?? null,
        workStyle: (standards.workStyle as string) ?? null,
        aiGenerated: true,
        questionnaireData: dto as object,
      },
    });
  }

  // ─── Screening Batches ──────────────────────────────────────

  async createBatch(userId: string, teamId: string, dto: CreateBatchDto) {
    await this.planLimitService.checkFeatureAccess(userId, 'candidateScreening');
    await this.ensureTeamMember(userId, teamId);

    const blueprint = await this.prisma.interviewBlueprint.findFirst({
      where: { id: dto.blueprintId, teamId },
    });
    if (!blueprint) throw new NotFoundException('Blueprint not found');

    return this.prisma.screeningBatch.create({
      data: {
        teamId,
        blueprintId: dto.blueprintId,
        title: dto.title,
        deadline: dto.deadline ? new Date(dto.deadline) : null,
        createdBy: userId,
      },
    });
  }

  async listBatches(userId: string, teamId: string) {
    await this.ensureTeamMember(userId, teamId);
    return this.prisma.screeningBatch.findMany({
      where: { teamId },
      include: {
        blueprint: { select: { title: true, role: true, industry: true } },
        _count: { select: { candidates: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getBatch(userId: string, teamId: string, batchId: string) {
    await this.ensureTeamMember(userId, teamId);
    const batch = await this.prisma.screeningBatch.findFirst({
      where: { id: batchId, teamId },
      include: {
        blueprint: { include: { pipelineConfig: true } },
        candidates: {
          include: { blueprint: { select: { title: true, role: true, industry: true } } },
          orderBy: { cvFitScore: 'desc' },
        },
      },
    });
    if (!batch) throw new NotFoundException('Batch not found');
    return batch;
  }

  async addBatchCandidates(userId: string, teamId: string, batchId: string, dto: AddBatchCandidatesDto) {
    await this.planLimitService.checkFeatureAccess(userId, 'candidateScreening');
    await this.ensureTeamMember(userId, teamId);

    const batch = await this.prisma.screeningBatch.findFirst({
      where: { id: batchId, teamId },
      include: { blueprint: { include: { steps: { where: { isActive: true }, orderBy: { order: 'asc' } } } } },
    });
    if (!batch) throw new NotFoundException('Batch not found');

    // Load company standards for enhanced CV analysis
    const standards = await this.prisma.companyStandards.findUnique({ where: { teamId } });

    const initialStepResults = batch.blueprint.steps.map((s) => ({
      stepId: s.id,
      name: s.name,
      type: s.type,
      status: 'NOT_STARTED' as const,
      score: null as number | null,
      submittedAt: null as string | null,
      submission: null as unknown,
      analysis: null as unknown,
    }));

    const created: Awaited<ReturnType<typeof this.prisma.candidateScreening.create>>[] = [];
    for (const cand of dto.candidates) {
      const candidate = await this.prisma.candidateScreening.create({
        data: {
          teamId,
          blueprintId: batch.blueprintId,
          batchId,
          candidateName: cand.candidateName,
          candidateEmail: cand.candidateEmail,
          cvUrl: cand.cvUrl,
          stepResults: initialStepResults.length > 0 ? (initialStepResults as object) : undefined,
          currentStepIndex: initialStepResults.length > 0 ? 0 : null,
          expiresAt: batch.deadline ?? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
      created.push(candidate);

      // Trigger CV analysis with company standards
      if (cand.cvUrl) {
        this.analyzeCvWithStandards(
          candidate.id, batch.blueprint.industry, batch.blueprint.role, userId, standards,
        ).catch(() => {});
      }
    }

    // Move batch to CV_REVIEW if it was DRAFT
    if (batch.status === BatchStatus.DRAFT) {
      await this.prisma.screeningBatch.update({
        where: { id: batchId },
        data: { status: BatchStatus.CV_REVIEW },
      });
    }

    return created;
  }

  async startBatch(userId: string, teamId: string, batchId: string) {
    await this.ensureTeamMember(userId, teamId);
    const batch = await this.prisma.screeningBatch.findFirst({
      where: { id: batchId, teamId },
      include: {
        blueprint: { include: { pipelineConfig: true } },
        candidates: true,
      },
    });
    if (!batch) throw new NotFoundException('Batch not found');

    const config = batch.blueprint.pipelineConfig;
    const cvThreshold = config?.cvScoreThreshold ?? 60;
    const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:5173';
    const branding = await this.getCompanyBranding(teamId);

    // Process all candidates with CV scores
    for (const cand of batch.candidates) {
      if (cand.status !== ScreeningStatus.PENDING) continue;
      const fitScore = cand.cvFitScore ?? 0;

      if (fitScore >= cvThreshold) {
        // Pass CV - invite to interview
        const interviewLink = `${frontendUrl}/screening/interview/${cand.interviewToken}`;
        await this.mailService.sendScreeningInviteEmail(
          cand.candidateEmail, cand.candidateName, batch.blueprint.role, interviewLink,
          branding.companyName, branding.logoUrl, batch.blueprint.jobDescription,
        ).catch(() => {});
        await this.prisma.candidateScreening.update({
          where: { id: cand.id },
          data: { status: ScreeningStatus.INVITED, invitedAt: new Date() },
        });
      } else if (config?.autoRejectBelowCv) {
        // CV doesn't meet threshold — flip status; email is only sent because the team opted in.
        await this.prisma.candidateScreening.update({
          where: { id: cand.id },
          data: { status: ScreeningStatus.CV_REJECTED, rejectionEmailSentAt: new Date() },
        });
        await this.sendRejectedEmail(cand, batch.blueprint.role).catch(() => {});
      }
    }

    // Move batch to INTERVIEWING
    await this.prisma.screeningBatch.update({
      where: { id: batchId },
      data: { status: BatchStatus.INTERVIEWING },
    });

    return this.getBatch(userId, teamId, batchId);
  }

  async evaluateBatch(userId: string, teamId: string, batchId: string) {
    await this.planLimitService.checkFeatureAccess(userId, 'candidateScreening');
    await this.ensureTeamMember(userId, teamId);

    const batch = await this.prisma.screeningBatch.findFirst({
      where: { id: batchId, teamId },
      include: {
        blueprint: { include: { pipelineConfig: true } },
        candidates: true,
      },
    });
    if (!batch) throw new NotFoundException('Batch not found');

    const config = batch.blueprint.pipelineConfig;
    const interviewThreshold = config?.interviewScoreThreshold ?? 70;

    // Auto-score any COMPLETED candidates that haven't been scored yet
    const toScore = batch.candidates.filter((c) => c.status === ScreeningStatus.COMPLETED);
    for (const cand of toScore) {
      await this.autoScoreCandidate(cand.id, batch.blueprint);
    }

    // Re-fetch to get updated scores
    const updatedBatch = await this.prisma.screeningBatch.findFirst({
      where: { id: batchId },
      include: { candidates: true, blueprint: true },
    });
    if (!updatedBatch) throw new NotFoundException('Batch not found');

    // Evaluate all scored candidates. Status flips happen automatically; emails fire only if
    // the team has opted in to auto-notify on pass / auto-reject below interview.
    for (const cand of updatedBatch.candidates) {
      if (cand.status !== ScreeningStatus.SCORED) continue;
      const score = cand.overallScore ?? 0;

      if (score >= interviewThreshold) {
        const passedData: { status: ScreeningStatus; acceptanceEmailSentAt?: Date } = { status: ScreeningStatus.PASSED };
        if (config?.autoNotifyOnPass) {
          await this.sendPassedEmail(cand, updatedBatch.blueprint.role).catch(() => {});
          passedData.acceptanceEmailSentAt = new Date();
        }
        await this.prisma.candidateScreening.update({ where: { id: cand.id }, data: passedData });
      } else if (config?.autoRejectBelowInterview) {
        await this.prisma.candidateScreening.update({
          where: { id: cand.id },
          data: { status: ScreeningStatus.REJECTED, rejectionEmailSentAt: new Date() },
        });
        await this.sendRejectedEmail(cand, updatedBatch.blueprint.role).catch(() => {});
      }
    }

    // Mark batch as completed
    await this.prisma.screeningBatch.update({
      where: { id: batchId },
      data: { status: BatchStatus.COMPLETED, evaluatedAt: new Date() },
    });

    return this.getBatch(userId, teamId, batchId);
  }

  // Enhanced CV analysis with company standards
  private async analyzeCvWithStandards(
    candidateId: string, industry: string, role: string, userId: string,
    standards: CompanyStandards | null,
  ) {
    const candidate = await this.prisma.candidateScreening.findUnique({
      where: { id: candidateId },
    });
    if (!candidate?.cvUrl) return;

    let document: { base64: string; mediaType: string };
    try {
      document = await this.uploadService.getFileAsBase64(candidate.cvUrl);
    } catch (err) {
      this.logger.warn(`Failed to fetch CV for candidate ${candidateId}: ${err}`);
      return;
    }

    const prompt = buildCvAnalysisWithStandardsPrompt(industry, role, toStandardsLite(standards));

    const { text, usage } = await this.aiService.generateTextWithDocument(prompt, document, { maxTokens: 1500 });

    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'screening_cv_analysis', sessionId: candidateId, inputTokens: usage.inputTokens, outputTokens: usage.outputTokens, model: usage.model, creditMultiplier: usage.creditMultiplier,
      });
    }

    let analysis: { fitScore?: number; strengths?: string[]; concerns?: string[]; summary?: string } = {};
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      analysis = { fitScore: 0, summary: 'Could not analyze CV' };
    }

    await this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: {
        cvAnalysis: analysis as object,
        cvFitScore: analysis.fitScore ?? null,
      },
    });

    this.logger.log(`CV analyzed (with standards) for candidate ${candidateId}: fitScore=${analysis.fitScore}`);

    await this.runPostCvAutomation(candidateId);
  }

  // ─── Manual Actions ─────────────────────────────────────────

  /**
   * Advance a candidate's pipeline status. Status changes ONLY — no email side effects.
   * Companies send acceptance/rejection emails via the dedicated email endpoints below.
   */
  async promoteCandidate(userId: string, teamId: string, candidateId: string, notes?: string) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);
    const newStatus = this.getPromotionStatus(candidate.status as ScreeningStatus);
    if (newStatus === candidate.status) return candidate;

    return this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: { status: newStatus, ...(notes && { teamNotes: notes }) },
      include: { blueprint: { select: { title: true, role: true, industry: true } } },
    });
  }

  /**
   * Mark a candidate as rejected. Status only — email is a separate explicit action.
   */
  async rejectCandidate(userId: string, teamId: string, candidateId: string, notes?: string) {
    await this.getCandidate(userId, teamId, candidateId);

    return this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: {
        status: ScreeningStatus.REJECTED,
        teamDecision: 'REJECTED',
        ...(notes && { teamNotes: notes }),
      },
      include: { blueprint: { select: { title: true, role: true, industry: true } } },
    });
  }

  // ─── Manual Emails (Phase 3) ────────────────────────────────

  async sendAcceptanceEmail(userId: string, teamId: string, candidateId: string, customMessage?: string) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);
    const branding = await this.getCompanyBranding(teamId);
    await this.mailService.sendScreeningPassedEmail(
      candidate.candidateEmail, candidate.candidateName, candidate.blueprint.role,
      branding.companyName, branding.logoUrl, customMessage,
    );
    return this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: { acceptanceEmailSentAt: new Date() },
    });
  }

  async sendRejectionEmail(userId: string, teamId: string, candidateId: string, customMessage?: string) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);
    const branding = await this.getCompanyBranding(teamId);
    await this.mailService.sendScreeningRejectedEmail(
      candidate.candidateEmail, candidate.candidateName, candidate.blueprint.role,
      branding.companyName, branding.logoUrl, customMessage,
    );
    return this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: { rejectionEmailSentAt: new Date() },
    });
  }

  // ─── Automation Helpers ─────────────────────────────────────

  private async runPostCvAutomation(candidateId: string) {
    const candidate = await this.prisma.candidateScreening.findUnique({
      where: { id: candidateId },
      include: { blueprint: { include: { pipelineConfig: true } } },
    });
    if (!candidate || !candidate.blueprint.pipelineConfig) return;

    const config = candidate.blueprint.pipelineConfig;
    const fitScore = candidate.cvFitScore ?? 0;

    if (config.autoRejectBelowCv && fitScore < config.cvScoreThreshold) {
      await this.prisma.candidateScreening.update({
        where: { id: candidateId },
        data: { status: ScreeningStatus.CV_REJECTED, rejectionEmailSentAt: new Date() },
      });
      await this.sendRejectedEmail(candidate, candidate.blueprint.role).catch(() => {});
      this.logger.log(`Auto-rejected candidate ${candidateId}: cvFitScore=${fitScore} < threshold=${config.cvScoreThreshold}`);
      return;
    }

    if (config.autoInvite && fitScore >= config.cvScoreThreshold) {
      const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:5173';
      const interviewLink = `${frontendUrl}/screening/interview/${candidate.interviewToken}`;
      const branding = await this.getCompanyBranding(candidate.teamId);
      await this.mailService.sendScreeningInviteEmail(
        candidate.candidateEmail, candidate.candidateName, candidate.blueprint.role, interviewLink,
        branding.companyName, branding.logoUrl, candidate.blueprint.jobDescription,
      ).catch(() => {});
      await this.prisma.candidateScreening.update({
        where: { id: candidateId },
        data: { status: ScreeningStatus.INVITED, invitedAt: new Date() },
      });
      this.logger.log(`Auto-invited candidate ${candidateId}: cvFitScore=${fitScore} >= threshold=${config.cvScoreThreshold}`);
    }
  }

  private async autoScoreCandidate(candidateId: string, blueprint: { createdBy: string; industry: string; role: string; scoringCriteria: unknown }) {
    const candidate = await this.prisma.candidateScreening.findUnique({ where: { id: candidateId } });
    if (!candidate?.interviewData) return;
    if (candidate.overallScore !== null) return; // already scored — skip re-scoring

    const standards = toStandardsLite(await this.prisma.companyStandards.findUnique({ where: { teamId: candidate.teamId } }));
    const prompt = buildScoringPrompt(
      candidate.interviewData as object,
      {
        industry: blueprint.industry,
        role: blueprint.role,
        scoringCriteria: (blueprint.scoringCriteria as object) ?? {},
      },
      standards,
    );

    const { text, usage } = await this.aiService.generateText(prompt, { maxTokens: 2000 });

    // Deduct credits from blueprint creator
    if (usage) {
      await this.creditsService.deductCredits(blueprint.createdBy, usage.creditsUsed, {
        feature: 'screening_auto_score', sessionId: candidateId,
        inputTokens: usage.inputTokens, outputTokens: usage.outputTokens,
        model: usage.model, creditMultiplier: usage.creditMultiplier,
      });
    }

    let report: { overallScore?: number; recommendation?: string } = {};
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      report = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      report = { overallScore: 0 };
    }

    await this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: {
        status: ScreeningStatus.SCORED,
        overallScore: (report.overallScore as number) ?? 0,
        report,
        recommendation: report.recommendation ?? 'MAYBE',
      },
    });

    this.logger.log(`Auto-scored candidate ${candidateId}: score=${report.overallScore}`);

    // Run post-interview automation (auto-pass or auto-reject)
    await this.runPostInterviewAutomation(candidateId);
  }

  private async runPostInterviewAutomation(candidateId: string) {
    const candidate = await this.prisma.candidateScreening.findUnique({
      where: { id: candidateId },
      include: { blueprint: { include: { pipelineConfig: true } } },
    });
    if (!candidate || !candidate.blueprint.pipelineConfig) return;

    const config = candidate.blueprint.pipelineConfig;
    const score = candidate.overallScore ?? 0;

    if (score >= config.interviewScoreThreshold) {
      // Status flips automatically. Email only goes out if the team opted in to auto-notify.
      const data: { status: ScreeningStatus; acceptanceEmailSentAt?: Date } = { status: ScreeningStatus.PASSED };
      if (config.autoNotifyOnPass) {
        await this.sendPassedEmail(candidate, candidate.blueprint.role).catch(() => {});
        data.acceptanceEmailSentAt = new Date();
      }
      await this.prisma.candidateScreening.update({ where: { id: candidateId }, data });
      this.logger.log(`Auto-passed candidate ${candidateId}: score=${score} >= threshold=${config.interviewScoreThreshold}`);
    } else if (config.autoRejectBelowInterview) {
      await this.prisma.candidateScreening.update({
        where: { id: candidateId },
        data: { status: ScreeningStatus.REJECTED, rejectionEmailSentAt: new Date() },
      });
      await this.sendRejectedEmail(candidate, candidate.blueprint.role).catch(() => {});
      this.logger.log(`Auto-rejected candidate ${candidateId}: score=${score} < threshold=${config.interviewScoreThreshold}`);
    }
  }

  private getPromotionStatus(currentStatus: ScreeningStatus): ScreeningStatus {
    const map: Partial<Record<ScreeningStatus, ScreeningStatus>> = {
      PENDING: ScreeningStatus.INVITED,
      COMPLETED: ScreeningStatus.SCORED,
      SCORED: ScreeningStatus.PASSED,
      PASSED: ScreeningStatus.HUMAN_REVIEW,
      HUMAN_REVIEW: ScreeningStatus.HIRED,
    };
    return map[currentStatus] || currentStatus;
  }

  // ─── Helpers ──────────────────────────────────────────────────

  private async ensureTeamMember(userId: string, teamId: string) {
    const member = await this.prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId } },
    });
    if (!member) throw new ForbiddenException('Not a member of this team');
  }

  /**
   * Resolve company branding for emails: prefer CompanyStandards, fall back to Team fields.
   */
  private async getCompanyBranding(teamId: string): Promise<CompanyBranding> {
    const [team, standards] = await Promise.all([
      this.prisma.team.findUnique({ where: { id: teamId }, select: { name: true, logoUrl: true } }),
      this.prisma.companyStandards.findUnique({ where: { teamId }, select: { companyName: true, logoUrl: true } }),
    ]);
    return {
      companyName: standards?.companyName || team?.name || '',
      logoUrl: standards?.logoUrl || team?.logoUrl || null,
    };
  }

  private async sendPassedEmail(screening: { candidateEmail: string; candidateName: string; teamId: string }, role: string) {
    const branding = await this.getCompanyBranding(screening.teamId);
    await this.mailService.sendScreeningPassedEmail(
      screening.candidateEmail, screening.candidateName, role, branding.companyName, branding.logoUrl,
    );
  }

  private async sendRejectedEmail(screening: { candidateEmail: string; candidateName: string; teamId: string }, role: string) {
    const branding = await this.getCompanyBranding(screening.teamId);
    await this.mailService.sendScreeningRejectedEmail(
      screening.candidateEmail, screening.candidateName, role, branding.companyName, branding.logoUrl,
    );
  }

  /** Notify team members that a candidate has completed their interview. */
  private async notifyTeamOfCompletion(screening: {
    teamId: string;
    candidateName: string;
    candidateEmail: string;
    blueprint: { role: string; industry: string };
  }) {
    try {
      const members = await this.prisma.teamMember.findMany({
        where: { teamId: screening.teamId },
        include: { user: { select: { email: true } } },
      });
      const emails = members.map((m) => m.user.email).filter(Boolean);
      if (emails.length === 0) return;

      const frontendUrl = this.configService.get('FRONTEND_URL', 'http://localhost:5173');
      const dashboardUrl = `${frontendUrl}/enterprise/screening`;

      await this.mailService.sendScreeningCompletedNotification(emails, {
        candidateName: screening.candidateName,
        candidateEmail: screening.candidateEmail,
        role: screening.blueprint.role,
        industry: screening.blueprint.industry,
        dashboardUrl,
      });
    } catch (err) {
      this.logger.warn(`Failed to send completion notification for ${screening.candidateName}: ${err}`);
    }
  }

  // ─── Blueprint Steps (Phase 5) ─────────────────────────────

  async listBlueprintSteps(userId: string, teamId: string, blueprintId: string) {
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({ where: { id: blueprintId, teamId } });
    if (!blueprint) throw new NotFoundException('Blueprint not found');
    return this.prisma.blueprintStep.findMany({
      where: { blueprintId, isActive: true },
      orderBy: { order: 'asc' },
    });
  }

  async createBlueprintStep(userId: string, teamId: string, blueprintId: string, dto: CreateBlueprintStepDto) {
    await this.planLimitService.checkFeatureAccess(userId, 'candidateScreening');
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({ where: { id: blueprintId, teamId } });
    if (!blueprint) throw new NotFoundException('Blueprint not found');

    return this.prisma.blueprintStep.create({
      data: {
        blueprintId,
        name: dto.name,
        type: dto.type as StepType,
        order: dto.order,
        durationMinutes: dto.durationMinutes ?? 10,
        companyRequirements: dto.companyRequirements ?? null,
      },
    });
  }

  async updateBlueprintStep(userId: string, teamId: string, blueprintId: string, stepId: string, dto: UpdateBlueprintStepDto) {
    await this.ensureTeamMember(userId, teamId);
    const step = await this.prisma.blueprintStep.findFirst({
      where: { id: stepId, blueprint: { id: blueprintId, teamId } },
    });
    if (!step) throw new NotFoundException('Step not found');
    return this.prisma.blueprintStep.update({
      where: { id: stepId },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.type !== undefined && { type: dto.type as StepType }),
        ...(dto.order !== undefined && { order: dto.order }),
        ...(dto.durationMinutes !== undefined && { durationMinutes: dto.durationMinutes }),
        ...(dto.companyRequirements !== undefined && { companyRequirements: dto.companyRequirements }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });
  }

  async deleteBlueprintStep(userId: string, teamId: string, blueprintId: string, stepId: string) {
    await this.ensureTeamMember(userId, teamId);
    const step = await this.prisma.blueprintStep.findFirst({
      where: { id: stepId, blueprint: { id: blueprintId, teamId } },
    });
    if (!step) throw new NotFoundException('Step not found');
    await this.prisma.blueprintStep.delete({ where: { id: stepId } });
    return { ok: true };
  }

  async reorderBlueprintSteps(userId: string, teamId: string, blueprintId: string, dto: ReorderStepsDto) {
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({ where: { id: blueprintId, teamId } });
    if (!blueprint) throw new NotFoundException('Blueprint not found');

    await this.prisma.$transaction(
      dto.orderedIds.map((id, idx) =>
        this.prisma.blueprintStep.update({ where: { id }, data: { order: idx } }),
      ),
    );
    return this.listBlueprintSteps(userId, teamId, blueprintId);
  }

  /**
   * Refine a step's company-written requirements with a step-type-specialized AI generator.
   * Persists three layered artefacts:
   *   - aiRefinedRequirements: polished candidate-facing description
   *   - generatedContent:      the executable thing the candidate sees (quiz Qs, coding task, chat plan, …)
   *   - aiAppendedContent:     objectives + scoring criteria + red flags + duration suggestion
   * The company's raw `companyRequirements` is preserved unchanged.
   */
  async refineBlueprintStep(userId: string, teamId: string, blueprintId: string, stepId: string) {
    await this.planLimitService.checkFeatureAccess(userId, 'candidateScreening');
    await this.ensureTeamMember(userId, teamId);

    const step = await this.prisma.blueprintStep.findFirst({
      where: { id: stepId, blueprint: { id: blueprintId, teamId } },
      include: { blueprint: true },
    });
    if (!step) throw new NotFoundException('Step not found');

    const standards = toStandardsLite(await this.prisma.companyStandards.findUnique({ where: { teamId } }));
    const prompt = buildStepGenerationPrompt({
      step: { name: step.name, type: step.type, companyRequirements: step.companyRequirements, durationMinutes: step.durationMinutes },
      blueprint: { industry: step.blueprint.industry, role: step.blueprint.role, level: step.blueprint.level },
      standards,
    });

    // Coding tasks and document-review docs need more tokens than quizzes.
    const maxTokens = step.type === 'CODING' || step.type === 'DOCUMENT_REVIEW' ? 4000 : 3500;
    const { text, usage } = await this.aiService.generateText(prompt, { maxTokens });
    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'screening_step_refine', sessionId: stepId,
        inputTokens: usage.inputTokens, outputTokens: usage.outputTokens,
        model: usage.model, creditMultiplier: usage.creditMultiplier,
      });
    }

    let parsed: {
      refinedRequirements?: string;
      generatedContent?: unknown;
      appended?: { durationSuggestion?: number; [k: string]: unknown };
    } = {};
    let parseError: string | null = null;
    try {
      // Strip markdown code fences (```json ... ``` or ``` ... ```) before extracting JSON.
      const fenceStripped = text.replace(/```(?:json)?\s*/gi, '').replace(/```/g, '');
      const jsonMatch = fenceStripped.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        parseError = 'AI response did not contain a JSON object';
      } else {
        parsed = JSON.parse(jsonMatch[0]);
      }
    } catch (err) {
      parseError = (err as Error).message;
    }

    const hasUsefulContent =
      typeof parsed.refinedRequirements === 'string' ||
      (parsed.generatedContent && typeof parsed.generatedContent === 'object') ||
      (parsed.appended && typeof parsed.appended === 'object');

    if (parseError || !hasUsefulContent) {
      this.logger.error(
        `Step refinement failed for step ${stepId} (type=${step.type}). ` +
        `Parse error: ${parseError ?? 'no usable fields'}. ` +
        `Raw AI text (first 500 chars): ${text.slice(0, 500)}`,
      );
      throw new BadGatewayException(
        'AI returned an unparseable response. Please try again — if it keeps failing, write more specific requirements in the textarea above.',
      );
    }

    const data: {
      aiRefinedRequirements: string | null;
      aiAppendedContent?: object;
      generatedContent?: object;
      durationMinutes?: number;
    } = { aiRefinedRequirements: parsed.refinedRequirements ?? null };
    if (parsed.appended && typeof parsed.appended === 'object') data.aiAppendedContent = parsed.appended as object;
    if (parsed.generatedContent && typeof parsed.generatedContent === 'object') data.generatedContent = parsed.generatedContent as object;
    if (parsed.appended?.durationSuggestion) data.durationMinutes = parsed.appended.durationSuggestion;

    return this.prisma.blueprintStep.update({ where: { id: stepId }, data });
  }

  /**
   * Manually edit the AI-generated content for a step (so the company can tweak the
   * coding problem, change a quiz question, edit the chat persona, etc., before sending).
   */
  async updateBlueprintStepContent(
    userId: string,
    teamId: string,
    blueprintId: string,
    stepId: string,
    patch: { generatedContent?: unknown; aiRefinedRequirements?: string | null; aiAppendedContent?: unknown },
  ) {
    await this.ensureTeamMember(userId, teamId);
    const step = await this.prisma.blueprintStep.findFirst({
      where: { id: stepId, blueprint: { id: blueprintId, teamId } },
    });
    if (!step) throw new NotFoundException('Step not found');

    return this.prisma.blueprintStep.update({
      where: { id: stepId },
      data: {
        ...(patch.aiRefinedRequirements !== undefined && { aiRefinedRequirements: patch.aiRefinedRequirements }),
        ...(patch.generatedContent !== undefined && { generatedContent: patch.generatedContent as object }),
        ...(patch.aiAppendedContent !== undefined && { aiAppendedContent: patch.aiAppendedContent as object }),
      },
    });
  }

  // ─── Per-candidate full report (Phase 6) ───────────────────────

  async getFullReport(userId: string, teamId: string, candidateId: string) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);
    const steps = await this.prisma.blueprintStep.findMany({
      where: { blueprintId: candidate.blueprintId, isActive: true },
      orderBy: { order: 'asc' },
      select: { id: true, name: true, type: true, order: true, durationMinutes: true },
    });

    return {
      candidate,
      cvAnalysis: candidate.cvAnalysis,
      cvFitScore: candidate.cvFitScore,
      stepResults: candidate.stepResults,
      currentStepIndex: candidate.currentStepIndex,
      steps,
      overallScore: candidate.overallScore,
      report: candidate.report,
      recommendation: candidate.recommendation,
      acceptanceEmailSentAt: candidate.acceptanceEmailSentAt,
      rejectionEmailSentAt: candidate.rejectionEmailSentAt,
      invitedAt: candidate.invitedAt,
      completedAt: candidate.completedAt,
    };
  }

  /**
   * Persist a candidate's submission for a single step and run AI scoring for that step.
   * Public entry point: candidate calls this via the interview runtime.
   */
  async submitStepResult(token: string, stepId: string, submission: unknown) {
    const screening = await this.prisma.candidateScreening.findUnique({
      where: { interviewToken: token },
      include: { blueprint: true },
    });
    if (!screening) throw new NotFoundException('Interview not found');
    if (screening.expiresAt && screening.expiresAt < new Date()) {
      throw new ForbiddenException('Interview link has expired');
    }
    const step = await this.prisma.blueprintStep.findFirst({
      where: { id: stepId, blueprintId: screening.blueprintId, isActive: true },
    });
    if (!step) throw new NotFoundException('Step not found for this interview');

    const results = (Array.isArray(screening.stepResults) ? screening.stepResults : []) as Array<{
      stepId: string; status: string; score?: number | null; submittedAt?: string | null;
      submission?: unknown; analysis?: unknown; name?: string; type?: string;
    }>;
    const idx = results.findIndex((r) => r.stepId === stepId);
    if (idx === -1) {
      results.push({ stepId, status: 'IN_PROGRESS', name: step.name, type: step.type });
    }

    // Score this step using the step-type-specialised reviewer persona.
    const standards = toStandardsLite(await this.prisma.companyStandards.findUnique({ where: { teamId: screening.teamId } }));
    const prompt = buildStepReviewerPrompt({
      step: {
        name: step.name, type: step.type,
        aiRefinedRequirements: step.aiRefinedRequirements,
        aiAppendedContent: step.aiAppendedContent,
        generatedContent: step.generatedContent,
      },
      submission,
      blueprint: { industry: screening.blueprint.industry, role: screening.blueprint.role, level: screening.blueprint.level },
      standards,
    });

    // Coding/document-review submissions can be long; budget more output tokens.
    const reviewMaxTokens = step.type === 'CODING' || step.type === 'DOCUMENT_REVIEW' ? 2500 : 1500;
    const { text, usage } = await this.aiService.generateText(prompt, { maxTokens: reviewMaxTokens });
    if (usage) {
      await this.creditsService.deductCredits(screening.blueprint.createdBy, usage.creditsUsed, {
        feature: 'screening_step_score', sessionId: screening.id,
        inputTokens: usage.inputTokens, outputTokens: usage.outputTokens,
        model: usage.model, creditMultiplier: usage.creditMultiplier,
      });
    }

    let stepAnalysis: { score?: number; summary?: string } = {};
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      stepAnalysis = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      stepAnalysis = {};
    }

    const targetIdx = idx === -1 ? results.length - 1 : idx;
    results[targetIdx] = {
      ...results[targetIdx],
      status: 'COMPLETED',
      submission,
      submittedAt: new Date().toISOString(),
      score: stepAnalysis.score ?? null,
      analysis: stepAnalysis,
    };

    // Compute next step index — first NOT_STARTED entry, else null.
    const nextIdx = results.findIndex((r) => r.status === 'NOT_STARTED');
    const allDone = results.every((r) => r.status === 'COMPLETED');

    return this.prisma.candidateScreening.update({
      where: { id: screening.id },
      data: {
        stepResults: results as object,
        currentStep: nextIdx >= 0 ? results[nextIdx].stepId : null,
        currentStepIndex: nextIdx >= 0 ? nextIdx : null,
        ...(allDone && { status: ScreeningStatus.COMPLETED, completedAt: new Date() }),
      },
    });
  }

  // ─── Auto-complete stale interviews ─────────────────────────
  @Cron(CronExpression.EVERY_10_MINUTES)
  async handleStaleInterviews() {
    const inProgressStatuses = [ScreeningStatus.IN_PROGRESS, ScreeningStatus.CHAT_IN_PROGRESS];

    const stale = await this.prisma.candidateScreening.findMany({
      where: {
        status: { in: inProgressStatuses },
        startedAt: { not: null },
      },
      include: { blueprint: { select: { phases: true } } },
    });

    for (const screening of stale) {
      const phases = screening.blueprint.phases as Array<{ durationMinutes?: number }> | null;
      const totalMinutes = phases?.reduce((sum, p) => sum + (p.durationMinutes || 10), 0) ?? 30;
      // Grace period: total duration + 10 minutes buffer
      const deadlineMs = screening.startedAt!.getTime() + (totalMinutes + 10) * 60_000;

      if (Date.now() > deadlineMs) {
        await this.prisma.candidateScreening.update({
          where: { id: screening.id },
          data: { status: ScreeningStatus.COMPLETED, completedAt: new Date() },
        });
        this.logger.warn(`Auto-completed stale interview ${screening.id} (started ${screening.startedAt?.toISOString()})`);
      }
    }
  }
}
