import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { runInBackground } from '../common/utils/run-in-background';
import { PublishDesignDto } from './dto/publish-design.dto';
import { Prisma } from '@prisma/client';
import { getChallengeForTopic } from '../learn/design-challenges.config';

/** Session slice needed to surface a score badge on a published design. */
const SCORE_PROVENANCE_SELECT = {
  topicSlug: true,
  design: {
    select: {
      scores: {
        orderBy: { createdAt: 'desc' as const },
        take: 1,
        select: { overallScore: true, rubricResults: true },
      },
    },
  },
} satisfies Prisma.DesignSessionSelect;

@Injectable()
export class GalleryService {
  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
  ) {}

  async browse(options: {
    category?: string;
    sort?: 'popular' | 'recent' | 'most-forked';
    page?: number;
    limit?: number;
    search?: string;
  }) {
    const { category, sort = 'recent', page = 1, limit = 12, search } = options;

    const where: Prisma.PublishedDesignWhereInput = {
      isPublic: true,
    };

    if (category) {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    let orderBy: Prisma.PublishedDesignOrderByWithRelationInput;
    switch (sort) {
      case 'popular':
        orderBy = { viewCount: 'desc' };
        break;
      case 'most-forked':
        orderBy = { forkCount: 'desc' };
        break;
      case 'recent':
      default:
        orderBy = { createdAt: 'desc' };
        break;
    }

    const skip = (page - 1) * limit;

    const [designs, total] = await Promise.all([
      this.prisma.publishedDesign.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          author: {
            select: { id: true, name: true },
          },
          session: { select: SCORE_PROVENANCE_SELECT },
        },
      }),
      this.prisma.publishedDesign.count({ where }),
    ]);

    return {
      designs: designs.map((d) => this.withScoreBadge(d)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getBySlug(slug: string) {
    const design = await this.prisma.publishedDesign.findUnique({
      where: { slug },
      include: {
        author: {
          select: { id: true, name: true },
        },
        session: { select: SCORE_PROVENANCE_SELECT },
      },
    });

    if (!design) {
      throw new NotFoundException('Published design not found');
    }

    // Increment view count
    await this.prisma.publishedDesign.update({
      where: { slug },
      data: { viewCount: { increment: 1 } },
    });

    return {
      ...this.withScoreBadge(design),
      viewCount: design.viewCount + 1,
    };
  }

  /**
   * Flatten the session → design → latest-score chain into a small `score`
   * badge (AI grade + rubric result + source challenge) and drop the heavy
   * session payload. Social proof for the gallery: a graded design is far
   * more convincing than an ungraded one.
   */
  private withScoreBadge<
    T extends {
      session: {
        topicSlug: string | null;
        design: {
          scores: { overallScore: number; rubricResults: unknown }[];
        } | null;
      } | null;
    },
  >(design: T) {
    const { session, ...rest } = design;
    const latest = session?.design?.scores?.[0];
    const rubric = Array.isArray(latest?.rubricResults)
      ? (latest.rubricResults as { status?: string }[])
      : [];
    const challenge = session?.topicSlug
      ? getChallengeForTopic(session.topicSlug)
      : undefined;

    return {
      ...rest,
      score: latest
        ? {
            overallScore: latest.overallScore,
            rubricMet: rubric.filter((r) => r?.status === 'met').length,
            rubricTotal: rubric.length,
            challengeTitle: challenge?.title ?? null,
          }
        : null,
    };
  }

  async publish(dto: PublishDesignDto, userId: string) {
    const session = await this.prisma.designSession.findUnique({
      where: { id: dto.sessionId },
      include: { design: true },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (session.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    if (!session.design) {
      throw new NotFoundException('Design not yet generated for this session');
    }

    // Check if already published
    const existing = await this.prisma.publishedDesign.findUnique({
      where: { sessionId: dto.sessionId },
    });

    if (existing) {
      throw new ConflictException('This design is already published');
    }

    // Generate slug from title
    const randomSuffix = Math.random().toString(36).substring(2, 6);
    const slug =
      dto.title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim() +
      '-' +
      randomSuffix;

    const designJson = {
      summary: session.design.summary,
      components: session.design.components,
      diagrams: session.design.diagrams,
      databaseDesign: session.design.databaseDesign,
      apiContracts: session.design.apiContracts,
      scalingNotes: session.design.scalingNotes,
      tradeoffs: session.design.tradeoffs,
      techStack: session.design.techStack,
    };

    const published = await this.prisma.publishedDesign.create({
      data: {
        sessionId: dto.sessionId,
        authorId: userId,
        title: dto.title,
        description: dto.description,
        category: dto.category,
        tags: dto.tags ?? [],
        designJson,
        slug,
      },
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // Notify author that their design was published
    if (published.author.email) {
      runInBackground(
        this.mailService.sendDesignPublishedEmail(
          published.author.email,
          published.author.name,
          dto.title,
        ),
        'mail.sendDesignPublishedEmail',
      );
    }

    return published;
  }

  async fork(slug: string, userId: string) {
    const published = await this.prisma.publishedDesign.findUnique({
      where: { slug },
    });

    if (!published) {
      throw new NotFoundException('Published design not found');
    }

    // Create a new DesignSession for the user with the design data copied
    const designJson = (published.designJson ?? {}) as Record<string, unknown>;
    const newSession = await this.prisma.designSession.create({
      data: {
        title: `Fork of ${published.title}`,
        description: published.description,
        status: 'COMPLETED',
        userId,
        design: {
          create: {
            summary: (designJson.summary as string) ?? '',
            components: (designJson.components ?? {}) as object,
            diagrams: (designJson.diagrams ?? {}) as object,
            databaseDesign: (designJson.databaseDesign ?? {}) as object,
            apiContracts: (designJson.apiContracts ?? {}) as object,
            scalingNotes: (designJson.scalingNotes ?? {}) as object,
            tradeoffs: (designJson.tradeoffs ?? {}) as object,
            techStack: (designJson.techStack ?? {}) as object,
          },
        },
      },
    });

    // Increment fork count
    await this.prisma.publishedDesign.update({
      where: { slug },
      data: { forkCount: { increment: 1 } },
    });

    return { sessionId: newSession.id };
  }

  async like(slug: string, userId: string) {
    const published = await this.prisma.publishedDesign.findUnique({
      where: { slug },
    });

    if (!published) {
      throw new NotFoundException('Published design not found');
    }

    // Check if already liked
    const existingLike = await this.prisma.designLike.findUnique({
      where: {
        userId_publishedId: {
          userId,
          publishedId: published.id,
        },
      },
    });

    if (existingLike) {
      return { liked: true };
    }

    await this.prisma.designLike.create({
      data: {
        userId,
        publishedId: published.id,
      },
    });

    const updatedDesign = await this.prisma.publishedDesign.update({
      where: { slug },
      data: { likeCount: { increment: 1 } },
      select: { title: true, likeCount: true, authorId: true },
    });

    // Notify design author about the like (don't notify if liking own design)
    if (published.authorId !== userId) {
      const [author, liker] = await Promise.all([
        this.prisma.user.findUnique({
          where: { id: published.authorId },
          select: { email: true, name: true },
        }),
        this.prisma.user.findUnique({
          where: { id: userId },
          select: { name: true },
        }),
      ]);
      if (author && liker) {
        runInBackground(
          this.mailService.sendDesignLikedEmail(
            author.email,
            author.name,
            updatedDesign.title,
            liker.name,
            updatedDesign.likeCount,
          ),
          'mail.sendDesignLikedEmail',
        );
      }
    }

    return { liked: true };
  }

  async unlike(slug: string, userId: string) {
    const published = await this.prisma.publishedDesign.findUnique({
      where: { slug },
    });

    if (!published) {
      throw new NotFoundException('Published design not found');
    }

    const existingLike = await this.prisma.designLike.findUnique({
      where: {
        userId_publishedId: {
          userId,
          publishedId: published.id,
        },
      },
    });

    if (!existingLike) {
      return { liked: false };
    }

    await this.prisma.designLike.delete({
      where: {
        userId_publishedId: {
          userId,
          publishedId: published.id,
        },
      },
    });

    await this.prisma.publishedDesign.update({
      where: { slug },
      data: { likeCount: { decrement: 1 } },
    });

    return { liked: false };
  }

  async isLiked(slug: string, userId: string) {
    const published = await this.prisma.publishedDesign.findUnique({
      where: { slug },
    });

    if (!published) {
      throw new NotFoundException('Published design not found');
    }

    const like = await this.prisma.designLike.findUnique({
      where: {
        userId_publishedId: {
          userId,
          publishedId: published.id,
        },
      },
    });

    return { liked: !!like };
  }

  // ─── Gallery Comments ──────────────────────────────────────────────

  async getComments(slug: string) {
    const published = await this.prisma.publishedDesign.findUnique({
      where: { slug },
      select: { sessionId: true },
    });

    if (!published) {
      throw new NotFoundException('Published design not found');
    }

    return this.prisma.designComment.findMany({
      where: { sessionId: published.sessionId, parentId: null },
      include: {
        user: { select: { id: true, name: true } },
        replies: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getCommentCount(slug: string) {
    const published = await this.prisma.publishedDesign.findUnique({
      where: { slug },
      select: { sessionId: true },
    });

    if (!published) return { count: 0 };

    const count = await this.prisma.designComment.count({
      where: { sessionId: published.sessionId },
    });

    return { count };
  }

  async addComment(
    slug: string,
    userId: string,
    content: string,
    parentId?: string,
  ) {
    const published = await this.prisma.publishedDesign.findUnique({
      where: { slug },
      select: { sessionId: true, authorId: true, title: true },
    });

    if (!published) {
      throw new NotFoundException('Published design not found');
    }

    const comment = await this.prisma.designComment.create({
      data: {
        sessionId: published.sessionId,
        userId,
        content,
        parentId,
      },
      include: { user: { select: { id: true, name: true } } },
    });

    // Notify design author about the comment (don't notify self-comments)
    if (published.authorId !== userId) {
      const author = await this.prisma.user.findUnique({
        where: { id: published.authorId },
        select: { email: true, name: true },
      });
      if (author) {
        runInBackground(
          this.mailService.sendCommentNotificationEmail(
            author.email,
            comment.user.name,
            published.title,
            content.substring(0, 200),
          ),
          'mail.sendCommentNotificationEmail',
        );
      }
    }

    return comment;
  }

  async deleteComment(commentId: string, userId: string) {
    const comment = await this.prisma.designComment.findUnique({
      where: { id: commentId },
    });

    if (!comment || comment.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    await this.prisma.designComment.delete({ where: { id: commentId } });
    return { message: 'Comment deleted' };
  }
}
