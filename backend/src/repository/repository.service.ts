import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PlanLimitService } from '../subscription/plan-limit.service';

@Injectable()
export class RepositoryService {
  private readonly logger = new Logger(RepositoryService.name);

  constructor(
    private prisma: PrismaService,
    private planLimitService: PlanLimitService,
  ) {}

  async createRepository(
    userId: string,
    name: string,
    provider = 'github',
    fullName?: string,
  ) {
    await this.planLimitService.checkRepoLimit(userId);

    const repo = await this.prisma.repository.create({
      data: { userId, name, provider, fullName },
    });

    this.logger.log(`Repository "${name}" created for user ${userId}`);
    return repo;
  }

  async getMyRepositories(userId: string) {
    const repos = await this.prisma.repository.findMany({
      where: { userId, isActive: true },
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: { select: { analyses: true } },
      },
    });

    const reposWithLatest = await Promise.all(
      repos.map(async (repo) => {
        const latestAnalysis = await this.prisma.analysisReport.findFirst({
          where: { repositoryId: repo.id },
          orderBy: { createdAt: 'desc' },
          select: {
            overallScore: true,
            createdAt: true,
          },
        });

        const previousAnalysis = await this.prisma.analysisReport.findFirst({
          where: { repositoryId: repo.id },
          orderBy: { createdAt: 'desc' },
          skip: 1,
          select: { overallScore: true },
        });

        return {
          ...repo,
          latestScore: latestAnalysis?.overallScore ?? null,
          previousScore: previousAnalysis?.overallScore ?? null,
          lastAnalyzedAt: latestAnalysis?.createdAt ?? null,
          analysisCount: repo._count.analyses,
        };
      }),
    );

    return reposWithLatest;
  }

  async getRepository(repoId: string, userId: string) {
    const repo = await this.prisma.repository.findUnique({
      where: { id: repoId },
      include: { _count: { select: { analyses: true } } },
    });

    if (!repo || repo.userId !== userId) {
      throw new NotFoundException('Repository not found');
    }

    const latestAnalysis = await this.prisma.analysisReport.findFirst({
      where: { repositoryId: repo.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        overallScore: true,
        architecture: true,
        scalability: true,
        security: true,
        reliability: true,
        maintainability: true,
        devops: true,
        performance: true,
        createdAt: true,
      },
    });

    return {
      ...repo,
      analysisCount: repo._count.analyses,
      latestAnalysis,
    };
  }

  async getRepositoryAnalyses(repoId: string, userId: string, limit = 30) {
    const repo = await this.prisma.repository.findUnique({
      where: { id: repoId },
      select: { userId: true },
    });

    if (!repo || repo.userId !== userId) {
      throw new NotFoundException('Repository not found');
    }

    return this.prisma.analysisReport.findMany({
      where: { repositoryId: repoId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        sessionId: true,
        projectName: true,
        overallScore: true,
        architecture: true,
        scalability: true,
        security: true,
        reliability: true,
        maintainability: true,
        devops: true,
        performance: true,
        createdAt: true,
      },
    });
  }

  async deleteRepository(repoId: string, userId: string) {
    const repo = await this.prisma.repository.findUnique({
      where: { id: repoId },
    });

    if (!repo || repo.userId !== userId) {
      throw new NotFoundException('Repository not found');
    }

    await this.prisma.repository.update({
      where: { id: repoId },
      data: { isActive: false },
    });

    this.logger.log(`Repository "${repo.name}" deactivated by user ${userId}`);
    return { message: 'Repository removed' };
  }

  /**
   * Used by AnalyzeService to auto-link reports to repositories.
   * Creates the repo if it doesn't exist (subject to plan limits).
   * Returns null if repo creation is blocked by plan limits.
   */
  async findOrCreateByName(userId: string, projectName: string): Promise<string | null> {
    const normalizedName = projectName
      .toLowerCase()
      .replace(/[^a-z0-9-_.]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 100);

    if (!normalizedName) return null;

    const existing = await this.prisma.repository.findUnique({
      where: { userId_name: { userId, name: normalizedName } },
      select: { id: true, isActive: true },
    });

    if (existing) {
      if (!existing.isActive) {
        await this.prisma.repository.update({
          where: { id: existing.id },
          data: { isActive: true },
        });
      }
      return existing.id;
    }

    // Check plan limit before creating a new repo
    try {
      await this.planLimitService.checkRepoLimit(userId);
    } catch {
      // If plan limit blocks new repo creation, still allow the analysis
      // but don't link it to a repo
      return null;
    }

    const repo = await this.prisma.repository.create({
      data: { userId, name: normalizedName },
    });

    this.logger.log(`Auto-created repository "${normalizedName}" for user ${userId}`);
    return repo.id;
  }
}
