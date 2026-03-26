import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { MailService } from '../mail/mail.service';
import { UploadService } from '../upload/upload.service';
import { CreateBlueprintDto, AddCandidateDto } from './dto/screening.dto';
import { buildBlueprintPrompt, buildScoringPrompt, buildCvAnalysisPrompt } from './screening-prompts';
import { Industry, ScreeningStatus } from '@prisma/client';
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
      include: { screenings: { orderBy: { createdAt: 'desc' }, take: 20 } },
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

    // Send invite email (using team invite as a template — will be replaced with dedicated screening email)
    await this.mailService.sendTeamInviteEmail(
      candidate.candidateEmail,
      candidate.candidateName,
      `${candidate.blueprint.role} Interview`,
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
    });
    if (!screening) throw new NotFoundException('Interview not found');
    return this.prisma.candidateScreening.update({
      where: { id: screening.id },
      data: {
        status: 'COMPLETED',
        interviewData,
        completedAt: new Date(),
      },
    });
  }

  // ─── Helpers ──────────────────────────────────────────────────

  private async ensureTeamMember(userId: string, teamId: string) {
    const member = await this.prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId } },
    });
    if (!member) throw new ForbiddenException('Not a member of this team');
  }
}
