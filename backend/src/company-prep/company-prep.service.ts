import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { UpgradeRequiredException } from '../common/exceptions/upgrade-required.exception';
import { CreateCompanyPrepDto } from './dto/create-company-prep.dto';
import { buildCompanyPrepPrompt } from './company-prep-prompts';
import { Industry } from '@prisma/client';

// How many company preps a free user gets in total ("taste once"): one company
// profile, generated once with no credit cost. Then it's Pro-only.
const FREE_COMPANY_PREP_LIMIT = Number(
  process.env.FREE_COMPANY_PREP_LIMIT ?? 1,
);

@Injectable()
export class CompanyPrepService {
  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private creditsService: CreditsService,
    private planLimit: PlanLimitService,
  ) {}

  async create(userId: string, dto: CreateCompanyPrepDto) {
    // Free tier gets one company prep; creating a second prompts an upgrade.
    const plan = await this.planLimit.getUserPlan(userId);
    if (plan.price === 0) {
      const existing = await this.prisma.companyPrepProfile.count({
        where: { userId },
      });
      if (existing >= FREE_COMPANY_PREP_LIMIT) {
        throw new UpgradeRequiredException(
          "You've used your free company prep. Upgrade to Pro to add more companies.",
        );
      }
    }

    return this.prisma.companyPrepProfile.create({
      data: {
        userId,
        companyName: dto.companyName,
        companyUrl: dto.companyUrl,
        jobDescription: dto.jobDescription,
        industry: dto.industry as Industry | undefined,
      },
    });
  }

  async list(userId: string) {
    return this.prisma.companyPrepProfile.findMany({
      where: { userId, status: 'active' },
      orderBy: { createdAt: 'desc' },
    });
  }

  async get(id: string, userId: string) {
    const profile = await this.prisma.companyPrepProfile.findFirst({
      where: { id, userId },
    });
    if (!profile) throw new NotFoundException('Company prep profile not found');
    return profile;
  }

  async generatePlan(id: string, userId: string) {
    const profile = await this.get(id, userId);

    // Free tier gets one creditless plan generation. Regenerating an
    // already-generated plan is a Pro feature; paid tiers pay credits as usual.
    const plan = await this.planLimit.getUserPlan(userId);
    const isFreeUser = plan.price === 0;
    if (isFreeUser) {
      if (profile.prepPlan) {
        throw new UpgradeRequiredException(
          "You've used your free company prep. Upgrade to Pro to refine and build more.",
        );
      }
    } else {
      await this.creditsService.checkBalance(userId);
    }

    const prompt = buildCompanyPrepPrompt(
      profile.companyName,
      profile.industry ?? undefined,
      profile.jobDescription ?? undefined,
      profile.companyUrl ?? undefined,
    );

    const { text: response, usage } = await this.aiService.generateText(
      prompt,
      { maxTokens: 4096 },
    );

    if (usage && !isFreeUser) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'company_prep',
        sessionId: id,
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        model: usage.model,
        creditMultiplier: usage.creditMultiplier,
      });
    }

    let prepPlan: object;
    try {
      // Strip markdown code fences if present
      const cleaned = response
        .replace(/^```(?:json)?\s*/m, '')
        .replace(/\s*```\s*$/m, '');
      // Extract the outermost JSON object
      const start = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (start === -1 || lastBrace === -1) throw new Error('No JSON found');
      prepPlan = JSON.parse(cleaned.slice(start, lastBrace + 1)) as object;
    } catch {
      prepPlan = { raw: response };
    }

    const focusAreas = Array.isArray(
      (prepPlan as { focusAreas?: { topic: string }[] }).focusAreas,
    )
      ? (prepPlan as { focusAreas: { topic: string }[] }).focusAreas.map(
          (a) => a.topic,
        )
      : [];

    return this.prisma.companyPrepProfile.update({
      where: { id },
      data: { prepPlan, focusAreas },
    });
  }

  async archive(id: string, userId: string) {
    await this.get(id, userId);
    return this.prisma.companyPrepProfile.update({
      where: { id },
      data: { status: 'archived' },
    });
  }
}
