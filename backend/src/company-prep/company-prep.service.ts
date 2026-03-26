import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { CreateCompanyPrepDto } from './dto/create-company-prep.dto';
import { buildCompanyPrepPrompt } from './company-prep-prompts';
import { Industry } from '@prisma/client';

@Injectable()
export class CompanyPrepService {
  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private creditsService: CreditsService,
    private planLimitService: PlanLimitService,
  ) {}

  async create(userId: string, dto: CreateCompanyPrepDto) {
    await this.planLimitService.checkFeatureAccess(userId, 'companyPrep');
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
    await this.planLimitService.checkFeatureAccess(userId, 'companyPrep');
    const profile = await this.get(id, userId);

    const prompt = buildCompanyPrepPrompt(
      profile.companyName,
      profile.industry ?? undefined,
      profile.jobDescription ?? undefined,
      profile.companyUrl ?? undefined,
    );

    const { text: response, usage } = await this.aiService.generateText(prompt, { maxTokens: 4096 });

    if (usage) {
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
      const cleaned = response.replace(/^```(?:json)?\s*/m, '').replace(/\s*```\s*$/m, '');
      // Extract the outermost JSON object
      const start = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (start === -1 || lastBrace === -1) throw new Error('No JSON found');
      prepPlan = JSON.parse(cleaned.slice(start, lastBrace + 1));
    } catch {
      prepPlan = { raw: response };
    }

    const focusAreas = Array.isArray((prepPlan as { focusAreas?: { topic: string }[] }).focusAreas)
      ? (prepPlan as { focusAreas: { topic: string }[] }).focusAreas.map((a) => a.topic)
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
