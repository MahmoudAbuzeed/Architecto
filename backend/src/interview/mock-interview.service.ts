import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AiService } from '../ai/ai.service.js';
import { CreditsService } from '../credits/credits.service.js';
import { PlanLimitService } from '../subscription/plan-limit.service.js';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception.js';
import {
  MockInterviewRole,
  MockInterviewLevel,
  MockInterviewPhaseType,
  MockInterviewStatus,
  SessionMode,
  Prisma,
} from '@prisma/client';
import {
  MOCK_TRACKS,
  getTrackConfig,
  isValidRoleLevel,
  getPhaseLabel,
  getTotalDuration,
  LEVEL_LABELS,
  LEVEL_DURATION_MULTIPLIER,
  type MockPhaseConfig,
} from './mock-tracks.config.js';
import { buildMockPhasePrompt } from './mock-interview-prompts.js';
import {
  buildLanguageInstruction,
  SUPPORTED_LANGUAGE_CODES,
} from '../chat/chat.service.js';
import { parseJson } from '../common/parsers/parse-json.js';
import { MockRoleValidationSchema } from './parsers/mock-role-validation.schema.js';

export interface CustomRoleValidation {
  valid: boolean;
  reason?: string;
  track?: {
    label: string;
    category: 'engineering' | 'management' | 'product_agile' | 'design_ux';
    description: string;
    validLevels: { level: MockInterviewLevel; label: string }[];
    phases: {
      phaseType: MockInterviewPhaseType;
      label: string;
      durationMinutes: number;
      weight: number;
    }[];
  };
}

@Injectable()
export class MockInterviewService {
  private readonly logger = new Logger(MockInterviewService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
    private readonly creditsService: CreditsService,
    private readonly planLimitService: PlanLimitService,
  ) {}

  // ─── Get Available Tracks ──────────────────────────────────────

  getAvailableTracks() {
    return MOCK_TRACKS.map((track) => ({
      role: track.role,
      label: track.label,
      category: track.category,
      description: track.description,
      validLevels: track.validLevels.map((l) => ({
        level: l,
        label: LEVEL_LABELS[l],
      })),
      phases: track.phases.map((p) => ({
        phaseType: p.phaseType,
        label: getPhaseLabel(p.phaseType),
        durationMinutes: p.durationMinutes,
      })),
    }));
  }

  // ─── Validate Custom Role ─────────────────────────────────────

  async validateCustomRole(
    userId: string,
    title: string,
  ): Promise<CustomRoleValidation> {
    const trimmed = title.trim();
    if (!trimmed || trimmed.length < 3 || trimmed.length > 100) {
      return {
        valid: false,
        reason: 'Role title must be between 3 and 100 characters.',
      };
    }

    const phaseTypes = Object.values(MockInterviewPhaseType).join(', ');
    const levelValues = Object.values(MockInterviewLevel).join(', ');

    const systemPrompt = `You are a role validation assistant. The user will provide a job/role title. You must determine if it is a legitimate professional role and, if so, generate interview configuration for it.

Rules:
- ONLY accept real professional roles (e.g., "DevRel Engineer", "Solutions Architect", "Technical Writer", "Growth Hacker", "Data Analyst")
- REJECT nonsense, offensive content, jokes, or non-professional titles (e.g., "asdf", "pizza lover", "hacker", "god")
- REJECT overly vague titles (e.g., "worker", "employee")

If valid, respond with EXACTLY this JSON (no extra text):
\`\`\`json
{
  "valid": true,
  "label": "<proper formatted title, e.g. 'DevRel Engineer'>",
  "category": "<one of: engineering, management, product_agile, design_ux>",
  "description": "<1-2 sentence description of what this role does and key skills>",
  "validLevels": [<array of valid levels from: ${levelValues}>],
  "phases": [
    { "phaseType": "<from: ${phaseTypes}>", "durationMinutes": <10-25>, "weight": <1-2> }
  ]
}
\`\`\`

Phase guidelines:
- Always start with BEHAVIORAL
- Pick 3-5 total phases that are most relevant to this role
- Use weight 2 for the most important phases, weight 1 for secondary ones

If invalid, respond with:
\`\`\`json
{
  "valid": false,
  "reason": "<brief explanation why this is not a valid professional role>"
}
\`\`\``;

    try {
      // Free users get their one mock interview creditless (they have 0 credits);
      // this role-validation call is the first step of creating a custom-role
      // mock, so it must be free too or the free taste is unreachable. Gate on
      // still being eligible for the free mock so it can't be hammered after the
      // taste is spent. Free users also run on the light model for cost parity.
      const isFreeUser =
        (await this.planLimitService.getLearnModelTier(userId)) === 'light';
      const creditless =
        isFreeUser &&
        !(await this.planLimitService.isFreeMockInterviewLocked(userId));
      if (!creditless) {
        await this.creditsService.checkBalance(userId);
      }
      const { text, usage } = await this.aiService.chatWithCustomPrompt(
        systemPrompt,
        [{ role: 'user', content: `Role title: "${trimmed}"` }],
        { useLight: isFreeUser },
      );

      if (usage && !creditless) {
        await this.creditsService.deductCredits(userId, usage.creditsUsed, {
          feature: 'mock_role_validation',
          inputTokens: usage.inputTokens,
          outputTokens: usage.outputTokens,
          model: usage.model,
          creditMultiplier: usage.creditMultiplier,
        });
      }

      const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
      if (!jsonMatch) {
        return {
          valid: false,
          reason: 'Could not validate this role. Please try a different title.',
        };
      }

      const data = parseJson(
        MockRoleValidationSchema,
        JSON.parse(jsonMatch[1]),
        'mockInterview.validateCustomRole',
        {},
      );

      if (!data.valid) {
        return {
          valid: false,
          reason:
            data.reason ??
            'This does not appear to be a valid professional role.',
        };
      }

      // Validate the AI returned proper enum values
      const validPhaseTypes = Object.values(MockInterviewPhaseType) as string[];
      const validLevels = Object.values(MockInterviewLevel) as string[];

      const phases = (data.phases ?? [])
        .filter((p) => validPhaseTypes.includes(p.phaseType))
        .map((p) => ({
          phaseType: p.phaseType as MockInterviewPhaseType,
          label: getPhaseLabel(p.phaseType as MockInterviewPhaseType),
          durationMinutes: Math.min(30, Math.max(5, p.durationMinutes ?? 15)),
          weight: Math.min(3, Math.max(1, p.weight ?? 1)),
        }));

      if (phases.length < 2) {
        return {
          valid: false,
          reason:
            'Could not generate a valid interview structure for this role.',
        };
      }

      const filteredLevels = (data.validLevels ?? [])
        .filter((l) => validLevels.includes(l))
        .map((l) => ({
          level: l as MockInterviewLevel,
          label: LEVEL_LABELS[l as MockInterviewLevel],
        }));

      if (filteredLevels.length === 0) {
        return {
          valid: false,
          reason: 'Could not determine appropriate levels for this role.',
        };
      }

      this.logger.log(
        `Custom role validated: "${trimmed}" → ${data.label} (${data.category})`,
      );

      const validCategories = [
        'engineering',
        'management',
        'product_agile',
        'design_ux',
      ] as const;
      type ValidCategory = (typeof validCategories)[number];
      const category: ValidCategory =
        data.category &&
        (validCategories as readonly string[]).includes(data.category)
          ? (data.category as ValidCategory)
          : 'engineering';
      return {
        valid: true,
        track: {
          label: data.label ?? trimmed,
          category,
          description: data.description ?? `Custom role: ${trimmed}`,
          validLevels: filteredLevels,
          phases,
        },
      };
    } catch (error) {
      this.logger.warn('Custom role validation failed', error);
      return { valid: false, reason: 'Validation failed. Please try again.' };
    }
  }

  // ─── Start Mock Interview ─────────────────────────────────────

  async startMockInterview(
    userId: string,
    role: MockInterviewRole,
    level: MockInterviewLevel,
    language?: string,
    customRoleTitle?: string,
    customTrack?: {
      label: string;
      category: string;
      description: string;
      phases: {
        phaseType: MockInterviewPhaseType;
        durationMinutes: number;
        weight: number;
      }[];
    },
  ) {
    // Freemium "taste once": a free user gets one mock interview, then it's
    // locked behind an upgrade. Independent of the interview-prep taste, so a
    // free user gets one of each. Paid tiers get unlimited.
    if (await this.planLimitService.isFreeMockInterviewLocked(userId)) {
      throw new UpgradeRequiredException(
        "You've used your free mock interview. Upgrade to Pro to keep going.",
      );
    }
    await this.planLimitService.claimFreeTaste(userId, 'mock');
    // Enforce the plan's monthly mock-interview allowance before creating one.
    // The limit is defined per plan (free = capped) but was previously unenforced.
    await this.planLimitService.checkUsageLimit(
      userId,
      'mockInterviewsPerMonth',
    );

    // For custom roles, validate we have the custom track config
    if (role === MockInterviewRole.CUSTOM) {
      if (!customRoleTitle || !customTrack || !customTrack.phases?.length) {
        throw new BadRequestException(
          'Custom role requires customRoleTitle and customTrack with phases',
        );
      }
      // customRoleTitle is free text that reaches the model — bound its length.
      if (customRoleTitle.length > 200) {
        throw new BadRequestException('customRoleTitle is too long (max 200).');
      }
    } else {
      // Validate role+level combination for predefined roles
      if (!isValidRoleLevel(role, level)) {
        throw new BadRequestException(
          `Level "${level}" is not valid for role "${role}"`,
        );
      }
    }

    const isCustom = role === MockInterviewRole.CUSTOM;
    const track = isCustom ? null : getTrackConfig(role)!;
    const trackLabel = isCustom ? customRoleTitle! : track!.label;
    const trackPhases: MockPhaseConfig[] = isCustom
      ? customTrack!.phases.map((p) => ({
          phaseType: p.phaseType,
          durationMinutes: p.durationMinutes,
          weight: p.weight,
        }))
      : track!.phases;
    const lang =
      language && SUPPORTED_LANGUAGE_CODES.includes(language) ? language : 'en';

    // Count previous attempts for this user+role+level
    const where: Prisma.MockInterviewWhereInput = { userId, role, level };
    if (isCustom) where.customRoleTitle = customRoleTitle;
    const previousAttempts = await this.prisma.mockInterview.count({ where });

    // Create the mock interview
    const mockInterview = await this.prisma.mockInterview.create({
      data: {
        userId,
        role,
        customRoleTitle: isCustom ? customRoleTitle : null,
        customRoleDesc: isCustom ? customTrack!.description : null,
        level,
        language: lang,
        attemptNumber: previousAttempts + 1,
        phases: {
          create: trackPhases.map((phase, index) => {
            const multiplier = LEVEL_DURATION_MULTIPLIER[level];
            return {
              phaseType: phase.phaseType,
              phaseOrder: index + 1,
              durationMinutes: Math.round(phase.durationMinutes * multiplier),
            };
          }),
        },
      },
      include: {
        phases: { orderBy: { phaseOrder: 'asc' } },
      },
    });

    this.logger.log(
      `Started mock interview for user ${userId}: ${trackLabel} (${LEVEL_LABELS[level]}), attempt #${previousAttempts + 1}`,
    );

    return {
      id: mockInterview.id,
      role: mockInterview.role,
      level: mockInterview.level,
      roleLabel: trackLabel,
      levelLabel: LEVEL_LABELS[level],
      attemptNumber: mockInterview.attemptNumber,
      totalDuration: getTotalDuration(trackPhases, level),
      phases: mockInterview.phases.map((p) => ({
        id: p.id,
        phaseType: p.phaseType,
        phaseLabel: getPhaseLabel(p.phaseType),
        phaseOrder: p.phaseOrder,
        durationMinutes: p.durationMinutes,
        status: p.status,
      })),
    };
  }

  // ─── Start a Phase ────────────────────────────────────────────

  async startPhase(
    userId: string,
    mockInterviewId: string,
    phaseOrder: number,
  ) {
    const mockInterview = await this.prisma.mockInterview.findUnique({
      where: { id: mockInterviewId },
      include: {
        phases: { orderBy: { phaseOrder: 'asc' } },
      },
    });

    if (!mockInterview || mockInterview.userId !== userId) {
      throw new NotFoundException('Mock interview not found');
    }

    if (mockInterview.status !== MockInterviewStatus.IN_PROGRESS) {
      throw new BadRequestException('This mock interview is no longer active');
    }

    const phase = mockInterview.phases.find((p) => p.phaseOrder === phaseOrder);
    if (!phase) {
      throw new NotFoundException(`Phase ${phaseOrder} not found`);
    }

    // If already started, return the existing session
    if (phase.sessionId) {
      return { sessionId: phase.sessionId, phaseId: phase.id };
    }

    // Ensure previous phases are completed (sequential order)
    if (phaseOrder > 1) {
      const previousPhase = mockInterview.phases.find(
        (p) => p.phaseOrder === phaseOrder - 1,
      );
      if (
        previousPhase &&
        previousPhase.status !== MockInterviewStatus.COMPLETED
      ) {
        throw new BadRequestException(
          'Please complete the previous phase first',
        );
      }
    }

    // Collect used topics from all previous interviews for this user+role+level
    const previousInterviews = await this.prisma.mockInterview.findMany({
      where: { userId, role: mockInterview.role, level: mockInterview.level },
      select: { topicsUsed: true },
    });
    const allUsedTopics = previousInterviews.flatMap((m) => m.topicsUsed);
    // Also include topics from current interview
    allUsedTopics.push(...mockInterview.topicsUsed);

    const isCustom = mockInterview.role === MockInterviewRole.CUSTOM;
    const track = isCustom ? null : getTrackConfig(mockInterview.role);
    const roleLabel = isCustom
      ? mockInterview.customRoleTitle || 'Custom Role'
      : track!.label;
    const lang = mockInterview.language;

    // Create the DesignSession for this phase
    const session = await this.prisma.designSession.create({
      data: {
        title: `Mock Interview: ${roleLabel} (${LEVEL_LABELS[mockInterview.level]}) — ${getPhaseLabel(phase.phaseType)}`,
        mode: SessionMode.INTERVIEW,
        language: lang,
        userId,
      },
    });

    // Build the phase-specific AI prompt
    const systemPrompt =
      buildMockPhasePrompt(
        mockInterview.role,
        mockInterview.level,
        phase.phaseType,
        phase.durationMinutes,
        allUsedTopics,
        roleLabel,
        isCustom ? mockInterview.customRoleDesc || undefined : undefined,
      ) + buildLanguageInstruction(lang);

    await this.prisma.message.create({
      data: {
        role: 'SYSTEM',
        content: systemPrompt,
        sessionId: session.id,
      },
    });

    // Link session to phase
    await this.prisma.mockInterviewPhase.update({
      where: { id: phase.id },
      data: {
        sessionId: session.id,
        status: MockInterviewStatus.IN_PROGRESS,
        startedAt: new Date(),
      },
    });

    // Update current phase on the mock interview
    await this.prisma.mockInterview.update({
      where: { id: mockInterviewId },
      data: { currentPhase: phaseOrder },
    });

    this.logger.log(
      `Started phase ${phaseOrder} (${getPhaseLabel(phase.phaseType)}) for mock interview ${mockInterviewId}, session ${session.id}`,
    );

    return { sessionId: session.id, phaseId: phase.id };
  }

  // ─── Complete a Phase ─────────────────────────────────────────

  async completePhase(
    sessionId: string,
    scores: {
      score: number;
      topicCovered: string;
      feedback: Record<string, string>;
      strengths: string[];
      improvements: string[];
    },
  ) {
    const phase = await this.prisma.mockInterviewPhase.findUnique({
      where: { sessionId },
      include: {
        mockInterview: {
          include: { phases: { orderBy: { phaseOrder: 'asc' } } },
        },
      },
    });

    if (!phase) {
      this.logger.warn(
        `No mock interview phase found for session ${sessionId}`,
      );
      return;
    }

    const durationSeconds = phase.startedAt
      ? Math.floor((Date.now() - new Date(phase.startedAt).getTime()) / 1000)
      : null;

    // Update the phase with scores
    await this.prisma.mockInterviewPhase.update({
      where: { id: phase.id },
      data: {
        status: MockInterviewStatus.COMPLETED,
        score: scores.score,
        feedback: scores.feedback,
        strengths: scores.strengths,
        improvements: scores.improvements,
        topicFocus: scores.topicCovered,
        durationSeconds,
        completedAt: new Date(),
      },
    });

    // Mark the session as completed
    await this.prisma.designSession.update({
      where: { id: sessionId },
      data: { status: 'COMPLETED' },
    });

    // Add the topic to the mock interview's topicsUsed
    await this.prisma.mockInterview.update({
      where: { id: phase.mockInterviewId },
      data: {
        topicsUsed: { push: scores.topicCovered },
      },
    });

    this.logger.log(
      `Completed phase ${phase.phaseOrder} (${getPhaseLabel(phase.phaseType)}) for mock interview ${phase.mockInterviewId}, score: ${scores.score}/10`,
    );

    // Check if all phases are completed
    const allPhases = phase.mockInterview.phases;
    const completedCount = allPhases.filter(
      (p) => p.status === MockInterviewStatus.COMPLETED || p.id === phase.id,
    ).length;

    if (completedCount >= allPhases.length) {
      await this.completeMockInterview(phase.mockInterviewId);
    }
  }

  // ─── Complete Mock Interview ──────────────────────────────────

  private async completeMockInterview(mockInterviewId: string) {
    const mockInterview = await this.prisma.mockInterview.findUnique({
      where: { id: mockInterviewId },
      include: {
        phases: { orderBy: { phaseOrder: 'asc' } },
      },
    });

    if (!mockInterview) return;

    const track = getTrackConfig(mockInterview.role);
    if (!track) return;

    // Calculate weighted overall score
    let totalWeight = 0;
    let weightedScore = 0;

    for (const phase of mockInterview.phases) {
      const phaseConfig = track.phases.find(
        (p) => p.phaseType === phase.phaseType,
      );
      const weight = phaseConfig?.weight ?? 1;
      const score = phase.score ?? 0;
      weightedScore += score * weight;
      totalWeight += weight;
    }

    const overallScore =
      totalWeight > 0 ? Math.round((weightedScore / totalWeight) * 10) / 10 : 0;

    // Build overall feedback
    const overallFeedback = {
      phases: mockInterview.phases.map((p) => ({
        phaseType: p.phaseType,
        phaseLabel: getPhaseLabel(p.phaseType),
        score: p.score,
        feedback: p.feedback,
        strengths: p.strengths,
        improvements: p.improvements,
        topicFocus: p.topicFocus,
        durationSeconds: p.durationSeconds,
      })),
      overallScore,
      summary: `Mock interview completed for ${track.label} (${LEVEL_LABELS[mockInterview.level]}). Overall score: ${overallScore}/10.`,
    };

    await this.prisma.mockInterview.update({
      where: { id: mockInterviewId },
      data: {
        status: MockInterviewStatus.COMPLETED,
        overallScore,
        overallFeedback,
        completedAt: new Date(),
      },
    });

    this.logger.log(
      `Mock interview ${mockInterviewId} completed. Overall score: ${overallScore}/10`,
    );
  }

  // ─── Get Mock Interviews ──────────────────────────────────────

  async getMockInterviews(
    userId: string,
    filters?: {
      role?: MockInterviewRole;
      level?: MockInterviewLevel;
      status?: MockInterviewStatus;
    },
  ) {
    const where: Prisma.MockInterviewWhereInput = { userId };
    if (filters?.role) where.role = filters.role;
    if (filters?.level) where.level = filters.level;
    if (filters?.status) where.status = filters.status;

    const interviews = await this.prisma.mockInterview.findMany({
      where,
      include: {
        phases: {
          orderBy: { phaseOrder: 'asc' },
          select: {
            id: true,
            phaseType: true,
            phaseOrder: true,
            status: true,
            score: true,
            durationMinutes: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return interviews.map((interview) => {
      const track = getTrackConfig(interview.role);
      return {
        id: interview.id,
        role: interview.role,
        roleLabel: interview.customRoleTitle || track?.label || interview.role,
        level: interview.level,
        levelLabel: LEVEL_LABELS[interview.level],
        status: interview.status,
        attemptNumber: interview.attemptNumber,
        currentPhase: interview.currentPhase,
        overallScore: interview.overallScore,
        completedAt: interview.completedAt,
        createdAt: interview.createdAt,
        phases: interview.phases.map((p) => ({
          id: p.id,
          phaseType: p.phaseType,
          phaseLabel: getPhaseLabel(p.phaseType),
          phaseOrder: p.phaseOrder,
          status: p.status,
          score: p.score,
          durationMinutes: p.durationMinutes,
        })),
      };
    });
  }

  // ─── Get Mock Interview Detail ────────────────────────────────

  async getMockInterviewDetail(mockInterviewId: string, userId: string) {
    const interview = await this.prisma.mockInterview.findUnique({
      where: { id: mockInterviewId },
      include: {
        phases: {
          orderBy: { phaseOrder: 'asc' },
          include: {
            session: {
              select: { id: true, title: true, status: true },
            },
          },
        },
      },
    });

    if (!interview || interview.userId !== userId) {
      throw new NotFoundException('Mock interview not found');
    }

    const track = getTrackConfig(interview.role);

    return {
      id: interview.id,
      role: interview.role,
      roleLabel: track?.label ?? interview.role,
      level: interview.level,
      levelLabel: LEVEL_LABELS[interview.level],
      category: track?.category,
      status: interview.status,
      attemptNumber: interview.attemptNumber,
      currentPhase: interview.currentPhase,
      overallScore: interview.overallScore,
      overallFeedback: interview.overallFeedback,
      language: interview.language,
      completedAt: interview.completedAt,
      createdAt: interview.createdAt,
      phases: interview.phases.map((p) => ({
        id: p.id,
        phaseType: p.phaseType,
        phaseLabel: getPhaseLabel(p.phaseType),
        phaseOrder: p.phaseOrder,
        durationMinutes: p.durationMinutes,
        status: p.status,
        score: p.score,
        feedback: p.feedback,
        strengths: p.strengths,
        improvements: p.improvements,
        topicFocus: p.topicFocus,
        durationSeconds: p.durationSeconds,
        sessionId: p.sessionId,
        sessionStatus: p.session?.status,
        startedAt: p.startedAt,
        completedAt: p.completedAt,
      })),
    };
  }

  // ─── Get Mock Interview Stats ─────────────────────────────────

  async getMockInterviewStats(userId: string) {
    const interviews = await this.prisma.mockInterview.findMany({
      where: { userId, status: MockInterviewStatus.COMPLETED },
      select: {
        role: true,
        level: true,
        overallScore: true,
        completedAt: true,
      },
      orderBy: { completedAt: 'desc' },
    });

    const totalCompleted = interviews.length;
    const scores = interviews
      .map((i) => i.overallScore)
      .filter((s): s is number => s !== null);
    const averageScore =
      scores.length > 0
        ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) /
          10
        : null;
    const bestScore = scores.length > 0 ? Math.max(...scores) : null;

    // Stats by role
    const byRole: Record<
      string,
      { count: number; avgScore: number | null; bestScore: number | null }
    > = {};
    for (const interview of interviews) {
      const track = getTrackConfig(interview.role);
      const key = track?.label ?? interview.role;
      if (!byRole[key]) {
        byRole[key] = { count: 0, avgScore: null, bestScore: null };
      }
      byRole[key].count++;
      const s = interview.overallScore;
      if (s !== null) {
        const existing = byRole[key];
        const prevTotal = (existing.avgScore ?? 0) * (existing.count - 1);
        existing.avgScore =
          Math.round(((prevTotal + s) / existing.count) * 10) / 10;
        existing.bestScore = Math.max(existing.bestScore ?? 0, s);
      }
    }

    // Recent interviews
    const recent = interviews.slice(0, 10).map((i) => ({
      role: i.role,
      roleLabel: getTrackConfig(i.role)?.label ?? i.role,
      level: i.level,
      levelLabel: LEVEL_LABELS[i.level],
      score: i.overallScore,
      completedAt: i.completedAt,
    }));

    return {
      totalCompleted,
      averageScore,
      bestScore,
      byRole,
      recent,
    };
  }

  // ─── Abandon Mock Interview ───────────────────────────────────

  async abandonMockInterview(userId: string, mockInterviewId: string) {
    const interview = await this.prisma.mockInterview.findUnique({
      where: { id: mockInterviewId },
    });

    if (!interview || interview.userId !== userId) {
      throw new NotFoundException('Mock interview not found');
    }

    if (interview.status !== MockInterviewStatus.IN_PROGRESS) {
      throw new BadRequestException(
        'Only in-progress interviews can be abandoned',
      );
    }

    await this.prisma.mockInterview.update({
      where: { id: mockInterviewId },
      data: { status: MockInterviewStatus.ABANDONED },
    });

    // Also mark any in-progress phases as abandoned
    await this.prisma.mockInterviewPhase.updateMany({
      where: {
        mockInterviewId,
        status: MockInterviewStatus.IN_PROGRESS,
      },
      data: { status: MockInterviewStatus.ABANDONED },
    });

    this.logger.log(
      `Mock interview ${mockInterviewId} abandoned by user ${userId}`,
    );
  }

  // ─── Check if Session Belongs to Mock Interview ───────────────

  async isMockInterviewSession(sessionId: string): Promise<boolean> {
    const phase = await this.prisma.mockInterviewPhase.findUnique({
      where: { sessionId },
    });
    return !!phase;
  }

  // ─── Get Mock Phase System Prompt ─────────────────────────────

  async getMockPhaseSystemPrompt(sessionId: string): Promise<string | null> {
    const message = await this.prisma.message.findFirst({
      where: { sessionId, role: 'SYSTEM' },
      orderBy: { createdAt: 'asc' },
    });
    return message?.content ?? null;
  }
}
