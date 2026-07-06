import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  BadGatewayException,
  Logger,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService, CRON_LOCK } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { MailService } from '../mail/mail.service';
import { UploadService } from '../upload/upload.service';
import { runInBackground } from '../common/utils/run-in-background';
import { CodeExecutionService } from '../code-execution/code-execution.service';
import {
  CreateBlueprintDto,
  AddCandidateDto,
  UpdatePipelineConfigDto,
  UpdateCompanyStandardsDto,
  GenerateStandardsDto,
  CreateBatchDto,
  AddBatchCandidatesDto,
  CreateBlueprintStepDto,
  UpdateBlueprintStepDto,
  ReorderStepsDto,
  CreateTrackDto,
  UpdateTrackDto,
  GenerateTrackStandardsDto,
} from './dto/screening.dto';
import {
  buildBlueprintPrompt,
  buildScoringPrompt,
  buildCompanyStandardsPrompt,
  buildTrackStandardsPrompt,
  buildCvAnalysisWithStandardsPrompt,
  buildChatScreeningSystemPrompt,
  buildChatScoringPrompt,
  buildStepGenerationPrompt,
  buildStepAiEditPrompt,
  buildStepReviewerPrompt,
  buildStepSynthesisPrompt,
  buildJobDescriptionPrompt,
  CompanyStandardsLite,
  type StepSynthesisInput,
} from './screening-prompts';
import {
  Industry,
  ScreeningStatus,
  ScreeningMode,
  BatchStatus,
  StepType,
  StepDifficulty,
  CompanyStandards,
  TrackStandards,
} from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { ENGINEERING_TRACK_PRESETS } from './track-presets';
import { buildWizardTargetRegistry } from './wizard-targets';
import type {
  WizardTargetConfig,
  WizardTargetType,
  WizardPatch,
} from './wizard-targets';
import { WizardStreamParser } from './wizard-stream-parser';
import { buildLanguageInstruction } from '../chat/chat.service';

interface CompanyBranding {
  companyName: string;
  logoUrl: string | null;
}

/**
 * Merge company-level standards with a track's per-discipline skills into the
 * flat shape every prompt builder consumes. Either or both can be null.
 */
/**
 * Extract a JSON object from arbitrary AI text. Handles markdown fences,
 * leading/trailing prose, nested braces inside string literals, and prose
 * that itself contains pseudo-JSON like "{ key: value }". Walks every
 * top-level balanced `{...}` candidate, prefers the largest one that parses,
 * and as a last resort attempts to repair a truncated tail by closing
 * dangling strings/braces.
 */
function extractJsonObject(text: string): {
  parsed: Record<string, unknown> | null;
  error: string | null;
} {
  if (!text) return { parsed: null, error: 'Empty AI response' };
  const cleaned = text.replace(/```(?:json)?\s*/gi, '').replace(/```/g, '');

  const candidates: string[] = [];
  let depth = 0;
  let start = -1;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0 && start !== -1) {
        candidates.push(cleaned.slice(start, i + 1));
        start = -1;
      }
    }
  }

  // Prefer the largest balanced candidate that parses — small prose-embedded
  // {...} blocks like "{key: value}" should not shadow the real payload.
  candidates.sort((a, b) => b.length - a.length);
  let lastError: string | null = null;
  for (const slice of candidates) {
    try {
      return {
        parsed: JSON.parse(slice) as Record<string, unknown>,
        error: null,
      };
    } catch (err) {
      lastError = (err as Error).message;
    }
  }

  // Truncation repair: response cut off mid-output → close any open string and
  // remaining braces, drop dangling trailing comma, and try once more.
  if (depth > 0 && start !== -1) {
    let tail = cleaned.slice(start);
    if (inString) tail += '"';
    tail = tail.replace(/,\s*$/, '');
    tail += '}'.repeat(depth);
    try {
      return {
        parsed: JSON.parse(tail) as Record<string, unknown>,
        error: null,
      };
    } catch (err) {
      lastError = (err as Error).message;
    }
  }

  if (lastError) return { parsed: null, error: lastError };
  return {
    parsed: null,
    error:
      depth !== 0
        ? 'Unbalanced braces in AI response'
        : 'No JSON object found in AI response',
  };
}

function toStandardsLite(
  company: CompanyStandards | null,
  track: TrackStandards | null = null,
): CompanyStandardsLite | undefined {
  if (!company && !track) return undefined;
  return {
    cultureValues: company?.cultureValues ?? [],
    techStack: track?.techStack ?? [],
    mustHaveSkills: track?.mustHaveSkills ?? [],
    niceToHaveSkills: track?.niceToHaveSkills ?? [],
    experienceRange: company?.experienceRange ?? undefined,
    educationPreference: company?.educationPreference ?? undefined,
    workStyle: company?.workStyle ?? undefined,
    companyName: company?.companyName ?? undefined,
    companyDescription: company?.companyDescription ?? undefined,
    trackLabel: track?.label ?? undefined,
  };
}

// Wire-format guarantee: array columns are always arrays. Prisma + the schema
// already enforce this at the DB layer, but rows created before a column was
// added (or by a stale client) can leak `undefined`/`null` through and crash
// the frontend. Normalize at every return boundary.
function normalizeCompanyStandards<T extends CompanyStandards | null>(
  row: T,
): T {
  if (!row) return row;
  return { ...row, cultureValues: row.cultureValues ?? [] };
}

function normalizeTrack<T extends TrackStandards | null>(row: T): T {
  if (!row) return row;
  return {
    ...row,
    mustHaveSkills: row.mustHaveSkills ?? [],
    niceToHaveSkills: row.niceToHaveSkills ?? [],
    techStack: row.techStack ?? [],
  };
}

@Injectable()
export class ScreeningService {
  private readonly logger = new Logger(ScreeningService.name);
  private wizardRegistryCache: Record<
    WizardTargetType,
    WizardTargetConfig | undefined
  > | null = null;

  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private creditsService: CreditsService,
    private planLimitService: PlanLimitService,
    private mailService: MailService,
    private uploadService: UploadService,
    private codeExecution: CodeExecutionService,
    private configService: ConfigService,
  ) {}

  private get wizardRegistry(): Record<
    WizardTargetType,
    WizardTargetConfig | undefined
  > {
    if (!this.wizardRegistryCache) {
      this.wizardRegistryCache = buildWizardTargetRegistry(this.prisma);
    }
    return this.wizardRegistryCache;
  }

  // ─── Blueprints ───────────────────────────────────────────────

  async createBlueprint(
    userId: string,
    teamId: string,
    dto: CreateBlueprintDto,
  ) {
    await this.planLimitService.checkFeatureAccess(
      userId,
      'candidateScreening',
    );
    await this.ensureTeamMember(userId, teamId);

    const companyRow = await this.prisma.companyStandards.findUnique({
      where: { teamId },
    });
    const trackRow = await this.resolveTrackForBlueprint(
      teamId,
      dto.trackId,
      dto.trackKey,
    );
    const standards = toStandardsLite(companyRow, trackRow);

    const prompt = buildBlueprintPrompt(
      dto.industry,
      dto.role,
      dto.level,
      standards,
    );
    const { text, usage } = await this.aiService.generateText(prompt, {
      maxTokens: 2000,
    });

    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'screening_blueprint',
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        model: usage.model,
        creditMultiplier: usage.creditMultiplier,
      });
    }

    let aiResult: {
      phases?: unknown;
      scoringCriteria?: unknown;
      redFlags?: unknown;
      focusAreas?: string[];
    } = {};
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      aiResult = jsonMatch ? (JSON.parse(jsonMatch[0]) as typeof aiResult) : {};
    } catch {
      aiResult = {
        phases: [],
        scoringCriteria: {},
        redFlags: [],
        focusAreas: [],
      };
    }

    const mode = (dto.screeningMode as ScreeningMode) || ScreeningMode.QUIZ;
    const focusAreas = aiResult.focusAreas ?? [];
    const scoringCriteria = aiResult.scoringCriteria ?? {};
    const redFlags = (aiResult.redFlags ?? []) as string[];

    // Generate chat system prompt for CHAT or QUIZ_THEN_CHAT modes
    let chatSystemPrompt: string | null = null;
    if (mode === ScreeningMode.CHAT || mode === ScreeningMode.QUIZ_THEN_CHAT) {
      chatSystemPrompt = buildChatScreeningSystemPrompt(
        dto.industry,
        dto.role,
        dto.level,
        focusAreas,
        scoringCriteria,
        redFlags,
        standards,
      );
    }

    return this.prisma.interviewBlueprint.create({
      data: {
        teamId,
        title: dto.title,
        industry: dto.industry as Industry,
        role: dto.role,
        level: dto.level,
        language: dto.language ?? 'en',
        screeningMode: mode,
        phases: aiResult.phases ?? [],
        chatSystemPrompt,
        scoringCriteria,
        redFlags,
        focusAreas,
        createdBy: userId,
        trackId: trackRow?.id ?? null,
      },
    });
  }

  /**
   * Resolve which TrackStandards a blueprint should attach to.
   * Priority: explicit trackId → trackKey lookup (auto-create from preset if missing) → null.
   */
  private assertSendableEmail(
    email: string | null | undefined,
    candidateName?: string | null,
  ): string {
    const trimmed = email?.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      const who = candidateName?.trim() || 'candidate';
      throw new BadRequestException(
        `${who} has no valid email on file. Re-run CV analysis or set the email manually before sending.`,
      );
    }
    return trimmed;
  }

  private async resolveTrackForBlueprint(
    teamId: string,
    trackId?: string,
    trackKey?: string,
  ): Promise<TrackStandards | null> {
    if (trackId) {
      const t = await this.prisma.trackStandards.findUnique({
        where: { id: trackId },
      });
      if (!t || t.teamId !== teamId) {
        throw new NotFoundException('Track not found for this team');
      }
      return t;
    }
    if (trackKey) {
      const existing = await this.prisma.trackStandards.findUnique({
        where: { teamId_key: { teamId, key: trackKey } },
      });
      if (existing) return existing;
      const preset = ENGINEERING_TRACK_PRESETS.find((p) => p.key === trackKey);
      if (preset) {
        return this.prisma.trackStandards.create({
          data: {
            teamId,
            key: preset.key,
            label: preset.label,
            description: preset.description,
            isPreset: true,
          },
        });
      }
    }
    return null;
  }

  /**
   * Load merged standards (company + track) for an existing blueprint.
   * Used by every prompt builder that takes `standards`.
   */
  private async loadStandardsForBlueprint(
    teamId: string,
    trackId: string | null,
  ): Promise<CompanyStandardsLite | undefined> {
    const [company, track] = await Promise.all([
      this.prisma.companyStandards.findUnique({ where: { teamId } }),
      trackId
        ? this.prisma.trackStandards.findUnique({ where: { id: trackId } })
        : Promise.resolve(null),
    ]);
    return toStandardsLite(company, track);
  }

  async listBlueprints(userId: string, teamId: string) {
    await this.ensureTeamMember(userId, teamId);
    return this.prisma.interviewBlueprint.findMany({
      where: { teamId, isActive: true },
      include: { _count: { select: { screenings: true } }, track: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getBlueprint(userId: string, teamId: string, blueprintId: string) {
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({
      where: { id: blueprintId, teamId },
      include: {
        screenings: { orderBy: { createdAt: 'desc' }, take: 20 },
        pipelineConfig: true,
        track: true,
      },
    });
    if (!blueprint) throw new NotFoundException('Blueprint not found');
    return blueprint;
  }

  async deleteBlueprint(userId: string, teamId: string, blueprintId: string) {
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({
      where: { id: blueprintId, teamId },
      select: {
        id: true,
        _count: { select: { batches: true, screenings: true } },
      },
    });
    if (!blueprint) throw new NotFoundException('Blueprint not found');

    const { batches, screenings } = blueprint._count;
    if (batches > 0 || screenings > 0) {
      const parts: string[] = [];
      if (batches > 0)
        parts.push(`${batches} batch${batches === 1 ? '' : 'es'}`);
      if (screenings > 0)
        parts.push(`${screenings} candidate${screenings === 1 ? '' : 's'}`);
      throw new BadRequestException(
        `Cannot delete blueprint while it has ${parts.join(' and ')}. Delete those first.`,
      );
    }

    await this.prisma.interviewBlueprint.delete({ where: { id: blueprintId } });
    return { ok: true };
  }

  // ─── Job Description ───────────────────────────────────────

  /**
   * Generate (or regenerate) the AI job description for a blueprint.
   * Uses CompanyStandards for tech stack / culture / experience grounding.
   * Returns the updated blueprint (with new `jobDescription` markdown).
   */
  async generateJobDescription(
    userId: string,
    teamId: string,
    blueprintId: string,
  ) {
    await this.planLimitService.checkFeatureAccess(
      userId,
      'candidateScreening',
    );
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({
      where: { id: blueprintId, teamId },
    });
    if (!blueprint) throw new NotFoundException('Blueprint not found');

    const standards = await this.loadStandardsForBlueprint(
      teamId,
      blueprint.trackId,
    );
    const prompt = buildJobDescriptionPrompt(
      {
        industry: blueprint.industry,
        role: blueprint.role,
        level: blueprint.level,
        focusAreas: blueprint.focusAreas,
      },
      standards,
    );

    const { text, usage } = await this.aiService.generateText(prompt, {
      maxTokens: 1800,
    });
    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'screening_job_description',
        sessionId: blueprintId,
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        model: usage.model,
        creditMultiplier: usage.creditMultiplier,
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
  async updateJobDescription(
    userId: string,
    teamId: string,
    blueprintId: string,
    jobDescription: string | null,
  ) {
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({
      where: { id: blueprintId, teamId },
    });
    if (!blueprint) throw new NotFoundException('Blueprint not found');

    return this.prisma.interviewBlueprint.update({
      where: { id: blueprintId },
      data: { jobDescription },
    });
  }

  // ─── Candidates ───────────────────────────────────────────────

  async addCandidate(userId: string, teamId: string, dto: AddCandidateDto) {
    await this.planLimitService.checkFeatureAccess(
      userId,
      'candidateScreening',
    );
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({
      where: { id: dto.blueprintId, teamId },
      include: {
        steps: { where: { isActive: true }, orderBy: { order: 'asc' } },
      },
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
        stepResults:
          initialStepResults.length > 0
            ? (initialStepResults as object)
            : undefined,
        currentStepIndex: initialStepResults.length > 0 ? 0 : null,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    // Run CV analysis synchronously so the company sees the score before sending the task.
    // On failure we leave cvFitScore null and surface a flag so the UI can offer retry.
    const standards = await this.loadStandardsForBlueprint(
      teamId,
      blueprint.trackId,
    );
    try {
      await this.analyzeCvWithStandards(
        candidate.id,
        blueprint.industry,
        blueprint.role,
        userId,
        standards,
      );
    } catch (err) {
      this.logger.warn(
        `CV analysis failed during addCandidate ${candidate.id}: ${err}`,
      );
    }

    return this.prisma.candidateScreening.findUnique({
      where: { id: candidate.id },
    });
  }

  async reanalyzeCv(userId: string, teamId: string, candidateId: string) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);
    if (!candidate.cvUrl)
      throw new BadRequestException('Candidate has no CV uploaded');
    const standards = await this.loadStandardsForBlueprint(
      teamId,
      candidate.blueprint.trackId,
    );
    await this.analyzeCvWithStandards(
      candidateId,
      candidate.blueprint.industry,
      candidate.blueprint.role,
      userId,
      standards,
    );
    return this.prisma.candidateScreening.findUnique({
      where: { id: candidateId },
    });
  }

  async listCandidates(
    userId: string,
    teamId: string,
    status?: string,
    page = 1,
    limit = 20,
  ) {
    await this.ensureTeamMember(userId, teamId);
    const where = {
      teamId,
      ...(status && { status: status as ScreeningStatus }),
    };
    const [data, total] = await Promise.all([
      this.prisma.candidateScreening.findMany({
        where,
        include: {
          blueprint: { select: { title: true, role: true, industry: true } },
        },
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

  async deleteCandidate(userId: string, teamId: string, candidateId: string) {
    await this.ensureTeamMember(userId, teamId);
    const candidate = await this.prisma.candidateScreening.findFirst({
      where: { id: candidateId, teamId },
      select: { id: true },
    });
    if (!candidate) throw new NotFoundException('Candidate not found');
    await this.prisma.candidateScreening.delete({ where: { id: candidateId } });
    return { ok: true };
  }

  async inviteCandidate(userId: string, teamId: string, candidateId: string) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);
    const recipient = this.assertSendableEmail(
      candidate.candidateEmail,
      candidate.candidateName,
    );
    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') || 'http://localhost:5173';
    const interviewLink = `${frontendUrl}/screening/interview/${candidate.interviewToken}`;
    const branding = await this.getCompanyBranding(teamId);

    await this.mailService.sendScreeningInviteEmail(
      recipient,
      candidate.candidateName,
      candidate.blueprint.role,
      interviewLink,
      branding.companyName,
      branding.logoUrl,
      candidate.blueprint.jobDescription,
    );

    return this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: { status: ScreeningStatus.INVITED, invitedAt: new Date() },
    });
  }

  async resendInvite(userId: string, teamId: string, candidateId: string) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);

    const resendableStatuses: ScreeningStatus[] = [
      ScreeningStatus.INVITED,
      ScreeningStatus.IN_PROGRESS,
      ScreeningStatus.QUIZ_COMPLETED,
      ScreeningStatus.CHAT_IN_PROGRESS,
    ];
    if (!resendableStatuses.includes(candidate.status)) {
      throw new BadRequestException(
        candidate.status === ScreeningStatus.PENDING
          ? 'Candidate has not been invited yet — use Send task instead.'
          : `Cannot resend task while candidate is ${candidate.status}.`,
      );
    }

    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') || 'http://localhost:5173';
    const interviewLink = `${frontendUrl}/screening/interview/${candidate.interviewToken}`;
    const branding = await this.getCompanyBranding(teamId);

    runInBackground(
      this.mailService.sendScreeningInviteEmail(
        candidate.candidateEmail,
        candidate.candidateName,
        candidate.blueprint.role,
        interviewLink,
        branding.companyName,
        branding.logoUrl,
        candidate.blueprint.jobDescription,
      ),
      'mail.sendScreeningInviteEmail',
      { logger: this.logger },
    );

    return this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: { expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    });
  }

  async scoreCandidate(userId: string, teamId: string, candidateId: string) {
    await this.planLimitService.checkFeatureAccess(
      userId,
      'candidateScreening',
    );
    const candidate = await this.getCandidate(userId, teamId, candidateId);

    const hasQuizData = !!candidate.interviewData;
    const hasChatData = !!(
      candidate.chatTranscript &&
      Array.isArray(candidate.chatTranscript) &&
      (candidate.chatTranscript as unknown[]).length > 0
    );
    const rawStepResults = Array.isArray(candidate.stepResults)
      ? (candidate.stepResults as Array<{
          name?: string;
          type?: string;
          status?: string;
          score?: number | null;
          analysis?: unknown;
        }>)
      : [];
    const completedSteps = rawStepResults.filter(
      (s) => s.status === 'COMPLETED',
    );
    const hasStepResults = completedSteps.length > 0;

    if (!hasQuizData && !hasChatData && !hasStepResults) {
      throw new NotFoundException('No interview data to score');
    }

    const standards = await this.loadStandardsForBlueprint(
      teamId,
      candidate.blueprint.trackId,
    );

    let prompt: string;
    if (hasStepResults) {
      // Step-based interview — synthesise across per-step analyses.
      prompt = buildStepSynthesisPrompt({
        blueprint: {
          industry: candidate.blueprint.industry,
          role: candidate.blueprint.role,
          level: candidate.blueprint.level,
          scoringCriteria:
            (candidate.blueprint.scoringCriteria as object) ?? {},
        },
        cvAnalysis: (candidate.cvAnalysis as object | null) ?? null,
        stepResults: rawStepResults as StepSynthesisInput['stepResults'],
        standards,
      });
    } else if (hasChatData && !hasQuizData) {
      // Chat-only interview
      prompt = buildChatScoringPrompt(
        candidate.chatTranscript as Array<{ role: string; content: string }>,
        {
          industry: candidate.blueprint.industry,
          role: candidate.blueprint.role,
          level: candidate.blueprint.level,
          scoringCriteria:
            (candidate.blueprint.scoringCriteria as object) ?? {},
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
          scoringCriteria:
            (candidate.blueprint.scoringCriteria as object) ?? {},
        },
        standards,
      );
    }

    const { text, usage } = await this.aiService.generateText(prompt, {
      maxTokens: 2000,
    });

    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'screening_score',
        sessionId: candidateId,
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        model: usage.model,
        creditMultiplier: usage.creditMultiplier,
      });
    }

    let report: {
      overallScore?: number;
      recommendation?: string;
      stepResults?: object;
    } = {};
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      report = jsonMatch ? (JSON.parse(jsonMatch[0]) as typeof report) : {};
    } catch {
      report = { overallScore: 0 };
    }

    // For step-based interviews, mirror per-step results into the report so
    // CandidateDossierDrawer (which reads report.stepResults) can show the
    // step breakdown alongside the synthesised summary.
    if (hasStepResults) {
      report.stepResults = rawStepResults;
      // If the model returned a missing/zero overall score, fall back to a
      // simple average of per-step scores so we never persist a 0 by accident.
      const numericScores = completedSteps
        .map((s) => (typeof s.score === 'number' ? s.score : null))
        .filter((n): n is number => n !== null);
      if (
        (!report.overallScore || report.overallScore === 0) &&
        numericScores.length > 0
      ) {
        report.overallScore = Math.round(
          numericScores.reduce((a, b) => a + b, 0) / numericScores.length,
        );
      }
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
            title: true,
            role: true,
            industry: true,
            level: true,
            language: true,
            phases: true,
            screeningMode: true,
            chatSystemPrompt: true,
            scoringCriteria: true,
            redFlags: true,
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
    const stepDurations = hasSteps
      ? screening.blueprint.steps.map((s) => s.durationMinutes)
      : [];
    const totalDurationMinutes = hasSteps
      ? stepDurations.reduce((sum, d) => sum + d, 0)
      : Array.isArray(screening.blueprint.phases)
        ? (
            screening.blueprint.phases as Array<{ durationMinutes?: number }>
          ).reduce((sum, p) => sum + (p.durationMinutes || 10), 0)
        : 30;

    return {
      candidateName: screening.candidateName,
      role: screening.blueprint.role,
      industry: screening.blueprint.industry,
      title: screening.blueprint.title,
      language: screening.blueprint.language,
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

    const terminalStatuses: ScreeningStatus[] = [
      ScreeningStatus.COMPLETED,
      ScreeningStatus.SCORED,
      ScreeningStatus.PASSED,
      ScreeningStatus.REJECTED,
      ScreeningStatus.HUMAN_REVIEW,
      ScreeningStatus.REVIEWED,
      ScreeningStatus.HIRED,
    ];
    if (terminalStatuses.includes(screening.status)) {
      throw new ForbiddenException('This interview has already been completed');
    }

    // If already in progress, return the existing record without resetting startedAt
    if (
      (
        [
          ScreeningStatus.IN_PROGRESS,
          ScreeningStatus.CHAT_IN_PROGRESS,
        ] as ScreeningStatus[]
      ).includes(screening.status)
    ) {
      return screening;
    }

    if (screening.status !== ScreeningStatus.INVITED) {
      throw new ForbiddenException(
        'Interview cannot be started in its current state',
      );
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

    const terminalStatuses: ScreeningStatus[] = [
      ScreeningStatus.COMPLETED,
      ScreeningStatus.SCORED,
      ScreeningStatus.PASSED,
      ScreeningStatus.REJECTED,
      ScreeningStatus.HUMAN_REVIEW,
      ScreeningStatus.REVIEWED,
      ScreeningStatus.HIRED,
    ];
    if (terminalStatuses.includes(screening.status)) {
      throw new ForbiddenException(
        'This interview has already been completed and cannot be submitted again',
      );
    }

    const isQuizThenChat =
      screening.blueprint.screeningMode === ScreeningMode.QUIZ_THEN_CHAT;

    if (isQuizThenChat) {
      // Quiz step completed — score the quiz portion, then decide if candidate advances to chat
      const quizScore = this.calculateQuizScore(interviewData);
      const threshold =
        screening.blueprint.pipelineConfig?.quizScoreThreshold ?? 60;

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
          runInBackground(
            this.sendRejectedEmail(screening, screening.blueprint.role),
            'screening.sendRejectedEmail',
            { logger: this.logger },
          );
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
      this.autoScoreCandidate(screening.id, screening.blueprint).catch(
        (err) => {
          this.logger.warn(
            `Auto-score failed for candidate ${screening.id}: ${err}`,
          );
        },
      );
    }

    // Notify team
    runInBackground(
      this.notifyTeamOfCompletion({
        teamId: screening.teamId,
        candidateName: screening.candidateName,
        candidateEmail: screening.candidateEmail,
        blueprint: screening.blueprint,
      }),
      'screening.notifyTeamOfCompletion',
      { logger: this.logger },
    );

    return updated;
  }

  /**
   * Calculate a quick quiz score based on MCQ correct answers.
   * Returns 0-100 score.
   */
  private calculateQuizScore(interviewData: object): number {
    try {
      const data = interviewData as {
        responses?: Array<{
          questions?: Array<{ type?: string; correct?: boolean }>;
        }>;
      };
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
      include: {
        blueprint: {
          select: {
            chatSystemPrompt: true,
            screeningMode: true,
            role: true,
            industry: true,
            level: true,
            language: true,
            scoringCriteria: true,
            redFlags: true,
            focusAreas: true,
          },
        },
      },
    });
    if (!screening) throw new NotFoundException('Interview not found');
    if (screening.expiresAt && screening.expiresAt < new Date()) {
      throw new ForbiddenException('Interview link has expired');
    }
    if (!screening.blueprint.chatSystemPrompt) {
      throw new ForbiddenException(
        'This screening does not support live chat mode',
      );
    }
    return screening;
  }

  async *streamChatMessage(
    token: string,
    message: string,
  ): AsyncGenerator<{ type: string; text?: string; usage?: object }> {
    const screening = await this.getChatScreening(token);

    // Build conversation history from stored transcript
    const transcript =
      (screening.chatTranscript as Array<{ role: string; content: string }>) ||
      [];
    const messages = [
      ...transcript.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      { role: 'user' as const, content: message },
    ];

    // Make the interviewer respond in the blueprint's language (mirrors the
    // design/learn chat pattern). Empty string for English / unknown codes.
    const systemPrompt =
      screening.blueprint.chatSystemPrompt! +
      buildLanguageInstruction(screening.blueprint.language || 'en');

    // Stream AI response
    let fullResponse = '';
    const stream = this.aiService.streamWithCustomPrompt(
      systemPrompt,
      messages,
    );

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
          const usage = event.usage as {
            creditsUsed: number;
            inputTokens: number;
            outputTokens: number;
            model: string;
            creditMultiplier: number;
          };
          await this.creditsService.deductCredits(
            bp.createdBy,
            usage.creditsUsed,
            {
              feature: 'screening_chat',
              inputTokens: usage.inputTokens,
              outputTokens: usage.outputTokens,
              model: usage.model,
              creditMultiplier: usage.creditMultiplier,
            },
          );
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
        status:
          screening.status === ScreeningStatus.INVITED
            ? ScreeningStatus.CHAT_IN_PROGRESS
            : screening.status,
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
    if (
      screening.blueprint.pipelineConfig?.autoScore &&
      screening.chatTranscript
    ) {
      this.autoScoreChatCandidate(screening.id, screening.blueprint).catch(
        (err) => {
          this.logger.warn(
            `Auto-score chat failed for candidate ${screening.id}: ${err}`,
          );
        },
      );
    }

    // Notify team
    runInBackground(
      this.notifyTeamOfCompletion({
        teamId: screening.teamId,
        candidateName: screening.candidateName,
        candidateEmail: screening.candidateEmail,
        blueprint: screening.blueprint,
      }),
      'screening.notifyTeamOfCompletion',
      { logger: this.logger },
    );

    return updated;
  }

  private async autoScoreChatCandidate(
    candidateId: string,
    blueprint: {
      id: string;
      industry: string;
      role: string;
      level: string;
      scoringCriteria: unknown;
      redFlags: unknown;
      createdBy: string;
      trackId: string | null;
    },
  ) {
    const candidate = await this.prisma.candidateScreening.findUnique({
      where: { id: candidateId },
    });
    if (!candidate?.chatTranscript) return;

    const standards = await this.loadStandardsForBlueprint(
      candidate.teamId,
      blueprint.trackId,
    );
    const transcript = candidate.chatTranscript as Array<{
      role: string;
      content: string;
    }>;
    const prompt = buildChatScoringPrompt(
      transcript,
      {
        industry: blueprint.industry,
        role: blueprint.role,
        level: blueprint.level,
        scoringCriteria: blueprint.scoringCriteria as object,
        redFlags: blueprint.redFlags,
      },
      standards,
    );

    await this.creditsService.checkBalance(blueprint.createdBy);
    const { text, usage } = await this.aiService.generateText(prompt, {
      maxTokens: 2000,
    });

    if (usage) {
      await this.creditsService.deductCredits(
        blueprint.createdBy,
        usage.creditsUsed,
        {
          feature: 'screening_chat_score',
          inputTokens: usage.inputTokens,
          outputTokens: usage.outputTokens,
          model: usage.model,
          creditMultiplier: usage.creditMultiplier,
        },
      );
    }

    let result: {
      overallScore?: number;
      recommendation?: string;
      [key: string]: unknown;
    } = {};
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      result = jsonMatch ? (JSON.parse(jsonMatch[0]) as typeof result) : {};
    } catch {
      this.logger.warn(
        `Failed to parse chat scoring result for candidate ${candidateId}`,
      );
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

  async createOrUpdatePipelineConfig(
    userId: string,
    teamId: string,
    blueprintId: string,
    dto: UpdatePipelineConfigDto,
  ) {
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
    const row = await this.prisma.companyStandards.findUnique({
      where: { teamId },
    });
    return normalizeCompanyStandards(row);
  }

  async updateCompanyStandards(
    userId: string,
    teamId: string,
    dto: UpdateCompanyStandardsDto,
  ) {
    await this.ensureTeamMember(userId, teamId);
    const row = await this.prisma.companyStandards.upsert({
      where: { teamId },
      create: { teamId, ...dto },
      update: dto,
    });
    return normalizeCompanyStandards(row);
  }

  async generateCompanyStandards(
    userId: string,
    teamId: string,
    dto: GenerateStandardsDto,
  ) {
    await this.planLimitService.checkFeatureAccess(
      userId,
      'candidateScreening',
    );
    await this.ensureTeamMember(userId, teamId);

    const prompt = buildCompanyStandardsPrompt(dto);
    const { text, usage } = await this.aiService.generateText(prompt, {
      maxTokens: 1500,
    });

    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'screening_standards',
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        model: usage.model,
        creditMultiplier: usage.creditMultiplier,
      });
    }

    let standards: Record<string, unknown> = {};
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      standards = jsonMatch
        ? (JSON.parse(jsonMatch[0]) as typeof standards)
        : {};
    } catch {
      standards = {};
    }

    const row = await this.prisma.companyStandards.upsert({
      where: { teamId },
      create: {
        teamId,
        companyName: dto.companyName,
        companyDescription: dto.companyDescription,
        cultureValues: (standards.cultureValues as string[]) ?? [],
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
        experienceRange: (standards.experienceRange as string) ?? null,
        educationPreference: (standards.educationPreference as string) ?? null,
        workStyle: (standards.workStyle as string) ?? null,
        aiGenerated: true,
        questionnaireData: dto as object,
      },
    });
    return normalizeCompanyStandards(row);
  }

  // ─── Track Standards ─────────────────────────────────────────

  async listTracks(userId: string, teamId: string) {
    await this.ensureTeamMember(userId, teamId);
    const rows = await this.prisma.trackStandards.findMany({
      where: { teamId },
      orderBy: [{ isPreset: 'desc' }, { label: 'asc' }],
    });
    return rows.map((r) => normalizeTrack(r));
  }

  async createTrack(userId: string, teamId: string, dto: CreateTrackDto) {
    await this.ensureTeamMember(userId, teamId);
    const existing = await this.prisma.trackStandards.findUnique({
      where: { teamId_key: { teamId, key: dto.key } },
    });
    if (existing)
      throw new BadRequestException(
        `Track with key "${dto.key}" already exists`,
      );
    const row = await this.prisma.trackStandards.create({
      data: {
        teamId,
        key: dto.key,
        label: dto.label,
        description: dto.description,
        mustHaveSkills: dto.mustHaveSkills ?? [],
        niceToHaveSkills: dto.niceToHaveSkills ?? [],
        techStack: dto.techStack ?? [],
        isPreset: false,
      },
    });
    return normalizeTrack(row);
  }

  async updateTrack(
    userId: string,
    teamId: string,
    trackId: string,
    dto: UpdateTrackDto,
  ) {
    await this.ensureTeamMember(userId, teamId);
    const track = await this.prisma.trackStandards.findUnique({
      where: { id: trackId },
    });
    if (!track || track.teamId !== teamId)
      throw new NotFoundException('Track not found');
    const row = await this.prisma.trackStandards.update({
      where: { id: trackId },
      data: dto,
    });
    return normalizeTrack(row);
  }

  async deleteTrack(userId: string, teamId: string, trackId: string) {
    await this.ensureTeamMember(userId, teamId);
    const track = await this.prisma.trackStandards.findUnique({
      where: { id: trackId },
    });
    if (!track || track.teamId !== teamId)
      throw new NotFoundException('Track not found');
    await this.prisma.trackStandards.delete({ where: { id: trackId } });
    return { ok: true };
  }

  /**
   * Idempotently create the engineering preset tracks for a team. Existing keys
   * are left untouched (so user edits to a preset are never overwritten).
   */
  async seedDefaultTracks(userId: string, teamId: string) {
    await this.ensureTeamMember(userId, teamId);
    const existing = await this.prisma.trackStandards.findMany({
      where: { teamId },
      select: { key: true },
    });
    const have = new Set(existing.map((t) => t.key));
    const toCreate = ENGINEERING_TRACK_PRESETS.filter((p) => !have.has(p.key));
    if (toCreate.length > 0) {
      await this.prisma.trackStandards.createMany({
        data: toCreate.map((p) => ({
          teamId,
          key: p.key,
          label: p.label,
          description: p.description,
          isPreset: true,
        })),
      });
    }
    return this.listTracks(userId, teamId);
  }

  async generateTrackStandards(
    userId: string,
    teamId: string,
    dto: GenerateTrackStandardsDto,
  ) {
    await this.planLimitService.checkFeatureAccess(
      userId,
      'candidateScreening',
    );
    await this.ensureTeamMember(userId, teamId);

    const company = await this.prisma.companyStandards.findUnique({
      where: { teamId },
    });
    const prompt = buildTrackStandardsPrompt({
      companyName: company?.companyName ?? undefined,
      industry:
        (company?.questionnaireData as { industry?: string })?.industry ??
        'OTHER',
      trackLabel: dto.trackLabel,
      trackDescription: dto.trackDescription,
      companyDescription: company?.companyDescription ?? undefined,
      primaryTech: dto.primaryTech,
    });

    const { text, usage } = await this.aiService.generateText(prompt, {
      maxTokens: 1200,
    });
    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'screening_track_standards',
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        model: usage.model,
        creditMultiplier: usage.creditMultiplier,
      });
    }

    let parsed: Record<string, unknown> = {};
    try {
      const m = text.match(/\{[\s\S]*\}/);
      parsed = m ? (JSON.parse(m[0]) as Record<string, unknown>) : {};
    } catch {
      parsed = {};
    }

    const row = await this.prisma.trackStandards.upsert({
      where: { teamId_key: { teamId, key: dto.trackKey } },
      create: {
        teamId,
        key: dto.trackKey,
        label: dto.trackLabel,
        description: dto.trackDescription,
        mustHaveSkills: (parsed.mustHaveSkills as string[]) ?? [],
        niceToHaveSkills: (parsed.niceToHaveSkills as string[]) ?? [],
        techStack: (parsed.techStack as string[]) ?? dto.primaryTech ?? [],
        isPreset: ENGINEERING_TRACK_PRESETS.some((p) => p.key === dto.trackKey),
      },
      update: {
        label: dto.trackLabel,
        ...(dto.trackDescription !== undefined && {
          description: dto.trackDescription,
        }),
        mustHaveSkills: (parsed.mustHaveSkills as string[]) ?? [],
        niceToHaveSkills: (parsed.niceToHaveSkills as string[]) ?? [],
        techStack: (parsed.techStack as string[]) ?? dto.primaryTech ?? [],
      },
    });
    return normalizeTrack(row);
  }

  // ─── Screening Batches ──────────────────────────────────────

  async createBatch(userId: string, teamId: string, dto: CreateBatchDto) {
    await this.planLimitService.checkFeatureAccess(
      userId,
      'candidateScreening',
    );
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
          include: {
            blueprint: { select: { title: true, role: true, industry: true } },
          },
          orderBy: { cvFitScore: 'desc' },
        },
      },
    });
    if (!batch) throw new NotFoundException('Batch not found');
    return batch;
  }

  async deleteBatch(userId: string, teamId: string, batchId: string) {
    await this.ensureTeamMember(userId, teamId);
    const batch = await this.prisma.screeningBatch.findFirst({
      where: { id: batchId, teamId },
      select: { id: true },
    });
    if (!batch) throw new NotFoundException('Batch not found');

    // Candidates were bulk-imported for this batch — drop them with the batch
    // rather than leaving orphans (the FK is SetNull by default).
    await this.prisma.$transaction([
      this.prisma.candidateScreening.deleteMany({
        where: { batchId, teamId },
      }),
      this.prisma.screeningBatch.delete({ where: { id: batchId } }),
    ]);
    return { ok: true };
  }

  async addBatchCandidates(
    userId: string,
    teamId: string,
    batchId: string,
    dto: AddBatchCandidatesDto,
  ) {
    await this.planLimitService.checkFeatureAccess(
      userId,
      'candidateScreening',
    );
    await this.ensureTeamMember(userId, teamId);

    const batch = await this.prisma.screeningBatch.findFirst({
      where: { id: batchId, teamId },
      include: {
        blueprint: {
          include: {
            steps: { where: { isActive: true }, orderBy: { order: 'asc' } },
          },
        },
      },
    });
    if (!batch) throw new NotFoundException('Batch not found');

    // Load merged standards (company + this blueprint's track) for enhanced CV analysis
    const standards = await this.loadStandardsForBlueprint(
      teamId,
      batch.blueprint.trackId,
    );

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

    const created: Awaited<
      ReturnType<typeof this.prisma.candidateScreening.create>
    >[] = [];
    for (const cand of dto.candidates) {
      const candidate = await this.prisma.candidateScreening.create({
        data: {
          teamId,
          blueprintId: batch.blueprintId,
          batchId,
          candidateName: cand.candidateName,
          candidateEmail: cand.candidateEmail ?? '',
          cvUrl: cand.cvUrl,
          stepResults:
            initialStepResults.length > 0
              ? (initialStepResults as object)
              : undefined,
          currentStepIndex: initialStepResults.length > 0 ? 0 : null,
          expiresAt:
            batch.deadline ?? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
      created.push(candidate);

      // Trigger CV analysis with company standards
      if (cand.cvUrl) {
        runInBackground(
          this.analyzeCvWithStandards(
            candidate.id,
            batch.blueprint.industry,
            batch.blueprint.role,
            userId,
            standards,
          ),
          'screening.analyzeCvWithStandards',
          { logger: this.logger },
        );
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
    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') || 'http://localhost:5173';
    const branding = await this.getCompanyBranding(teamId);

    // Process all candidates with CV scores
    for (const cand of batch.candidates) {
      if (cand.status !== ScreeningStatus.PENDING) continue;
      const fitScore = cand.cvFitScore ?? 0;

      if (fitScore >= cvThreshold) {
        // Pass CV - invite to interview
        const recipient = cand.candidateEmail?.trim();
        if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
          this.logger.warn(
            `Skipping invite for candidate ${cand.id} (${cand.candidateName || 'unnamed'}) — no valid email on file.`,
          );
          continue;
        }
        const interviewLink = `${frontendUrl}/screening/interview/${cand.interviewToken}`;
        await this.mailService.sendScreeningInviteEmail(
          recipient,
          cand.candidateName,
          batch.blueprint.role,
          interviewLink,
          branding.companyName,
          branding.logoUrl,
          batch.blueprint.jobDescription,
        );
        await this.prisma.candidateScreening.update({
          where: { id: cand.id },
          data: { status: ScreeningStatus.INVITED, invitedAt: new Date() },
        });
      } else if (config?.autoRejectBelowCv) {
        // CV doesn't meet threshold — flip status; email is only sent because the team opted in.
        await this.prisma.candidateScreening.update({
          where: { id: cand.id },
          data: {
            status: ScreeningStatus.CV_REJECTED,
            rejectionEmailSentAt: new Date(),
          },
        });
        await this.sendRejectedEmail(cand, batch.blueprint.role).catch(
          () => {},
        );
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
    await this.planLimitService.checkFeatureAccess(
      userId,
      'candidateScreening',
    );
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
    const toScore = batch.candidates.filter(
      (c) => c.status === ScreeningStatus.COMPLETED,
    );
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
        const passedData: {
          status: ScreeningStatus;
          acceptanceEmailSentAt?: Date;
        } = { status: ScreeningStatus.PASSED };
        if (config?.autoNotifyOnPass) {
          await this.sendPassedEmail(cand, updatedBatch.blueprint.role).catch(
            () => {},
          );
          passedData.acceptanceEmailSentAt = new Date();
        }
        await this.prisma.candidateScreening.update({
          where: { id: cand.id },
          data: passedData,
        });
      } else if (config?.autoRejectBelowInterview) {
        await this.prisma.candidateScreening.update({
          where: { id: cand.id },
          data: {
            status: ScreeningStatus.REJECTED,
            rejectionEmailSentAt: new Date(),
          },
        });
        await this.sendRejectedEmail(cand, updatedBatch.blueprint.role).catch(
          () => {},
        );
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
    candidateId: string,
    industry: string,
    role: string,
    userId: string,
    standards: CompanyStandardsLite | undefined,
  ) {
    const candidate = await this.prisma.candidateScreening.findUnique({
      where: { id: candidateId },
    });
    if (!candidate?.cvUrl) return;

    let document: { base64: string; mediaType: string };
    try {
      document = await this.uploadService.getFileAsBase64(candidate.cvUrl);
    } catch (err) {
      this.logger.warn(
        `Failed to fetch CV for candidate ${candidateId}: ${err}`,
      );
      return;
    }

    if (document.mediaType !== 'application/pdf') {
      throw new BadRequestException(
        'Only PDF CVs can be analyzed — please re-upload the CV as PDF.',
      );
    }

    const prompt = buildCvAnalysisWithStandardsPrompt(
      industry,
      role,
      standards,
    );

    let text: string;
    let usage:
      | Awaited<ReturnType<AiService['generateTextWithDocument']>>['usage']
      | undefined;
    try {
      const result = await this.aiService.generateTextWithDocument(
        prompt,
        document,
        { maxTokens: 1500 },
      );
      text = result.text;
      usage = result.usage;
    } catch (err) {
      this.logger.warn(
        `CV analysis failed for candidate ${candidateId}: ${err}`,
      );
      await this.prisma.candidateScreening.update({
        where: { id: candidateId },
        data: {
          cvAnalysis: {
            fitScore: 0,
            summary:
              'Could not analyze this document. It may not be a valid CV — please verify the file and re-upload if needed.',
            strengths: [],
            concerns: [],
          } as object,
          cvFitScore: null,
        },
      });
      return;
    }

    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'screening_cv_analysis',
        sessionId: candidateId,
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        model: usage.model,
        creditMultiplier: usage.creditMultiplier,
      });
    }

    let analysis: {
      fitScore?: number;
      strengths?: string[];
      concerns?: string[];
      summary?: string;
      contact?: {
        fullName?: string | null;
        email?: string | null;
        phone?: string | null;
      };
    } = {};
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      analysis = jsonMatch ? (JSON.parse(jsonMatch[0]) as typeof analysis) : {};
    } catch {
      analysis = { fitScore: 0, summary: 'Could not analyze CV' };
    }

    // Email is only filled when the recruiter hasn't provided one. Name is always overwritten
    // by the CV-extracted name when present — the initial value comes from the uploaded
    // file's name (e.g. "john_doe_cv.pdf"), not a recruiter-entered value.
    const update: {
      cvAnalysis: object;
      cvFitScore: number | null;
      candidateEmail?: string;
      candidateName?: string;
    } = {
      cvAnalysis: analysis as object,
      cvFitScore: analysis.fitScore ?? null,
    };

    const extractedEmail = analysis.contact?.email?.trim().toLowerCase();
    if (
      extractedEmail &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(extractedEmail) &&
      !candidate.candidateEmail?.trim()
    ) {
      update.candidateEmail = extractedEmail;
    }
    const extractedName = analysis.contact?.fullName?.trim();
    if (extractedName) {
      update.candidateName = extractedName;
    }

    await this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: update,
    });

    this.logger.log(
      `CV analyzed (with standards) for candidate ${candidateId}: fitScore=${analysis.fitScore}, emailExtracted=${!!update.candidateEmail}`,
    );

    await this.runPostCvAutomation(candidateId);
  }

  // ─── Manual Actions ─────────────────────────────────────────

  /**
   * Advance a candidate's pipeline status. Status changes ONLY — no email side effects.
   * Companies send acceptance/rejection emails via the dedicated email endpoints below.
   */
  async promoteCandidate(
    userId: string,
    teamId: string,
    candidateId: string,
    notes?: string,
  ) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);
    const newStatus = this.getPromotionStatus(candidate.status);
    if (newStatus === candidate.status) return candidate;

    return this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: { status: newStatus, ...(notes && { teamNotes: notes }) },
      include: {
        blueprint: { select: { title: true, role: true, industry: true } },
      },
    });
  }

  /**
   * HR override of a candidate's status — used by the board view drag-and-drop.
   * Permissive on purpose: a reviewer dragging a card is making an explicit decision.
   * Notes required for terminal-rejection moves; emails are still a separate explicit action.
   */
  async updateCandidateStatus(
    userId: string,
    teamId: string,
    candidateId: string,
    status: ScreeningStatus,
    notes?: string,
  ) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);

    if (candidate.status === status) return candidate;

    if (
      (status === ScreeningStatus.REJECTED ||
        status === ScreeningStatus.CV_REJECTED) &&
      !notes?.trim()
    ) {
      throw new BadRequestException('Rejection requires notes');
    }

    const data: {
      status: ScreeningStatus;
      teamNotes?: string;
      teamDecision?: string;
      invitedAt?: Date;
      completedAt?: Date;
    } = { status };

    if (notes?.trim()) data.teamNotes = notes.trim();

    if (
      status === ScreeningStatus.REJECTED ||
      status === ScreeningStatus.CV_REJECTED
    ) {
      data.teamDecision = 'REJECTED';
    } else if (status === ScreeningStatus.HIRED) {
      data.teamDecision = 'HIRED';
    }

    if (status === ScreeningStatus.INVITED && !candidate.invitedAt) {
      data.invitedAt = new Date();
    }
    if (status === ScreeningStatus.COMPLETED && !candidate.completedAt) {
      data.completedAt = new Date();
    }

    return this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data,
      include: {
        blueprint: { select: { title: true, role: true, industry: true } },
      },
    });
  }

  /**
   * Mark a candidate as rejected. Status only — email is a separate explicit action.
   */
  async rejectCandidate(
    userId: string,
    teamId: string,
    candidateId: string,
    notes?: string,
  ) {
    await this.getCandidate(userId, teamId, candidateId);

    return this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: {
        status: ScreeningStatus.REJECTED,
        teamDecision: 'REJECTED',
        ...(notes && { teamNotes: notes }),
      },
      include: {
        blueprint: { select: { title: true, role: true, industry: true } },
      },
    });
  }

  // ─── Manual Emails (Phase 3) ────────────────────────────────

  async sendAcceptanceEmail(
    userId: string,
    teamId: string,
    candidateId: string,
    customMessage?: string,
  ) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);
    const recipient = this.assertSendableEmail(
      candidate.candidateEmail,
      candidate.candidateName,
    );
    const branding = await this.getCompanyBranding(teamId);
    await this.mailService.sendScreeningPassedEmail(
      recipient,
      candidate.candidateName,
      candidate.blueprint.role,
      branding.companyName,
      branding.logoUrl,
      customMessage,
    );
    return this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: { acceptanceEmailSentAt: new Date() },
    });
  }

  async sendRejectionEmail(
    userId: string,
    teamId: string,
    candidateId: string,
    customMessage?: string,
  ) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);
    const recipient = this.assertSendableEmail(
      candidate.candidateEmail,
      candidate.candidateName,
    );
    const branding = await this.getCompanyBranding(teamId);
    await this.mailService.sendScreeningRejectedEmail(
      recipient,
      candidate.candidateName,
      candidate.blueprint.role,
      branding.companyName,
      branding.logoUrl,
      customMessage,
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
        data: {
          status: ScreeningStatus.CV_REJECTED,
          rejectionEmailSentAt: new Date(),
        },
      });
      await this.sendRejectedEmail(candidate, candidate.blueprint.role).catch(
        () => {},
      );
      this.logger.log(
        `Auto-rejected candidate ${candidateId}: cvFitScore=${fitScore} < threshold=${config.cvScoreThreshold}`,
      );
      return;
    }

    if (config.autoInvite && fitScore >= config.cvScoreThreshold) {
      const frontendUrl =
        this.configService.get<string>('FRONTEND_URL') ||
        'http://localhost:5173';
      const interviewLink = `${frontendUrl}/screening/interview/${candidate.interviewToken}`;
      const branding = await this.getCompanyBranding(candidate.teamId);
      runInBackground(
        this.mailService.sendScreeningInviteEmail(
          candidate.candidateEmail,
          candidate.candidateName,
          candidate.blueprint.role,
          interviewLink,
          branding.companyName,
          branding.logoUrl,
          candidate.blueprint.jobDescription,
        ),
        'mail.sendScreeningInviteEmail',
        { logger: this.logger },
      );
      await this.prisma.candidateScreening.update({
        where: { id: candidateId },
        data: { status: ScreeningStatus.INVITED, invitedAt: new Date() },
      });
      this.logger.log(
        `Auto-invited candidate ${candidateId}: cvFitScore=${fitScore} >= threshold=${config.cvScoreThreshold}`,
      );
    }
  }

  private async autoScoreCandidate(
    candidateId: string,
    blueprint: {
      createdBy: string;
      industry: string;
      role: string;
      scoringCriteria: unknown;
      trackId: string | null;
    },
  ) {
    const candidate = await this.prisma.candidateScreening.findUnique({
      where: { id: candidateId },
    });
    if (!candidate?.interviewData) return;
    if (candidate.overallScore !== null) return; // already scored — skip re-scoring

    const standards = await this.loadStandardsForBlueprint(
      candidate.teamId,
      blueprint.trackId,
    );
    const prompt = buildScoringPrompt(
      candidate.interviewData as object,
      {
        industry: blueprint.industry,
        role: blueprint.role,
        scoringCriteria: (blueprint.scoringCriteria as object) ?? {},
      },
      standards,
    );

    const { text, usage } = await this.aiService.generateText(prompt, {
      maxTokens: 2000,
    });

    // Deduct credits from blueprint creator
    if (usage) {
      await this.creditsService.deductCredits(
        blueprint.createdBy,
        usage.creditsUsed,
        {
          feature: 'screening_auto_score',
          sessionId: candidateId,
          inputTokens: usage.inputTokens,
          outputTokens: usage.outputTokens,
          model: usage.model,
          creditMultiplier: usage.creditMultiplier,
        },
      );
    }

    let report: { overallScore?: number; recommendation?: string } = {};
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      report = jsonMatch ? (JSON.parse(jsonMatch[0]) as typeof report) : {};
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

    this.logger.log(
      `Auto-scored candidate ${candidateId}: score=${report.overallScore}`,
    );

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
      const data: { status: ScreeningStatus; acceptanceEmailSentAt?: Date } = {
        status: ScreeningStatus.PASSED,
      };
      if (config.autoNotifyOnPass) {
        await this.sendPassedEmail(candidate, candidate.blueprint.role).catch(
          () => {},
        );
        data.acceptanceEmailSentAt = new Date();
      }
      await this.prisma.candidateScreening.update({
        where: { id: candidateId },
        data,
      });
      this.logger.log(
        `Auto-passed candidate ${candidateId}: score=${score} >= threshold=${config.interviewScoreThreshold}`,
      );
    } else if (config.autoRejectBelowInterview) {
      await this.prisma.candidateScreening.update({
        where: { id: candidateId },
        data: {
          status: ScreeningStatus.REJECTED,
          rejectionEmailSentAt: new Date(),
        },
      });
      await this.sendRejectedEmail(candidate, candidate.blueprint.role).catch(
        () => {},
      );
      this.logger.log(
        `Auto-rejected candidate ${candidateId}: score=${score} < threshold=${config.interviewScoreThreshold}`,
      );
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
      this.prisma.team.findUnique({
        where: { id: teamId },
        select: { name: true, logoUrl: true },
      }),
      this.prisma.companyStandards.findUnique({
        where: { teamId },
        select: { companyName: true, logoUrl: true },
      }),
    ]);
    return {
      companyName: standards?.companyName || team?.name || '',
      logoUrl: standards?.logoUrl || team?.logoUrl || null,
    };
  }

  private async sendPassedEmail(
    screening: {
      candidateEmail: string;
      candidateName: string;
      teamId: string;
    },
    role: string,
  ) {
    const branding = await this.getCompanyBranding(screening.teamId);
    await this.mailService.sendScreeningPassedEmail(
      screening.candidateEmail,
      screening.candidateName,
      role,
      branding.companyName,
      branding.logoUrl,
    );
  }

  private async sendRejectedEmail(
    screening: {
      candidateEmail: string;
      candidateName: string;
      teamId: string;
    },
    role: string,
  ) {
    const branding = await this.getCompanyBranding(screening.teamId);
    await this.mailService.sendScreeningRejectedEmail(
      screening.candidateEmail,
      screening.candidateName,
      role,
      branding.companyName,
      branding.logoUrl,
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

      const frontendUrl = this.configService.get<string>(
        'FRONTEND_URL',
        'http://localhost:5173',
      );
      const dashboardUrl = `${frontendUrl}/enterprise/screening`;

      await this.mailService.sendScreeningCompletedNotification(emails, {
        candidateName: screening.candidateName,
        candidateEmail: screening.candidateEmail,
        role: screening.blueprint.role,
        industry: screening.blueprint.industry,
        dashboardUrl,
      });
    } catch (err) {
      this.logger.warn(
        `Failed to send completion notification for ${screening.candidateName}: ${err}`,
      );
    }
  }

  // ─── Blueprint Steps (Phase 5) ─────────────────────────────

  async listBlueprintSteps(
    userId: string,
    teamId: string,
    blueprintId: string,
  ) {
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({
      where: { id: blueprintId, teamId },
    });
    if (!blueprint) throw new NotFoundException('Blueprint not found');
    return this.prisma.blueprintStep.findMany({
      where: { blueprintId, isActive: true },
      orderBy: { order: 'asc' },
    });
  }

  async createBlueprintStep(
    userId: string,
    teamId: string,
    blueprintId: string,
    dto: CreateBlueprintStepDto,
  ) {
    await this.planLimitService.checkFeatureAccess(
      userId,
      'candidateScreening',
    );
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({
      where: { id: blueprintId, teamId },
    });
    if (!blueprint) throw new NotFoundException('Blueprint not found');

    return this.prisma.blueprintStep.create({
      data: {
        blueprintId,
        name: dto.name,
        type: dto.type as StepType,
        order: dto.order,
        durationMinutes: dto.durationMinutes ?? 10,
        companyRequirements: dto.companyRequirements ?? null,
        difficulty: (dto.difficulty as StepDifficulty | undefined) ?? null,
      },
    });
  }

  async updateBlueprintStep(
    userId: string,
    teamId: string,
    blueprintId: string,
    stepId: string,
    dto: UpdateBlueprintStepDto,
  ) {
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
        ...(dto.durationMinutes !== undefined && {
          durationMinutes: dto.durationMinutes,
        }),
        ...(dto.companyRequirements !== undefined && {
          companyRequirements: dto.companyRequirements,
        }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.difficulty !== undefined && {
          difficulty: dto.difficulty as StepDifficulty,
        }),
      },
    });
  }

  async deleteBlueprintStep(
    userId: string,
    teamId: string,
    blueprintId: string,
    stepId: string,
  ) {
    await this.ensureTeamMember(userId, teamId);
    const step = await this.prisma.blueprintStep.findFirst({
      where: { id: stepId, blueprint: { id: blueprintId, teamId } },
    });
    if (!step) throw new NotFoundException('Step not found');
    await this.prisma.blueprintStep.delete({ where: { id: stepId } });
    return { ok: true };
  }

  async reorderBlueprintSteps(
    userId: string,
    teamId: string,
    blueprintId: string,
    dto: ReorderStepsDto,
  ) {
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({
      where: { id: blueprintId, teamId },
    });
    if (!blueprint) throw new NotFoundException('Blueprint not found');

    await this.prisma.$transaction(
      dto.orderedIds.map((id, idx) =>
        this.prisma.blueprintStep.update({
          where: { id },
          data: { order: idx },
        }),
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
  async refineBlueprintStep(
    userId: string,
    teamId: string,
    blueprintId: string,
    stepId: string,
  ) {
    await this.planLimitService.checkFeatureAccess(
      userId,
      'candidateScreening',
    );
    await this.ensureTeamMember(userId, teamId);

    const step = await this.prisma.blueprintStep.findFirst({
      where: { id: stepId, blueprint: { id: blueprintId, teamId } },
      include: { blueprint: true },
    });
    if (!step) throw new NotFoundException('Step not found');

    const standards = await this.loadStandardsForBlueprint(
      teamId,
      step.blueprint.trackId,
    );
    const prompt = buildStepGenerationPrompt({
      step: {
        name: step.name,
        type: step.type,
        companyRequirements: step.companyRequirements,
        durationMinutes: step.durationMinutes,
        difficulty: step.difficulty,
      },
      blueprint: {
        industry: step.blueprint.industry,
        role: step.blueprint.role,
        level: step.blueprint.level,
      },
      standards,
    });

    // Coding tasks and document-review docs serialize a lot of structured
    // content (full problem + starter code + 7-13 test cases + edge cases for
    // CODING; ~250-600 word document + findings for DOCUMENT_REVIEW). 4000 was
    // borderline and frequently truncated → unparseable JSON → 502.
    const maxTokens =
      step.type === 'CODING' || step.type === 'DOCUMENT_REVIEW' ? 6500 : 3500;
    const refineHasUseful = (p: {
      refinedRequirements?: string;
      generatedContent?: unknown;
      appended?: unknown;
    }): boolean =>
      typeof p.refinedRequirements === 'string' ||
      (!!p.generatedContent && typeof p.generatedContent === 'object') ||
      (!!p.appended && typeof p.appended === 'object');

    const callOnce = async (overridePrompt?: string) => {
      const result = await this.aiService.generateText(
        overridePrompt ?? prompt,
        { maxTokens },
      );
      if (result.usage) {
        await this.creditsService.deductCredits(
          userId,
          result.usage.creditsUsed,
          {
            feature: 'screening_step_refine',
            sessionId: stepId,
            inputTokens: result.usage.inputTokens,
            outputTokens: result.usage.outputTokens,
            model: result.usage.model,
            creditMultiplier: result.usage.creditMultiplier,
          },
        );
      }
      return result.text;
    };

    let text = await callOnce();
    let extracted = extractJsonObject(text);
    let parsed = (extracted.parsed ?? {}) as {
      refinedRequirements?: string;
      generatedContent?: unknown;
      appended?: { durationSuggestion?: number; [k: string]: unknown };
    };

    // One retry on parse failure: AI sometimes prefixes prose or emits an
    // invalid trailing comma. Re-prompt with a strict reminder before failing.
    if (extracted.error || !refineHasUseful(parsed)) {
      this.logger.warn(
        `Step refinement parse failed (step=${stepId} type=${step.type}); retrying once. ` +
          `First-attempt error: ${extracted.error ?? 'no usable fields'}`,
      );
      const retryPrompt =
        prompt +
        `\n\nIMPORTANT: Your previous response could not be parsed. Return ONLY a single valid JSON object (no prose before or after, no markdown fences). Do not include trailing commas. Ensure every string is properly closed.`;
      text = await callOnce(retryPrompt);
      extracted = extractJsonObject(text);
      parsed = (extracted.parsed ?? {}) as typeof parsed;
    }

    if (extracted.error || !refineHasUseful(parsed)) {
      this.logger.error(
        `Step refinement failed for step ${stepId} (type=${step.type}). ` +
          `Parse error: ${extracted.error ?? 'no usable fields'}. ` +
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
    if (parsed.appended && typeof parsed.appended === 'object')
      data.aiAppendedContent = parsed.appended as object;
    if (parsed.generatedContent && typeof parsed.generatedContent === 'object')
      data.generatedContent = parsed.generatedContent;
    if (parsed.appended?.durationSuggestion)
      data.durationMinutes = parsed.appended.durationSuggestion;

    return this.prisma.blueprintStep.update({ where: { id: stepId }, data });
  }

  /**
   * Single-shot "ask AI to edit this step": user types a natural-language instruction,
   * we send the existing generatedContent + the instruction to Claude, and return the
   * patched content for the frontend to apply to the editor draft. We do NOT persist —
   * the user reviews the change in the editor and explicitly clicks Save (which goes
   * through updateBlueprintStepContent) to commit.
   */
  async aiEditBlueprintStep(
    userId: string,
    teamId: string,
    blueprintId: string,
    stepId: string,
    instruction: string,
  ): Promise<{ generatedContent: unknown }> {
    await this.planLimitService.checkFeatureAccess(
      userId,
      'candidateScreening',
    );
    await this.ensureTeamMember(userId, teamId);

    const trimmed = (instruction ?? '').trim();
    if (!trimmed) throw new BadRequestException('Instruction is required');

    const step = await this.prisma.blueprintStep.findFirst({
      where: { id: stepId, blueprint: { id: blueprintId, teamId } },
    });
    if (!step) throw new NotFoundException('Step not found');

    const prompt = buildStepAiEditPrompt({
      step: {
        name: step.name,
        type: step.type,
        generatedContent: step.generatedContent,
      },
      instruction: trimmed,
    });

    const { text, usage } = await this.aiService.generateText(prompt, {
      maxTokens: 3500,
    });
    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'screening_step_ai_edit',
        sessionId: stepId,
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        model: usage.model,
        creditMultiplier: usage.creditMultiplier,
      });
    }

    const extracted = extractJsonObject(text);
    const parsed: { generatedContent?: unknown } = (extracted.parsed ?? {}) as {
      generatedContent?: unknown;
    };
    const parseError: string | null = extracted.error;

    if (
      parseError ||
      !parsed.generatedContent ||
      typeof parsed.generatedContent !== 'object'
    ) {
      this.logger.error(
        `AI edit failed for step ${stepId} (type=${step.type}). ` +
          `Parse error: ${parseError ?? 'no generatedContent in response'}. ` +
          `Raw AI text (first 500 chars): ${text.slice(0, 500)}`,
      );
      throw new BadGatewayException(
        'AI returned an unparseable response. Please try again — if it keeps failing, rephrase your instruction more concretely.',
      );
    }

    return { generatedContent: parsed.generatedContent };
  }

  /**
   * Universal AI wizard. Takes a target type + id + the user's current
   * client-side draft, builds the right system prompt from the registry,
   * streams the model output through the fence parser, and yields three
   * event kinds:
   *
   *   { type: 'chunk', text }              — prose to render in chat
   *   { type: 'patch', patch }             — RFC-6902-subset op the client applies live
   *   { type: 'done', suggestedInstruction, usage }
   *
   * Drafts are NOT persisted — the user's existing Save button is the only
   * path to the database.
   */
  async *streamWizardChat(
    userId: string,
    teamId: string,
    targetType: WizardTargetType,
    targetId: string,
    messages: { role: 'user' | 'assistant'; content: string }[],
    currentValue: unknown,
  ): AsyncGenerator<
    | { type: 'chunk'; text: string }
    | { type: 'patch'; patch: WizardPatch }
    | {
        type: 'done';
        suggestedInstruction: string | null;
        usage: import('../ai/ai.service').TokenUsage | null;
      }
  > {
    await this.planLimitService.checkFeatureAccess(
      userId,
      'candidateScreening',
    );
    await this.ensureTeamMember(userId, teamId);

    if (!Array.isArray(messages) || messages.length === 0) {
      throw new BadRequestException('messages is required');
    }

    const target = this.wizardRegistry[targetType];
    if (!target) {
      throw new NotFoundException(
        `Wizard target "${targetType}" is not registered yet`,
      );
    }

    const loaded = await target.loadContext({ userId, teamId, targetId });
    const systemPrompt = target.buildSystemPrompt(currentValue, loaded);

    const aiMessages = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));
    const parser = new WizardStreamParser();
    let suggestedInstruction: string | null = null;
    let finalUsage: import('../ai/ai.service').TokenUsage | null = null;

    for await (const ev of this.aiService.streamWithCustomPrompt(
      systemPrompt,
      aiMessages,
      {
        useLight: true,
        maxTokens: 2000,
      },
    )) {
      if (ev.type === 'chunk') {
        const parserEvents = parser.push(ev.text);
        for (const pe of parserEvents) {
          if (pe.type === 'prose') {
            yield { type: 'chunk', text: pe.text };
          } else if (pe.type === 'patch') {
            yield { type: 'patch', patch: pe.patch };
          } else if (pe.type === 'suggestion') {
            suggestedInstruction = pe.instruction;
          }
        }
      } else if (ev.type === 'usage') {
        finalUsage = ev.usage;
      }
    }

    // Drain any trailing prose stuck in the parser's lookahead buffer.
    for (const pe of parser.flush()) {
      if (pe.type === 'prose') yield { type: 'chunk', text: pe.text };
      else if (pe.type === 'patch') yield { type: 'patch', patch: pe.patch };
      else if (pe.type === 'suggestion') suggestedInstruction = pe.instruction;
    }

    if (finalUsage) {
      await this.creditsService.deductCredits(userId, finalUsage.creditsUsed, {
        feature: 'screening_wizard_chat',
        sessionId: `${targetType}:${targetId}`,
        inputTokens: finalUsage.inputTokens,
        outputTokens: finalUsage.outputTokens,
        model: finalUsage.model,
        creditMultiplier: finalUsage.creditMultiplier,
      });
    }

    yield { type: 'done', suggestedInstruction, usage: finalUsage };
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
    patch: {
      generatedContent?: unknown;
      aiRefinedRequirements?: string | null;
      aiAppendedContent?: unknown;
    },
  ) {
    await this.ensureTeamMember(userId, teamId);
    const step = await this.prisma.blueprintStep.findFirst({
      where: { id: stepId, blueprint: { id: blueprintId, teamId } },
    });
    if (!step) throw new NotFoundException('Step not found');

    return this.prisma.blueprintStep.update({
      where: { id: stepId },
      data: {
        ...(patch.aiRefinedRequirements !== undefined && {
          aiRefinedRequirements: patch.aiRefinedRequirements,
        }),
        ...(patch.generatedContent !== undefined && {
          generatedContent: patch.generatedContent as object,
        }),
        ...(patch.aiAppendedContent !== undefined && {
          aiAppendedContent: patch.aiAppendedContent as object,
        }),
      },
    });
  }

  // ─── Per-candidate full report (Phase 6) ───────────────────────

  async getFullReport(userId: string, teamId: string, candidateId: string) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);
    const steps = await this.prisma.blueprintStep.findMany({
      where: { blueprintId: candidate.blueprintId, isActive: true },
      orderBy: { order: 'asc' },
      select: {
        id: true,
        name: true,
        type: true,
        order: true,
        durationMinutes: true,
      },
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

    const results = (
      Array.isArray(screening.stepResults) ? screening.stepResults : []
    ) as Array<{
      stepId: string;
      status: string;
      score?: number | null;
      submittedAt?: string | null;
      submission?: unknown;
      analysis?: unknown;
      name?: string;
      type?: string;
    }>;
    const idx = results.findIndex((r) => r.stepId === stepId);
    if (idx === -1) {
      results.push({
        stepId,
        status: 'IN_PROGRESS',
        name: step.name,
        type: step.type,
      });
    }

    // Pre-process the submission depending on step type — run code, upload artefacts.
    // The mutated `enrichedSubmission` is what we both persist and pass to the reviewer.
    let enrichedSubmission: unknown = submission;
    if (step.type === 'CODING' || step.type === 'REFACTORING') {
      enrichedSubmission = await this.runCodeForStep(step, submission);
    } else if (step.type === 'SYSTEM_DESIGN') {
      enrichedSubmission = await this.persistSystemDesignArtefacts(
        screening.id,
        stepId,
        submission,
      );
    }

    // Score this step using the step-type-specialised reviewer persona.
    const standards = await this.loadStandardsForBlueprint(
      screening.teamId,
      screening.blueprint.trackId,
    );
    const prompt = buildStepReviewerPrompt({
      step: {
        name: step.name,
        type: step.type,
        aiRefinedRequirements: step.aiRefinedRequirements,
        aiAppendedContent: step.aiAppendedContent,
        generatedContent: step.generatedContent,
      },
      submission: enrichedSubmission,
      blueprint: {
        industry: screening.blueprint.industry,
        role: screening.blueprint.role,
        level: screening.blueprint.level,
      },
      standards,
    });

    // Coding/refactoring/document-review/system-design submissions can be long; budget more output tokens.
    const longFormTypes: string[] = [
      'CODING',
      'REFACTORING',
      'DOCUMENT_REVIEW',
      'SYSTEM_DESIGN',
    ];
    const reviewMaxTokens = longFormTypes.includes(step.type) ? 2500 : 1500;
    const { text, usage } = await this.aiService.generateText(prompt, {
      maxTokens: reviewMaxTokens,
    });
    if (usage) {
      await this.creditsService.deductCredits(
        screening.blueprint.createdBy,
        usage.creditsUsed,
        {
          feature: 'screening_step_score',
          sessionId: screening.id,
          inputTokens: usage.inputTokens,
          outputTokens: usage.outputTokens,
          model: usage.model,
          creditMultiplier: usage.creditMultiplier,
        },
      );
    }

    let stepAnalysis: { score?: number; summary?: string } = {};
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      stepAnalysis = jsonMatch
        ? (JSON.parse(jsonMatch[0]) as typeof stepAnalysis)
        : {};
    } catch {
      stepAnalysis = {};
    }

    const targetIdx = idx === -1 ? results.length - 1 : idx;
    results[targetIdx] = {
      ...results[targetIdx],
      status: 'COMPLETED',
      submission: enrichedSubmission,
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
        ...(allDone && {
          status: ScreeningStatus.COMPLETED,
          completedAt: new Date(),
        }),
      },
    });
  }

  /**
   * Public "Run" entrypoint for the candidate's IDE — executes their code against
   * the step's PUBLIC test cases only. No persistence, no AI review, no scoring.
   * Used by the candidate-facing CODING / REFACTORING UI to give live feedback
   * before the candidate hits Submit.
   */
  async runStepCodePublic(
    token: string,
    stepId: string,
    code: string,
    language?: string,
  ) {
    const screening = await this.prisma.candidateScreening.findUnique({
      where: { interviewToken: token },
      select: { id: true, blueprintId: true, expiresAt: true },
    });
    if (!screening) throw new NotFoundException('Interview not found');
    if (screening.expiresAt && screening.expiresAt < new Date()) {
      throw new ForbiddenException('Interview link has expired');
    }
    const step = await this.prisma.blueprintStep.findFirst({
      where: { id: stepId, blueprintId: screening.blueprintId, isActive: true },
    });
    if (!step) throw new NotFoundException('Step not found for this interview');
    if (step.type !== 'CODING' && step.type !== 'REFACTORING') {
      throw new BadRequestException('Step is not a coding step');
    }

    const content = (step.generatedContent ?? {}) as {
      language?: string;
      publicTestCases?: { input: string; expected: string }[];
      timeLimitSeconds?: number;
    };
    const lang = language || content.language || 'javascript';
    const timeLimit = (content.timeLimitSeconds ?? 5) * 1000;
    const cases = (content.publicTestCases ?? []).map((tc) => ({
      ...tc,
      isHidden: false,
      timeLimit,
    }));

    return this.codeExecution.runRawTestCases(code, lang, cases);
  }

  /**
   * Run a candidate's code submission for a CODING/REFACTORING step against the test
   * cases stored in the step's generatedContent. Returns the submission with an
   * `executionResult` field appended so the reviewer prompt grades from real test
   * outcomes, and the dossier UI can show pass/fail per case.
   */
  private async runCodeForStep(
    step: { generatedContent: unknown; type: string },
    submission: unknown,
  ): Promise<unknown> {
    const sub = (submission ?? {}) as { code?: string; language?: string };
    const content = (step.generatedContent ?? {}) as {
      language?: string;
      publicTestCases?: { input: string; expected: string }[];
      hiddenTestCases?: { input: string; expected: string }[];
      timeLimitSeconds?: number;
    };

    if (!sub.code || typeof sub.code !== 'string') {
      return {
        ...sub,
        executionResult: { skipped: true, reason: 'no code submitted' },
      };
    }

    const language = sub.language || content.language || 'javascript';
    const timeLimit = (content.timeLimitSeconds ?? 5) * 1000;
    const cases = [
      ...(content.publicTestCases ?? []).map((tc) => ({
        ...tc,
        isHidden: false,
        timeLimit,
      })),
      ...(content.hiddenTestCases ?? []).map((tc) => ({
        ...tc,
        isHidden: true,
        timeLimit,
      })),
    ];

    if (cases.length === 0) {
      return {
        ...sub,
        executionResult: { skipped: true, reason: 'no test cases configured' },
      };
    }

    try {
      const exec = await this.codeExecution.runRawTestCases(
        sub.code,
        language,
        cases,
      );
      return { ...sub, language, executionResult: exec };
    } catch (err) {
      this.logger.warn(
        `Screening code execution failed for step ${step.type}: ${err instanceof Error ? err.message : err}`,
      );
      return {
        ...sub,
        language,
        executionResult: {
          failed: true,
          error: err instanceof Error ? err.message : 'execution failed',
        },
      };
    }
  }

  /**
   * For SYSTEM_DESIGN submissions, persist the exported PNG to S3 (so reviewers can
   * see the actual diagram) and strip the base64 from the JSON before storing /
   * sending to the AI reviewer. Scene JSON stays inline so the AI can read element
   * structure and labels.
   */
  private async persistSystemDesignArtefacts(
    screeningId: string,
    stepId: string,
    submission: unknown,
  ): Promise<unknown> {
    const sub = (submission ?? {}) as {
      sceneJson?: unknown;
      pngBase64?: string;
      pngUrl?: string;
      rationale?: string;
    };

    let pngUrl = sub.pngUrl;
    if (!pngUrl && sub.pngBase64) {
      try {
        const b64 = sub.pngBase64.replace(/^data:image\/png;base64,/, '');
        const buffer = Buffer.from(b64, 'base64');
        pngUrl = await this.uploadService.uploadFile(
          buffer,
          'image/png',
          `screening/${screeningId}/${stepId}`,
        );
      } catch (err) {
        this.logger.warn(
          `System-design PNG upload failed: ${err instanceof Error ? err.message : err}`,
        );
      }
    }

    const { pngBase64: _drop, ...rest } = sub;
    return { ...rest, ...(pngUrl ? { pngUrl } : {}) };
  }

  // ─── Auto-complete stale interviews ─────────────────────────
  @Cron(CronExpression.EVERY_10_MINUTES)
  async handleStaleInterviews() {
    if (process.env.CRON_ENABLED === 'false') return;
    // Advisory lock: run on exactly one instance when horizontally scaled.
    await this.prisma.withAdvisoryLock(
      CRON_LOCK.NAMESPACE,
      CRON_LOCK.SCREENING_CLEANUP,
      () => this.runStaleInterviews(),
    );
  }

  private async runStaleInterviews() {
    const inProgressStatuses = [
      ScreeningStatus.IN_PROGRESS,
      ScreeningStatus.CHAT_IN_PROGRESS,
    ];

    const stale = await this.prisma.candidateScreening.findMany({
      where: {
        status: { in: inProgressStatuses },
        startedAt: { not: null },
      },
      include: { blueprint: { select: { phases: true } } },
    });

    for (const screening of stale) {
      const phases = screening.blueprint.phases as Array<{
        durationMinutes?: number;
      }> | null;
      const totalMinutes =
        phases?.reduce((sum, p) => sum + (p.durationMinutes || 10), 0) ?? 30;
      // Grace period: total duration + 10 minutes buffer
      const deadlineMs =
        screening.startedAt!.getTime() + (totalMinutes + 10) * 60_000;

      if (Date.now() > deadlineMs) {
        await this.prisma.candidateScreening.update({
          where: { id: screening.id },
          data: { status: ScreeningStatus.COMPLETED, completedAt: new Date() },
        });
        this.logger.warn(
          `Auto-completed stale interview ${screening.id} (started ${screening.startedAt?.toISOString()})`,
        );
      }
    }
  }
}
