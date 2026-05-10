import { Test, TestingModule } from '@nestjs/testing';
import { LearnCertificateService } from './learn-certificate.service';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

describe('LearnCertificateService', () => {
  let service: LearnCertificateService;
  let prisma: {
    certificate: {
      upsert: jest.Mock;
      findMany: jest.Mock;
    };
    user: { findUnique: jest.Mock };
    learnFeedback: {
      create: jest.Mock;
      findFirst: jest.Mock;
    };
  };
  let mailService: {
    sendCertificateEarnedEmail: jest.Mock;
    sendFeedbackEmail: jest.Mock;
  };

  beforeEach(async () => {
    prisma = {
      certificate: {
        upsert: jest.fn().mockResolvedValue({ id: 'cert-1' }),
        findMany: jest.fn().mockResolvedValue([]),
      },
      user: {
        findUnique: jest.fn().mockResolvedValue({
          email: 'a@b.com',
          name: 'Alice',
        }),
      },
      learnFeedback: {
        create: jest
          .fn()
          .mockResolvedValue({ id: 'fb-1', createdAt: new Date() }),
        findFirst: jest.fn(),
      },
    };

    mailService = {
      sendCertificateEarnedEmail: jest.fn().mockResolvedValue(undefined),
      sendFeedbackEmail: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LearnCertificateService,
        { provide: PrismaService, useValue: prisma },
        { provide: MailService, useValue: mailService },
      ],
    }).compile();

    service = module.get(LearnCertificateService);
  });

  describe('saveCertificate', () => {
    it('upserts the certificate and notifies the user', async () => {
      const result = await service.saveCertificate('user-1', {
        topicSlug: 'react',
        topicTitle: 'React',
        category: 'FRONTEND',
        imageUrl: 'https://x/y.png',
        certId: 'cert-abc',
        xpEarned: 100,
      });

      expect(result).toEqual({ id: 'cert-1' });
      expect(prisma.certificate.upsert).toHaveBeenCalledTimes(1);
      // Wait a microtask for runInBackground promise to settle
      await Promise.resolve();
      expect(mailService.sendCertificateEarnedEmail).toHaveBeenCalledWith(
        'a@b.com',
        'Alice',
        'React',
        'FRONTEND',
        'https://x/y.png',
      );
    });

    it('skips email when user is not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await service.saveCertificate('user-1', {
        topicSlug: 'react',
        topicTitle: 'React',
        category: 'FRONTEND',
        imageUrl: 'https://x/y.png',
        certId: 'cert-abc',
      });
      await Promise.resolve();
      expect(mailService.sendCertificateEarnedEmail).not.toHaveBeenCalled();
    });
  });

  describe('getCertificates', () => {
    it('returns user certificates ordered by createdAt desc', async () => {
      await service.getCertificates('user-1');
      expect(prisma.certificate.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('submitLearnFeedback', () => {
    it('creates feedback and emails admin with rating stars', async () => {
      const result = await service.submitLearnFeedback('user-1', {
        category: 'FRONTEND',
        rating: 4,
        message: 'Great!',
        trigger: 'after-topic',
      });

      expect(result).toEqual({ ok: true, id: 'fb-1' });
      expect(prisma.learnFeedback.create).toHaveBeenCalledTimes(1);
      await Promise.resolve();
      const emailCall = mailService.sendFeedbackEmail.mock.calls[0][0] as {
        message: string;
      };
      expect(emailCall.message).toContain('(4/5)');
    });
  });

  describe('canShowFeedback', () => {
    it('returns canShow=true when no recent feedback', async () => {
      prisma.learnFeedback.findFirst.mockResolvedValue(null);
      const result = await service.canShowFeedback('user-1');
      expect(result).toEqual({ canShow: true });
    });

    it('returns canShow=false when recent feedback exists', async () => {
      prisma.learnFeedback.findFirst.mockResolvedValue({ id: 'fb-1' });
      const result = await service.canShowFeedback('user-1');
      expect(result).toEqual({ canShow: false });
    });
  });
});
