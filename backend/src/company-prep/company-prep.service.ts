import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreateCompanyPrepDto } from './dto/create-company-prep.dto';
import { buildCompanyPrepPrompt } from './company-prep-prompts';
import { Industry } from '@prisma/client';

@Injectable()
export class CompanyPrepService {
  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
  ) {}

  async create(userId: string, dto: CreateCompanyPrepDto) {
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

    const prompt = buildCompanyPrepPrompt(
      profile.companyName,
      profile.industry ?? undefined,
      profile.jobDescription ?? undefined,
      profile.companyUrl ?? undefined,
    );

    const { text: response } = await this.aiService.generateText(prompt, { maxTokens: 2000 });

    let prepPlan: object;
    try {
      // Extract JSON from the response (handle potential markdown wrapping)
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      prepPlan = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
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
