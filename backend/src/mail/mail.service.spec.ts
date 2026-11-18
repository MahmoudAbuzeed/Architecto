import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { MailService } from './mail.service';

// Mock nodemailer
const mockSendMail = jest.fn().mockResolvedValue({ messageId: 'test-id' });
jest.mock('nodemailer', () => ({
  createTransport: jest.fn(() => ({ sendMail: mockSendMail })),
}));

describe('MailService', () => {
  let service: MailService;
  let configService: ConfigService;

  const configValues: Record<string, string> = {
    SMTP_HOST: 'smtp.test.com',
    SMTP_PORT: '587',
    SMTP_SECURE: 'false',
    SMTP_USER: 'user',
    SMTP_PASS: 'pass',
    MAIL_FROM: 'test@architecto.com',
    MAIL_FROM_NAME: 'Architecto',
    CONTACT_EMAIL: 'contact@architecto.com',
    FRONTEND_URL: 'http://localhost:5173',
  };

  beforeEach(async () => {
    mockSendMail.mockClear();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MailService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(
              (key: string, defaultVal?: string) =>
                configValues[key] ?? defaultVal,
            ),
          },
        },
      ],
    }).compile();

    service = module.get<MailService>(MailService);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendOtpEmail', () => {
    it('should send OTP email with correct params', async () => {
      await service.sendOtpEmail('user@test.com', 'John', '123456');

      expect(mockSendMail).toHaveBeenCalledTimes(1);
      const call = mockSendMail.mock.calls[0][0];
      expect(call.to).toBe('user@test.com');
      expect(call.subject).toContain('verification code');
      expect(call.html).toContain('123456');
      expect(call.html).toContain('John');
      expect(call.text).toContain('123456');
    });
  });

  describe('sendVerificationEmail', () => {
    it('should send verification email with link', async () => {
      await service.sendVerificationEmail('user@test.com', 'Jane', 'token-abc');

      expect(mockSendMail).toHaveBeenCalledTimes(1);
      const call = mockSendMail.mock.calls[0][0];
      expect(call.to).toBe('user@test.com');
      expect(call.html).toContain('verify-email?token=token-abc');
      expect(call.html).toContain('Jane');
    });
  });

  describe('sendPasswordResetEmail', () => {
    it('should send password reset email with link', async () => {
      await service.sendPasswordResetEmail(
        'user@test.com',
        'Bob',
        'reset-token',
      );

      expect(mockSendMail).toHaveBeenCalledTimes(1);
      const call = mockSendMail.mock.calls[0][0];
      expect(call.to).toBe('user@test.com');
      expect(call.subject).toContain('Reset your password');
      expect(call.html).toContain('reset-password?token=reset-token');
      expect(call.text).toContain('reset-token');
    });
  });

  describe('sendWelcomeEmail', () => {
    it('should send welcome email with features and free-tier value', async () => {
      await service.sendWelcomeEmail('user@test.com', 'Alice');

      expect(mockSendMail).toHaveBeenCalledTimes(1);
      const call = mockSendMail.mock.calls[0][0];
      expect(call.to).toBe('user@test.com');
      expect(call.subject).toContain('Welcome');
      expect(call.html).toContain('Alice');
      expect(call.html).toContain('Free to start');
    });
  });

  describe('sendInterviewCompleteEmail', () => {
    const baseData = {
      questionTitle: 'Design a Chat System',
      overallScore: 8.5,
      strengths: ['Good scalability', 'Clean API design'],
      improvements: ['Consider caching'],
      sessionId: 'session-123',
    };

    it('should send email for high score (>= 7.5)', async () => {
      await service.sendInterviewCompleteEmail(
        'user@test.com',
        'Dev',
        baseData,
      );

      expect(mockSendMail).toHaveBeenCalledTimes(1);
      const call = mockSendMail.mock.calls[0][0];
      expect(call.subject).toContain('8.5');
      expect(call.subject).toContain('Design a Chat System');
      expect(call.html).toContain('Good scalability');
      expect(call.html).toContain('Consider caching');
    });

    it('should send email for medium score (>= 5, < 7.5)', async () => {
      await service.sendInterviewCompleteEmail('user@test.com', 'Dev', {
        ...baseData,
        overallScore: 6.0,
      });

      const call = mockSendMail.mock.calls[0][0];
      expect(call.subject).toContain('6.0');
    });

    it('should send email for low score (< 5)', async () => {
      await service.sendInterviewCompleteEmail('user@test.com', 'Dev', {
        ...baseData,
        overallScore: 3.0,
      });

      const call = mockSendMail.mock.calls[0][0];
      expect(call.subject).toContain('3.0');
    });

    it('should handle empty strengths and improvements', async () => {
      await service.sendInterviewCompleteEmail('user@test.com', 'Dev', {
        ...baseData,
        strengths: [],
        improvements: [],
      });

      expect(mockSendMail).toHaveBeenCalledTimes(1);
    });
  });

  describe('sendAnalysisCompleteEmail', () => {
    it('should send analysis email with score', async () => {
      await service.sendAnalysisCompleteEmail('user@test.com', 'Dev', {
        projectName: 'MyApp',
        overallScore: 7.5,
        reportId: 'report-1',
      });

      expect(mockSendMail).toHaveBeenCalledTimes(1);
      const call = mockSendMail.mock.calls[0][0];
      expect(call.to).toBe('user@test.com');
      expect(call.subject).toContain('MyApp');
    });

    it('should handle null score', async () => {
      await service.sendAnalysisCompleteEmail('user@test.com', 'Dev', {
        projectName: 'MyApp',
        overallScore: null,
        reportId: 'report-1',
      });

      expect(mockSendMail).toHaveBeenCalledTimes(1);
      const call = mockSendMail.mock.calls[0][0];
      expect(call.subject).toContain('N/A');
    });
  });

  describe('sendTeamInviteEmail', () => {
    it('should send team invite with link', async () => {
      await service.sendTeamInviteEmail(
        'user@test.com',
        'Dev',
        'Team A',
        'http://invite-link',
      );

      expect(mockSendMail).toHaveBeenCalledTimes(1);
      const call = mockSendMail.mock.calls[0][0];
      expect(call.html).toContain('Team A');
      expect(call.html).toContain('http://invite-link');
    });
  });

  describe('sendSubscriptionActivatedEmail', () => {
    it('should send subscription activation email', async () => {
      await service.sendSubscriptionActivatedEmail(
        'user@test.com',
        'Dev',
        'PRO',
      );

      expect(mockSendMail).toHaveBeenCalledTimes(1);
      const call = mockSendMail.mock.calls[0][0];
      expect(call.html).toContain('PRO');
    });
  });

  describe('sendCreditsGrantedEmail', () => {
    it('should send credits granted notification', async () => {
      await service.sendCreditsGrantedEmail(
        'user@test.com',
        'Dev',
        5000,
        'Admin bonus',
      );

      expect(mockSendMail).toHaveBeenCalledTimes(1);
      const call = mockSendMail.mock.calls[0][0];
      expect(call.html).toContain('5K');
      expect(call.html).toContain('Admin bonus');
    });
  });

  describe('sendLowCreditsEmail', () => {
    it('should send low credits warning', async () => {
      await service.sendLowCreditsEmail('user@test.com', 'Dev', 500);

      expect(mockSendMail).toHaveBeenCalledTimes(1);
    });
  });

  describe('sendPasswordChangedEmail', () => {
    it('should send password changed confirmation', async () => {
      await service.sendPasswordChangedEmail('user@test.com', 'Dev');

      expect(mockSendMail).toHaveBeenCalledTimes(1);
      const call = mockSendMail.mock.calls[0][0];
      expect(call.to).toBe('user@test.com');
    });
  });

  describe('sendAccountLockedEmail', () => {
    it('should send account locked notification', async () => {
      await service.sendAccountLockedEmail('user@test.com', 'Dev');

      expect(mockSendMail).toHaveBeenCalledTimes(1);
    });
  });

  describe('when SMTP is not configured', () => {
    let serviceNoSmtp: MailService;

    beforeEach(async () => {
      const noSmtpConfig: Record<string, string> = { ...configValues };
      delete noSmtpConfig['SMTP_HOST'];

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          MailService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn(
                (key: string, defaultVal?: string) =>
                  noSmtpConfig[key] ?? defaultVal,
              ),
            },
          },
        ],
      }).compile();

      serviceNoSmtp = module.get<MailService>(MailService);
      mockSendMail.mockClear();
    });

    it('should not throw when sending email without SMTP', async () => {
      await expect(
        serviceNoSmtp.sendWelcomeEmail('user@test.com', 'Dev'),
      ).resolves.not.toThrow();
      // sendMail should NOT be called because transporter is null
      expect(mockSendMail).not.toHaveBeenCalled();
    });
  });

  describe('when sendMail throws', () => {
    it('should catch the error and not throw', async () => {
      mockSendMail.mockRejectedValueOnce(new Error('SMTP connection refused'));

      // The send method catches errors and logs them, so this should not throw
      await expect(
        service.sendWelcomeEmail('user@test.com', 'Dev'),
      ).resolves.not.toThrow();
    });
  });

  describe('sendContactInquiryEmail', () => {
    it('should send contact inquiry to admin', async () => {
      await service.sendContactInquiryEmail({
        name: 'John',
        email: 'john@test.com',
        subject: 'Question',
        message: 'Hello there',
        type: 'general',
        createdAt: new Date('2026-01-15T12:00:00Z'),
      } as any);

      expect(mockSendMail).toHaveBeenCalledTimes(1);
    });
  });

  describe('sendNewUserNotificationEmail', () => {
    it('should send admin notification about new user', async () => {
      await service.sendNewUserNotificationEmail({
        name: 'New User',
        email: 'new@test.com',
        method: 'google',
      });

      expect(mockSendMail).toHaveBeenCalledTimes(1);
    });
  });

  describe('sendDesignPublishedEmail', () => {
    it('should send design published notification', async () => {
      await service.sendDesignPublishedEmail(
        'user@test.com',
        'Dev',
        'My Design',
      );

      expect(mockSendMail).toHaveBeenCalledTimes(1);
      const call = mockSendMail.mock.calls[0][0];
      expect(call.html).toContain('My Design');
    });
  });

  describe('sendAccountDeletedEmail', () => {
    it('should send account deletion confirmation', async () => {
      await service.sendAccountDeletedEmail('user@test.com', 'Dev');

      expect(mockSendMail).toHaveBeenCalledTimes(1);
    });
  });

  describe('sendCreditsDepletedEmail', () => {
    it('should send credits depleted warning', async () => {
      await service.sendCreditsDepletedEmail('user@test.com', 'Dev');

      expect(mockSendMail).toHaveBeenCalledTimes(1);
    });
  });

  describe('founder check-in delivery result', () => {
    const params = {
      to: 'user@test.com',
      name: 'Dev Tester',
      unsubscribeToken: 'tok-1',
      daysSinceSignup: 4,
    };

    it('resolves true when the transport accepts the message', async () => {
      await expect(service.sendActivationCheckinEmail(params)).resolves.toBe(
        true,
      );
    });

    it('resolves false (does not throw) when the transport rejects it', async () => {
      mockSendMail.mockRejectedValueOnce(new Error('429 daily_quota_exceeded'));

      await expect(service.sendActivationCheckinEmail(params)).resolves.toBe(
        false,
      );
      await expect(
        service.sendWinbackCheckinEmail({
          to: 'user@test.com',
          name: 'Dev Tester',
          unsubscribeToken: 'tok-1',
          daysQuiet: 20,
          sessionCount: 3,
        }),
      ).resolves.toBe(true);
    });
  });
});
