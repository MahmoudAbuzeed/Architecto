import { Injectable, Logger } from '@nestjs/common';
import { LearnCategory } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { runInBackground } from '../common/utils/run-in-background';

export interface SaveCertificateInput {
  topicSlug: string;
  topicTitle: string;
  category: string;
  imageUrl: string;
  certId: string;
  xpEarned?: number;
  performanceRating?: number;
}

export interface SubmitLearnFeedbackInput {
  category: string;
  rating: number;
  message?: string;
  trigger: string;
  context?: Record<string, unknown>;
}

@Injectable()
export class LearnCertificateService {
  private readonly logger = new Logger(LearnCertificateService.name);

  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
  ) {}

  async saveCertificate(userId: string, data: SaveCertificateInput) {
    // Clamp AI-supplied ratings to an integer 1–5 so downstream renderers
    // (star rows via String.repeat) never receive a fractional/negative count.
    const performanceRating =
      data.performanceRating === undefined
        ? undefined
        : Math.min(5, Math.max(1, Math.round(data.performanceRating)));
    const cert = await this.prisma.certificate.upsert({
      where: { userId_topicSlug: { userId, topicSlug: data.topicSlug } },
      create: {
        userId,
        topicSlug: data.topicSlug,
        topicTitle: data.topicTitle,
        category: data.category,
        imageUrl: data.imageUrl,
        certId: data.certId,
        xpEarned: data.xpEarned ?? 0,
        performanceRating,
      },
      update: {
        imageUrl: data.imageUrl,
        certId: data.certId,
        xpEarned: data.xpEarned ?? 0,
        performanceRating,
      },
    });

    const certUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });
    if (certUser) {
      runInBackground(
        this.mailService.sendCertificateEarnedEmail(
          certUser.email,
          certUser.name,
          data.topicTitle,
          data.category,
          data.imageUrl,
        ),
        'mail.sendCertificateEarnedEmail',
        { logger: this.logger },
      );
    }

    return cert;
  }

  async getCertificates(userId: string) {
    return this.prisma.certificate.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async submitLearnFeedback(userId: string, dto: SubmitLearnFeedbackInput) {
    const feedback = await this.prisma.learnFeedback.create({
      data: {
        userId,
        category: dto.category as LearnCategory,
        rating: dto.rating,
        message: dto.message,
        trigger: dto.trigger,
        context: dto.context as never,
      },
    });

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });
    if (user) {
      const ratingStars = '⭐'.repeat(dto.rating);
      runInBackground(
        this.mailService.sendFeedbackEmail({
          id: feedback.id,
          name: user.name,
          email: user.email,
          type: 'feedback',
          message: `[Learn Mode - ${dto.category}] ${ratingStars} (${dto.rating}/5)\n\n${dto.message || 'No comment provided'}`,
          page: `/learn/${dto.category}`,
          createdAt: feedback.createdAt,
        }),
        'mail.sendFeedbackEmail',
        { logger: this.logger },
      );
    }

    return { ok: true, id: feedback.id };
  }

  async canShowFeedback(userId: string): Promise<{ canShow: boolean }> {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recent = await this.prisma.learnFeedback.findFirst({
      where: { userId, createdAt: { gte: sevenDaysAgo } },
      select: { id: true },
    });
    return { canShow: !recent };
  }
}
