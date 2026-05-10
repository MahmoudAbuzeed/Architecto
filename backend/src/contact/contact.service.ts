import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { runInBackground } from '../common/utils/run-in-background';
import { CreateContactInquiryDto, CreateFeedbackDto } from './contact.dto';

@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  async submitInquiry(dto: CreateContactInquiryDto) {
    const inquiry = await this.prisma.contactInquiry.create({
      data: {
        name: dto.name,
        email: dto.email,
        company: dto.company,
        teamSize: dto.teamSize,
        message: dto.message,
      },
    });

    this.logger.log(
      `New contact inquiry from ${dto.email} (id: ${inquiry.id})`,
    );

    await this.mail.sendContactInquiryEmail({
      id: inquiry.id,
      name: dto.name,
      email: dto.email,
      company: dto.company,
      teamSize: dto.teamSize,
      message: dto.message,
      createdAt: inquiry.createdAt,
    });

    // Send auto-reply to the person who submitted the contact form
    runInBackground(
      this.mail.sendContactAutoReplyEmail(dto.email, dto.name),
      'mail.sendContactAutoReplyEmail',
      { logger: this.logger },
    );

    return { ok: true };
  }

  async submitFeedback(userId: string, dto: CreateFeedbackDto) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { name: true, email: true },
    });

    const inquiry = await this.prisma.contactInquiry.create({
      data: {
        name: user.name,
        email: user.email,
        message: dto.message,
        type: dto.type,
        source: 'feedback',
        userId,
        page: dto.page,
      },
    });

    this.logger.log(
      `New feedback (${dto.type}) from ${user.email} (id: ${inquiry.id})`,
    );

    await this.mail.sendFeedbackEmail({
      id: inquiry.id,
      name: user.name,
      email: user.email,
      type: dto.type,
      message: dto.message,
      page: dto.page,
      createdAt: inquiry.createdAt,
    });

    return { ok: true };
  }

  async getInquiries(page = 1, limit = 20, status?: string, source?: string) {
    const where: Record<string, string> = {};
    if (status) where.status = status;
    if (source) where.source = source;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.contactInquiry.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.contactInquiry.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async updateStatus(id: string, status: string) {
    return this.prisma.contactInquiry.update({
      where: { id },
      data: { status },
    });
  }
}
