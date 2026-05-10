import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreditsService } from '../credits/credits.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { parseJson } from '../common/parsers/parse-json';
import { GeneratedTemplateSchema } from './parsers/template-generation.schema';
import { buildTemplateGenerationPrompt } from './template-prompts';

@Injectable()
export class TemplateService {
  private readonly logger = new Logger(TemplateService.name);

  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private creditsService: CreditsService,
  ) {}

  async findAll(category?: string, tag?: string) {
    const where: Record<string, unknown> = { isPublic: true };
    if (category) where.category = category;
    if (tag) where.tags = { has: tag };

    return this.prisma.template.findMany({
      where,
      orderBy: [{ isFeatured: 'desc' }, { usageCount: 'desc' }],
      select: {
        id: true,
        name: true,
        description: true,
        category: true,
        icon: true,
        difficulty: true,
        tags: true,
        isFeatured: true,
        usageCount: true,
        createdAt: true,
      },
    });
  }

  async findFeatured() {
    return this.prisma.template.findMany({
      where: { isPublic: true, isFeatured: true },
      orderBy: { usageCount: 'desc' },
      select: {
        id: true,
        name: true,
        description: true,
        category: true,
        icon: true,
        difficulty: true,
        tags: true,
        usageCount: true,
        createdAt: true,
      },
    });
  }

  async findById(id: string) {
    const template = await this.prisma.template.findUnique({
      where: { id },
    });
    if (!template) throw new NotFoundException('Template not found');
    return template;
  }

  async useTemplate(templateId: string) {
    const template = await this.prisma.template.findUnique({
      where: { id: templateId },
    });
    if (!template) throw new NotFoundException('Template not found');

    await this.prisma.template.update({
      where: { id: templateId },
      data: { usageCount: { increment: 1 } },
    });

    return {
      name: template.name,
      designJson: template.designJson,
    };
  }

  async create(dto: CreateTemplateDto, authorId?: string) {
    return this.prisma.template.create({
      data: {
        name: dto.name,
        description: dto.description,
        category: dto.category,
        icon: dto.icon,
        difficulty: dto.difficulty || 'intermediate',
        tags: dto.tags || [],
        designJson: dto.designJson as object,
        isPublic: dto.isPublic ?? true,
        isFeatured: dto.isFeatured ?? false,
        authorId,
      },
    });
  }

  async generateTemplate(userId: string, description: string) {
    if (!description?.trim() || description.trim().length < 5) {
      throw new BadRequestException(
        'Please provide a more detailed system description.',
      );
    }

    await this.creditsService.checkBalance(userId);

    const prompt = buildTemplateGenerationPrompt(description.trim());

    const { text, usage } = await this.aiService.chatWithCustomPrompt(prompt, [
      {
        role: 'user',
        content: `Generate an architecture template for: ${description.trim()}`,
      },
    ]);

    if (usage) {
      await this.creditsService.deductCredits(userId, usage.creditsUsed, {
        feature: 'template_generation',
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        model: usage.model,
        creditMultiplier: usage.creditMultiplier,
      });
    }

    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
    if (!jsonMatch) {
      throw new BadRequestException(
        'Failed to generate template. Please try again.',
      );
    }

    const data = parseJson(
      GeneratedTemplateSchema,
      JSON.parse(jsonMatch[1]),
      'template.generated',
      {},
    );
    if (!data.name || !data.designJson) {
      throw new BadRequestException(
        'Invalid template generated. Please try again.',
      );
    }

    this.logger.log(`Generated template: "${data.name}" (${data.category})`);

    return {
      name: data.name,
      description: data.description ?? '',
      category: data.category ?? 'SaaS',
      difficulty: data.difficulty ?? 'intermediate',
      tags: data.tags ?? [],
      designJson: data.designJson,
    };
  }

  async saveGeneratedTemplate(
    userId: string,
    templateData: {
      name: string;
      description: string;
      category: string;
      difficulty: string;
      tags: string[];
      designJson: object;
    },
  ) {
    const template = await this.prisma.template.create({
      data: {
        name: templateData.name,
        description: templateData.description,
        category: templateData.category,
        difficulty: templateData.difficulty,
        tags: templateData.tags,
        designJson: templateData.designJson,
        isPublic: false,
        isFeatured: false,
        authorId: userId,
      },
    });

    this.logger.log(
      `User ${userId} saved generated template "${template.name}"`,
    );
    return template;
  }
}
