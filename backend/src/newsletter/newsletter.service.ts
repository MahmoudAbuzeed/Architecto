import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { SubscribeDto } from './dto/subscribe.dto';

@Injectable()
export class NewsletterService {
  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
  ) {}

  async subscribe(dto: SubscribeDto) {
    const existing = await this.prisma.newsletterSubscriber.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      if (existing.isActive) {
        return { message: 'Already subscribed' };
      }
      // Re-subscribe
      await this.prisma.newsletterSubscriber.update({
        where: { id: existing.id },
        data: { isActive: true, unsubscribedAt: null },
      });
      return { message: 'Welcome back!' };
    }

    const subscriber = await this.prisma.newsletterSubscriber.create({
      data: {
        email: dto.email,
        name: dto.name,
        source: dto.source || 'landing',
      },
    });

    this.mailService
      .sendNewsletterWelcomeEmail(subscriber.email, subscriber.name, subscriber.unsubscribeToken)
      .catch(() => {});

    return { message: 'Subscribed successfully' };
  }

  async unsubscribe(token: string) {
    const subscriber = await this.prisma.newsletterSubscriber.findUnique({
      where: { unsubscribeToken: token },
    });

    if (!subscriber || !subscriber.isActive) {
      return { message: 'Already unsubscribed or invalid link' };
    }

    await this.prisma.newsletterSubscriber.update({
      where: { id: subscriber.id },
      data: { isActive: false, unsubscribedAt: new Date() },
    });

    return { message: 'Successfully unsubscribed' };
  }
}
