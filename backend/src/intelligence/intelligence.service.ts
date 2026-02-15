import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// ─── Pattern Detection Constants ─────────────────────────────────────

const PATTERN_CATEGORIES: Record<string, string[]> = {
  caching: ['redis', 'memcached', 'varnish', 'cdn', 'cloudfront', 'cache'],
  messaging: ['kafka', 'rabbitmq', 'sqs', 'sns', 'nats', 'pulsar', 'bullmq'],
  database: ['postgresql', 'mysql', 'mongodb', 'dynamodb', 'cassandra', 'redis', 'elasticsearch'],
  auth: ['jwt', 'oauth', 'auth0', 'cognito', 'firebase-auth', 'passport'],
  monitoring: ['prometheus', 'grafana', 'datadog', 'new-relic', 'sentry', 'elk'],
  containerization: ['docker', 'kubernetes', 'ecs', 'fargate'],
  cicd: ['github-actions', 'jenkins', 'circleci', 'gitlab-ci', 'travis'],
  api: ['rest', 'graphql', 'grpc', 'websocket', 'trpc'],
  'event-driven': ['event-sourcing', 'cqrs', 'saga', 'choreography', 'orchestration'],
  storage: ['s3', 'gcs', 'azure-blob', 'minio'],
};

function detectScale(report: Record<string, unknown>): string {
  const stats = report.stats as Record<string, number> | undefined;
  const totalFiles = stats?.totalFiles ?? 0;
  if (totalFiles > 1000) return 'enterprise';
  if (totalFiles > 500) return 'large';
  if (totalFiles > 100) return 'medium';
  return 'small';
}

function detectPatterns(report: Record<string, unknown>): { category: string; pattern: string }[] {
  const patterns: { category: string; pattern: string }[] = [];
  const reportStr = JSON.stringify(report).toLowerCase();

  for (const [category, keywords] of Object.entries(PATTERN_CATEGORIES)) {
    for (const keyword of keywords) {
      if (reportStr.includes(keyword)) {
        patterns.push({ category, pattern: keyword });
      }
    }
  }
  return patterns;
}

function anonymizeTechStack(report: Record<string, unknown>): Record<string, unknown> {
  const ts = report.techStack as Record<string, unknown> | undefined;
  if (!ts) return {};
  // Only keep languages, frameworks, databases, queues, caching — strip file paths
  return {
    languages: ts.languages ?? [],
    frameworks: ts.frameworks ?? [],
    databases: ts.databases ?? [],
    messageQueues: ts.messageQueues ?? [],
    caching: ts.caching ?? [],
    monitoring: ts.monitoring ?? [],
    auth: ts.auth ?? [],
  };
}

@Injectable()
export class IntelligenceService {
  private readonly logger = new Logger(IntelligenceService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Collect anonymized patterns from an analysis report.
   * Called automatically after a successful analysis.
   */
  async collectFromAnalysis(
    projectReport: Record<string, unknown>,
    scores: Record<string, number | null> | null,
  ) {
    try {
      const scale = detectScale(projectReport);
      const patterns = detectPatterns(projectReport);
      const anonymizedStack = anonymizeTechStack(projectReport);

      // Store each detected pattern
      const creates = patterns.map((p) =>
        this.prisma.architecturePattern.create({
          data: {
            category: p.category,
            pattern: p.pattern,
            techStack: anonymizedStack as any,
            scale,
            score: scores?.overall ?? null,
            scoreDimension: 'overall',
            sourceType: 'analyze',
          },
        }),
      );

      // Also store per-dimension patterns
      if (scores) {
        for (const [dim, score] of Object.entries(scores)) {
          if (dim === 'overall' || score === null) continue;
          for (const p of patterns) {
            creates.push(
              this.prisma.architecturePattern.create({
                data: {
                  category: p.category,
                  pattern: p.pattern,
                  techStack: anonymizedStack as any,
                  scale,
                  score,
                  scoreDimension: dim,
                  sourceType: 'analyze',
                },
              }),
            );
          }
        }
      }

      await this.prisma.$transaction(creates);
      this.logger.log(`Collected ${patterns.length} patterns from analysis`);
    } catch (error) {
      this.logger.warn('Failed to collect architecture patterns', error);
    }
  }

  /**
   * Get benchmark data for a given scale.
   */
  async getBenchmarks(scale?: string) {
    const where = scale ? { scale } : {};
    return this.prisma.architectureBenchmark.findMany({
      where,
      orderBy: { dimension: 'asc' },
    });
  }

  /**
   * Get score comparison for a user's analysis against benchmarks.
   */
  async getScoreComparison(scores: Record<string, number | null>, scale: string) {
    const benchmarks = await this.prisma.architectureBenchmark.findMany({
      where: { scale },
    });

    const comparison: Record<
      string,
      {
        userScore: number | null;
        avgScore: number;
        medianScore: number;
        percentile: string;
        comparison: 'above' | 'below' | 'average';
      }
    > = {};

    for (const bm of benchmarks) {
      const userScore = scores[bm.dimension] ?? null;
      let percentile = 'N/A';
      let comparisonResult: 'above' | 'below' | 'average' = 'average';

      if (userScore !== null && bm.sampleCount > 0) {
        if (userScore >= bm.p75Score) {
          percentile = 'Top 25%';
          comparisonResult = 'above';
        } else if (userScore >= bm.medianScore) {
          percentile = 'Above Median';
          comparisonResult = 'above';
        } else if (userScore >= bm.p25Score) {
          percentile = 'Below Median';
          comparisonResult = 'below';
        } else {
          percentile = 'Bottom 25%';
          comparisonResult = 'below';
        }
      }

      comparison[bm.dimension] = {
        userScore,
        avgScore: bm.avgScore,
        medianScore: bm.medianScore,
        percentile,
        comparison: comparisonResult,
      };
    }

    return comparison;
  }

  /**
   * Get pattern recommendations based on scale and detected weaknesses.
   */
  async getRecommendations(
    scale: string,
    weakDimensions: string[],
  ) {
    // Find the most common patterns in high-scoring projects for the weak dimensions
    const recommendations: {
      dimension: string;
      suggestedPatterns: { pattern: string; category: string; avgScore: number; usage: number }[];
    }[] = [];

    for (const dim of weakDimensions) {
      const topPatterns = await this.prisma.architecturePattern.groupBy({
        by: ['pattern', 'category'],
        where: {
          scale,
          scoreDimension: dim,
          score: { gte: 7 }, // Only from well-scored projects
        },
        _avg: { score: true },
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 5,
      });

      recommendations.push({
        dimension: dim,
        suggestedPatterns: topPatterns.map((tp) => ({
          pattern: tp.pattern,
          category: tp.category,
          avgScore: tp._avg.score ?? 0,
          usage: tp._count.id,
        })),
      });
    }

    return recommendations;
  }

  /**
   * Get overall pattern usage stats (for the intelligence dashboard).
   */
  async getPatternStats() {
    const [totalPatterns, topPatterns, scaleDistribution] = await Promise.all([
      this.prisma.architecturePattern.count(),
      this.prisma.architecturePattern.groupBy({
        by: ['pattern', 'category'],
        _count: { id: true },
        _avg: { score: true },
        orderBy: { _count: { id: 'desc' } },
        take: 20,
      }),
      this.prisma.architecturePattern.groupBy({
        by: ['scale'],
        _count: { id: true },
      }),
    ]);

    return {
      totalPatterns,
      topPatterns: topPatterns.map((p) => ({
        pattern: p.pattern,
        category: p.category,
        count: p._count.id,
        avgScore: p._avg.score,
      })),
      scaleDistribution: Object.fromEntries(
        scaleDistribution.map((s) => [s.scale, s._count.id]),
      ),
    };
  }

  /**
   * Recalculate all benchmarks from collected patterns.
   * Should be run periodically (e.g., daily cron).
   */
  async recalculateBenchmarks() {
    const dimensions = ['overall', 'architecture', 'scalability', 'security', 'reliability', 'maintainability', 'devops', 'performance'];
    const scales = ['small', 'medium', 'large', 'enterprise'];

    for (const dimension of dimensions) {
      for (const scale of scales) {
        const patterns = await this.prisma.architecturePattern.findMany({
          where: { scoreDimension: dimension, scale, score: { not: null } },
          select: { score: true },
          orderBy: { score: 'asc' },
        });

        if (patterns.length === 0) continue;

        const scores = patterns.map((p) => p.score!);
        const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
        const median = scores[Math.floor(scores.length / 2)];
        const p25 = scores[Math.floor(scores.length * 0.25)];
        const p75 = scores[Math.floor(scores.length * 0.75)];

        // Get top patterns
        const topPatternsRaw = await this.prisma.architecturePattern.groupBy({
          by: ['pattern'],
          where: { scoreDimension: dimension, scale, score: { gte: 7 } },
          _count: { id: true },
          orderBy: { _count: { id: 'desc' } },
          take: 5,
        });

        await this.prisma.architectureBenchmark.upsert({
          where: { dimension_scale: { dimension, scale } },
          create: {
            dimension,
            scale,
            sampleCount: scores.length,
            avgScore: avg,
            medianScore: median,
            p25Score: p25,
            p75Score: p75,
            topPatterns: topPatternsRaw.map((p) => ({ pattern: p.pattern, count: p._count.id })),
          },
          update: {
            sampleCount: scores.length,
            avgScore: avg,
            medianScore: median,
            p25Score: p25,
            p75Score: p75,
            topPatterns: topPatternsRaw.map((p) => ({ pattern: p.pattern, count: p._count.id })),
          },
        });
      }
    }

    this.logger.log('Benchmarks recalculated');
  }
}
