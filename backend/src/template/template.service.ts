import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTemplateDto } from './dto/create-template.dto';

@Injectable()
export class TemplateService {
  constructor(private prisma: PrismaService) {}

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
}
