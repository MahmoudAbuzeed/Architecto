import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { MailService } from '../mail/mail.service';
import { UploadService } from '../upload/upload.service';
import { CreateBlueprintDto, AddCandidateDto, UpdatePipelineConfigDto, UpdateCompanyStandardsDto, GenerateStandardsDto, CreateBatchDto, AddBatchCandidatesDto } from './dto/screening.dto';
import { buildBlueprintPrompt, buildScoringPrompt, buildCvAnalysisPrompt, buildCompanyStandardsPrompt, buildCvAnalysisWithStandardsPrompt } from './screening-prompts';
import { Industry, ScreeningStatus, BatchStatus } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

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

    const prompt = buildBlueprintPrompt(dto.industry, dto.role, dto.level);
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

    return this.prisma.interviewBlueprint.create({
      data: {
        teamId,
        title: dto.title,
        industry: dto.industry as Industry,
        role: dto.role,
        level: dto.level,
        phases: aiResult.phases ?? [],
        scoringCriteria: aiResult.scoringCriteria ?? {},
        redFlags: aiResult.redFlags ?? [],
        focusAreas: aiResult.focusAreas ?? [],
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

  // ─── Candidates ───────────────────────────────────────────────

  async addCandidate(userId: string, teamId: string, dto: AddCandidateDto) {
    await this.planLimitService.checkFeatureAccess(userId, 'candidateScreening');
    await this.ensureTeamMember(userId, teamId);
    const blueprint = await this.prisma.interviewBlueprint.findFirst({
      where: { id: dto.blueprintId, teamId },
    });
    if (!blueprint) throw new NotFoundException('Blueprint not found');

    const candidate = await this.prisma.candidateScreening.create({
      data: {
        teamId,
        blueprintId: dto.blueprintId,
        candidateName: dto.candidateName,
        candidateEmail: dto.candidateEmail,
        cvUrl: dto.cvUrl,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    // Auto-trigger CV analysis in the background if CV was provided
    if (dto.cvUrl) {
      this.analyzeCv(candidate.id, blueprint.industry, blueprint.role, userId).catch(() => {});
    }

    return candidate;
  }

  async analyzeCv(candidateId: string, industry: string, role: string, userId?: string) {
    const candidate = await this.prisma.candidateScreening.findUnique({
      where: { id: candidateId },
    });
    if (!candidate?.cvUrl) return;

    // Fetch the CV file from S3 as base64 for Claude's native document reading
    let document: { base64: string; mediaType: string };
    try {
      document = await this.uploadService.getFileAsBase64(candidate.cvUrl);
    } catch (err) {
      this.logger.warn(`Failed to fetch CV for candidate ${candidateId}: ${err}`);
      return;
    }

    const prompt = `Analyze this CV/resume for a ${role} position at a ${industry} company.

Return JSON:
{
  "fitScore": 0-100,
  "strengths": ["..."],
  "concerns": ["..."],
  "skillsMatch": { "matched": ["..."], "missing": ["..."] },
  "experienceRelevance": "high|medium|low",
  "summary": "2-3 sentence assessment"
}

Return ONLY valid JSON.`;

    const { text, usage } = await this.aiService.generateTextWithDocument(prompt, document, { maxTokens: 1500 });

    if (usage && userId) {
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

    this.logger.log(`CV analyzed for candidate ${candidateId}: fitScore=${analysis.fitScore}`);

    // Run post-CV automation (auto-invite or auto-reject based on pipeline config)
    await this.runPostCvAutomation(candidateId);
  }

  async listCandidates(userId: string, teamId: string, status?: string) {
    await this.ensureTeamMember(userId, teamId);
    return this.prisma.candidateScreening.findMany({
      where: {
        teamId,
        ...(status && { status: status as ScreeningStatus }),
      },
      include: { blueprint: { select: { title: true, role: true, industry: true } } },
      orderBy: { createdAt: 'desc' },
    });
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

    await this.mailService.sendScreeningInviteEmail(
      candidate.candidateEmail,
      candidate.candidateName,
      candidate.blueprint.role,
      interviewLink,
    ).catch(() => {});

    return this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: { status: 'INVITED', invitedAt: new Date() },
    });
  }

  async scoreCandidate(userId: string, teamId: string, candidateId: string) {
    await this.planLimitService.checkFeatureAccess(userId, 'candidateScreening');
    const candidate = await this.getCandidate(userId, teamId, candidateId);
    if (!candidate.interviewData) throw new NotFoundException('No interview data to score');

    const prompt = buildScoringPrompt(
      candidate.interviewData as object,
      {
        industry: candidate.blueprint.industry,
        role: candidate.blueprint.role,
        scoringCriteria: candidate.blueprint.scoringCriteria as object ?? {},
      },
    );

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
        status: 'SCORED',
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
      include: { blueprint: { select: { title: true, role: true, industry: true, phases: true } } },
    });
    if (!screening) throw new NotFoundException('Interview not found');
    if (screening.expiresAt && screening.expiresAt < new Date()) {
      throw new ForbiddenException('Interview link has expired');
    }
    return {
      candidateName: screening.candidateName,
      role: screening.blueprint.role,
      industry: screening.blueprint.industry,
      title: screening.blueprint.title,
      phases: screening.blueprint.phases,
      status: screening.status,
    };
  }

  async startInterview(token: string) {
    const screening = await this.prisma.candidateScreening.findUnique({
      where: { interviewToken: token },
    });
    if (!screening) throw new NotFoundException('Interview not found');
    return this.prisma.candidateScreening.update({
      where: { id: screening.id },
      data: { status: 'IN_PROGRESS', startedAt: new Date() },
    });
  }

  async completeInterview(token: string, interviewData: object) {
    const screening = await this.prisma.candidateScreening.findUnique({
      where: { interviewToken: token },
      include: { blueprint: { include: { pipelineConfig: true } } },
    });
    if (!screening) throw new NotFoundException('Interview not found');

    const updated = await this.prisma.candidateScreening.update({
      where: { id: screening.id },
      data: {
        status: 'COMPLETED',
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

    return updated;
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
      include: { blueprint: true },
    });
    if (!batch) throw new NotFoundException('Batch not found');

    // Load company standards for enhanced CV analysis
    const standards = await this.prisma.companyStandards.findUnique({ where: { teamId } });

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
    if (batch.status === 'DRAFT') {
      await this.prisma.screeningBatch.update({
        where: { id: batchId },
        data: { status: 'CV_REVIEW' },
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

    // Process all candidates with CV scores
    for (const cand of batch.candidates) {
      if (cand.status !== 'PENDING') continue;
      const fitScore = cand.cvFitScore ?? 0;

      if (fitScore >= cvThreshold) {
        // Pass CV - invite to interview
        const interviewLink = `${frontendUrl}/screening/interview/${cand.interviewToken}`;
        await this.mailService.sendScreeningInviteEmail(
          cand.candidateEmail, cand.candidateName, batch.blueprint.role, interviewLink,
        ).catch(() => {});
        await this.prisma.candidateScreening.update({
          where: { id: cand.id },
          data: { status: 'INVITED', invitedAt: new Date() },
        });
      } else if (config?.autoRejectBelowCv) {
        // Reject - CV doesn't meet threshold
        await this.mailService.sendScreeningRejectedEmail(
          cand.candidateEmail, cand.candidateName, batch.blueprint.role,
        ).catch(() => {});
        await this.prisma.candidateScreening.update({
          where: { id: cand.id },
          data: { status: 'CV_REJECTED' },
        });
      }
    }

    // Move batch to INTERVIEWING
    await this.prisma.screeningBatch.update({
      where: { id: batchId },
      data: { status: 'INTERVIEWING' },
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
    const toScore = batch.candidates.filter((c) => c.status === 'COMPLETED');
    for (const cand of toScore) {
      await this.autoScoreCandidate(cand.id, batch.blueprint);
    }

    // Re-fetch to get updated scores
    const updatedBatch = await this.prisma.screeningBatch.findFirst({
      where: { id: batchId },
      include: { candidates: true, blueprint: true },
    });
    if (!updatedBatch) throw new NotFoundException('Batch not found');

    // Evaluate all scored candidates
    for (const cand of updatedBatch.candidates) {
      if (cand.status !== 'SCORED') continue;
      const score = cand.overallScore ?? 0;

      if (score >= interviewThreshold) {
        await this.prisma.candidateScreening.update({
          where: { id: cand.id },
          data: { status: 'PASSED' },
        });
        await this.mailService.sendScreeningPassedEmail(
          cand.candidateEmail, cand.candidateName, updatedBatch.blueprint.role,
        ).catch(() => {});
      } else {
        await this.prisma.candidateScreening.update({
          where: { id: cand.id },
          data: { status: 'REJECTED' },
        });
        await this.mailService.sendScreeningRejectedEmail(
          cand.candidateEmail, cand.candidateName, updatedBatch.blueprint.role,
        ).catch(() => {});
      }
    }

    // Mark batch as completed
    await this.prisma.screeningBatch.update({
      where: { id: batchId },
      data: { status: 'COMPLETED', evaluatedAt: new Date() },
    });

    return this.getBatch(userId, teamId, batchId);
  }

  // Enhanced CV analysis with company standards
  private async analyzeCvWithStandards(
    candidateId: string, industry: string, role: string, userId: string,
    standards: { cultureValues: string[]; techStack: string[]; mustHaveSkills: string[]; niceToHaveSkills: string[]; experienceRange: string | null; workStyle: string | null } | null,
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

    const prompt = buildCvAnalysisWithStandardsPrompt(industry, role, standards ? {
      cultureValues: standards.cultureValues,
      techStack: standards.techStack,
      mustHaveSkills: standards.mustHaveSkills,
      niceToHaveSkills: standards.niceToHaveSkills,
      experienceRange: standards.experienceRange ?? undefined,
      workStyle: standards.workStyle ?? undefined,
    } : undefined);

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
  }

  // ─── Manual Actions ─────────────────────────────────────────

  async promoteCandidate(userId: string, teamId: string, candidateId: string, notes?: string) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);
    const newStatus = this.getPromotionStatus(candidate.status as ScreeningStatus);
    if (newStatus === candidate.status) return candidate;

    const updated = await this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: { status: newStatus, ...(notes && { teamNotes: notes }) },
      include: { blueprint: { select: { title: true, role: true, industry: true } } },
    });

    // Send appropriate email based on new status
    if (newStatus === 'INVITED') {
      const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:5173';
      const interviewLink = `${frontendUrl}/screening/interview/${candidate.interviewToken}`;
      await this.mailService.sendScreeningInviteEmail(
        candidate.candidateEmail, candidate.candidateName, candidate.blueprint.role, interviewLink,
      ).catch(() => {});
    } else if (newStatus === 'PASSED' || newStatus === 'HIRED') {
      await this.mailService.sendScreeningPassedEmail(
        candidate.candidateEmail, candidate.candidateName, candidate.blueprint.role,
      ).catch(() => {});
    }

    return updated;
  }

  async rejectCandidate(userId: string, teamId: string, candidateId: string, notes?: string) {
    const candidate = await this.getCandidate(userId, teamId, candidateId);

    const updated = await this.prisma.candidateScreening.update({
      where: { id: candidateId },
      data: {
        status: 'REJECTED',
        teamDecision: 'REJECTED',
        ...(notes && { teamNotes: notes }),
      },
      include: { blueprint: { select: { title: true, role: true, industry: true } } },
    });

    await this.mailService.sendScreeningRejectedEmail(
      candidate.candidateEmail, candidate.candidateName, candidate.blueprint.role,
    ).catch(() => {});

    return updated;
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
        data: { status: 'CV_REJECTED' },
      });
      await this.mailService.sendScreeningRejectedEmail(
        candidate.candidateEmail, candidate.candidateName, candidate.blueprint.role,
      ).catch(() => {});
      this.logger.log(`Auto-rejected candidate ${candidateId}: cvFitScore=${fitScore} < threshold=${config.cvScoreThreshold}`);
      return;
    }

    if (config.autoInvite && fitScore >= config.cvScoreThreshold) {
      const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:5173';
      const interviewLink = `${frontendUrl}/screening/interview/${candidate.interviewToken}`;
      await this.mailService.sendScreeningInviteEmail(
        candidate.candidateEmail, candidate.candidateName, candidate.blueprint.role, interviewLink,
      ).catch(() => {});
      await this.prisma.candidateScreening.update({
        where: { id: candidateId },
        data: { status: 'INVITED', invitedAt: new Date() },
      });
      this.logger.log(`Auto-invited candidate ${candidateId}: cvFitScore=${fitScore} >= threshold=${config.cvScoreThreshold}`);
    }
  }

  private async autoScoreCandidate(candidateId: string, blueprint: { createdBy: string; industry: string; role: string; scoringCriteria: unknown }) {
    const candidate = await this.prisma.candidateScreening.findUnique({ where: { id: candidateId } });
    if (!candidate?.interviewData) return;

    const prompt = buildScoringPrompt(
      candidate.interviewData as object,
      {
        industry: blueprint.industry,
        role: blueprint.role,
        scoringCriteria: (blueprint.scoringCriteria as object) ?? {},
      },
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
        status: 'SCORED',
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
      await this.prisma.candidateScreening.update({
        where: { id: candidateId },
        data: { status: 'PASSED' },
      });
      await this.mailService.sendScreeningPassedEmail(
        candidate.candidateEmail, candidate.candidateName, candidate.blueprint.role,
      ).catch(() => {});
      this.logger.log(`Auto-passed candidate ${candidateId}: score=${score} >= threshold=${config.interviewScoreThreshold}`);
    } else if (config.autoRejectBelowInterview) {
      await this.prisma.candidateScreening.update({
        where: { id: candidateId },
        data: { status: 'REJECTED' },
      });
      await this.mailService.sendScreeningRejectedEmail(
        candidate.candidateEmail, candidate.candidateName, candidate.blueprint.role,
      ).catch(() => {});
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
}
