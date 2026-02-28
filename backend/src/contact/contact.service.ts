import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { CreateContactInquiryDto } from './contact.dto';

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

    this.logger.log(`New contact inquiry from ${dto.email} (id: ${inquiry.id})`);

    await this.mail.sendContactInquiryEmail({
      id: inquiry.id,
      name: dto.name,
      email: dto.email,
      company: dto.company,
      teamSize: dto.teamSize,
      message: dto.message,
      createdAt: inquiry.createdAt,
    });

    return { ok: true };
  }

  async getInquiries(page = 1, limit = 20, status?: string) {
    const where = status ? { status } : {};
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
