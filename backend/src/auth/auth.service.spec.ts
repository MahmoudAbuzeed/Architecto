import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import {
  ConflictException,
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreditsService } from '../credits/credits.service';
import { MailService } from '../mail/mail.service';
import { UploadService } from '../upload/upload.service';
import { AuditService } from '../audit/audit.service';
import { SubscriptionService } from '../subscription/subscription.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { FeatureFlagService } from '../feature-flag/feature-flag.service';
import { TurnstileService } from '../common/captcha/turnstile.service';
import { PowService } from '../common/captcha/pow.service';
import { AccountType, CreditTransactionType } from '@prisma/client';

jest.mock('bcrypt');

const mockUser = {
  id: 'user-1',
  email: 'test@example.com',
  name: 'Test User',
  avatarUrl: null,
  credits: 100000,
  totalCreditsUsed: 0,
  isEmailVerified: true,
  isAdmin: false,
  gender: null,
  accountType: AccountType.SOLO,
  primaryTrack: null,
  additionalTracks: [],
  companyName: null,
  password: 'hashed-password',
  failedLoginAttempts: 0,
  lockedUntil: null,
  twoFactorEnabled: false,
  twoFactorSecret: null,
  emailVerificationToken: null,
  emailVerificationExpiry: null,
  referralCode: 'ABC12345',
};

const mockTokens = {
  accessToken: 'mock-access-token',
  refreshToken: 'mock-refresh-token',
};

describe('AuthService', () => {
  let service: AuthService;
  let prisma: Record<string, any>;
  let jwtService: Record<string, any>;
  let configService: Record<string, any>;
  let creditsService: Record<string, any>;
  let mailService: Record<string, any>;
  let auditService: Record<string, any>;

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      subscription: {
        findUnique: jest.fn(),
      },
      referralReward: {
        create: jest.fn(),
        findUnique: jest.fn().mockResolvedValue(null),
        updateMany: jest.fn().mockResolvedValue({ count: 0 }),
        count: jest.fn().mockResolvedValue(0),
      },
      signupAttempt: {
        create: jest.fn().mockResolvedValue(undefined),
        count: jest.fn().mockResolvedValue(0),
        findFirst: jest.fn().mockResolvedValue(null),
      },
      freeTierEntitlement: {
        findUnique: jest.fn().mockResolvedValue(null),
        upsert: jest.fn().mockResolvedValue(undefined),
      },
      $transaction: jest.fn((cb: (tx: unknown) => unknown) =>
        typeof cb === 'function' ? cb(prisma) : Promise.resolve(cb),
      ),
      team: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
      enterpriseAccount: {
        create: jest.fn(),
      },
    };

    jwtService = {
      signAsync: jest.fn().mockResolvedValue('mock-token'),
      verifyAsync: jest.fn(),
    };

    configService = {
      get: jest.fn().mockImplementation((key: string, defaultVal?: string) => {
        const map: Record<string, string> = {
          JWT_EXPIRATION: '6h',
          JWT_REFRESH_EXPIRATION: '7d',
        };
        return map[key] ?? defaultVal;
      }),
    };

    creditsService = {
      addCredits: jest.fn().mockResolvedValue(undefined),
    };

    mailService = {
      sendOtpEmail: jest.fn().mockResolvedValue(undefined),
      sendWelcomeEmail: jest.fn().mockResolvedValue(undefined),
      sendNewUserNotificationEmail: jest.fn().mockResolvedValue(undefined),
      sendReferralSuccessEmail: jest.fn().mockResolvedValue(undefined),
      sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
      sendPasswordChangedEmail: jest.fn().mockResolvedValue(undefined),
      sendAccountLockedEmail: jest.fn().mockResolvedValue(undefined),
      sendAccountDeletedEmail: jest.fn().mockResolvedValue(undefined),
      sendAdminAccountDeletedEmail: jest.fn().mockResolvedValue(undefined),
      sendTwoFactorEnabledEmail: jest.fn().mockResolvedValue(undefined),
    };

    const uploadService = {
      deleteFile: jest.fn().mockResolvedValue(undefined),
    };

    auditService = {
      log: jest.fn().mockResolvedValue(undefined),
    };

    const subscriptionService = {
      cancelSubscription: jest.fn().mockResolvedValue(undefined),
      grantProReferralDays: jest
        .fn()
        .mockResolvedValue({ outcome: 'activated' }),
    };

    const planLimitService = {
      isFreeDesignLocked: jest.fn().mockResolvedValue(false),
      isFreeCareerPathLocked: jest.fn().mockResolvedValue(false),
      isFreeInterviewPrepLocked: jest.fn().mockResolvedValue(false),
      isFreeMockInterviewLocked: jest.fn().mockResolvedValue(false),
      getRawFreeUsage: jest.fn().mockResolvedValue({
        freeDesignUsed: false,
        freeCareerUsed: false,
        freeInterviewUsed: false,
        freeMockUsed: false,
      }),
    };

    const featureFlagService = {
      isEnabled: jest.fn().mockReturnValue(true),
      isExplicitlyEnabled: jest.fn().mockReturnValue(true),
    };

    const turnstileService = {
      verify: jest.fn().mockResolvedValue(true),
    };

    const powService = {
      verify: jest.fn().mockReturnValue(true),
      isEnabled: jest.fn().mockReturnValue(false),
      createChallenge: jest.fn().mockReturnValue(null),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
        { provide: ConfigService, useValue: configService },
        { provide: CreditsService, useValue: creditsService },
        { provide: MailService, useValue: mailService },
        { provide: UploadService, useValue: uploadService },
        { provide: AuditService, useValue: auditService },
        { provide: SubscriptionService, useValue: subscriptionService },
        { provide: PlanLimitService, useValue: planLimitService },
        { provide: FeatureFlagService, useValue: featureFlagService },
        { provide: TurnstileService, useValue: turnstileService },
        { provide: PowService, useValue: powService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ─── register() ───────────────────────────────────────────────────

  describe('register', () => {
    const registerDto = {
      name: 'New User',
      email: 'new@example.com',
      password: 'StrongP@ss1',
    };

    beforeEach(() => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.findFirst.mockResolvedValue(null); // dedupe check passes
      prisma.user.create.mockResolvedValue({
        id: 'user-new',
        email: registerDto.email,
        name: registerDto.name,
        avatarUrl: null,
        credits: 100000,
        totalCreditsUsed: 0,
        isEmailVerified: false,
        isAdmin: false,
        gender: null,
        accountType: AccountType.SOLO,
        primaryTrack: null,
        additionalTracks: [],
        companyName: null,
      });
      prisma.user.update.mockResolvedValue({
        id: 'user-new',
        email: registerDto.email,
        name: registerDto.name,
        avatarUrl: null,
        credits: 100000,
        totalCreditsUsed: 0,
        isEmailVerified: false,
        isAdmin: false,
        gender: null,
        accountType: AccountType.SOLO,
        companyName: null,
      });
    });

    it('should throw ConflictException if email already exists', async () => {
      prisma.user.findFirst.mockResolvedValue(mockUser);

      await expect(service.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      // Dedupe now checks BOTH raw email and its normalized form.
      expect(prisma.user.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([
              { email: registerDto.email },
              expect.objectContaining({ normalizedEmail: expect.any(String) }),
            ]),
          }),
        }),
      );
    });

    it('should hash the password with bcrypt using 12 salt rounds', async () => {
      await service.register(registerDto);

      expect(bcrypt.hash).toHaveBeenCalledWith(registerDto.password, 12);
    });

    it('should create a user with the correct data', async () => {
      await service.register(registerDto);

      expect(prisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: registerDto.name,
            email: registerDto.email,
            password: 'hashed-password',
            accountType: AccountType.SOLO,
          }),
        }),
      );
    });

    it('should generate a 6-digit OTP and set 10 minute expiry', async () => {
      await service.register(registerDto);

      const createCall = prisma.user.create.mock.calls[0][0];
      const otp = createCall.data.emailVerificationToken;
      const expiry = createCall.data.emailVerificationExpiry;

      expect(otp).toMatch(/^\d{6}$/);
      expect(expiry).toBeInstanceOf(Date);
      // Expiry should be roughly 10 minutes from now
      const diffMs = expiry.getTime() - Date.now();
      expect(diffMs).toBeGreaterThan(9 * 60 * 1000);
      expect(diffMs).toBeLessThanOrEqual(10 * 60 * 1000 + 1000);
    });

    it('should grant initial credits after creating user', async () => {
      await service.register(registerDto);

      expect(creditsService.addCredits).toHaveBeenCalledWith(
        'user-new',
        0,
        CreditTransactionType.INITIAL_GRANT,
        'Account created — free plan (Learn is free; credits arrive with a subscription)',
      );
    });

    it('should send OTP email after registration', async () => {
      await service.register(registerDto);

      expect(mailService.sendOtpEmail).toHaveBeenCalledWith(
        registerDto.email,
        registerDto.name,
        expect.stringMatching(/^\d{6}$/),
      );
    });

    it('should log registration in audit service', async () => {
      await service.register(registerDto);

      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'user.register',
          resource: 'user',
        }),
      );
    });

    it('should return requiresVerification true', async () => {
      const result = await service.register(registerDto);

      expect(result).toEqual(
        expect.objectContaining({
          requiresVerification: true,
          email: registerDto.email,
        }),
      );
    });

    it('should record a WITHHELD (PENDING) referral reward without granting credits at signup', async () => {
      const referrer = {
        id: 'referrer-1',
      };
      // Referrer lookup by code (dedupe uses findFirst, already null).
      prisma.user.findUnique.mockResolvedValue(referrer);

      await service.register({ ...registerDto, referralCode: 'REF123' });

      // No referral bonus at signup — only the 0-credit initial grant fires.
      expect(creditsService.addCredits).toHaveBeenCalledTimes(1);
      expect(creditsService.addCredits).toHaveBeenCalledWith(
        'user-new',
        0,
        CreditTransactionType.INITIAL_GRANT,
        expect.any(String),
      );
      // A PENDING reward is recorded; payout is released on email verification.
      // Reward is now free Pro-days (legacy credit amounts zeroed).
      expect(prisma.referralReward.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            referrerId: referrer.id,
            referredId: 'user-new',
            status: 'PENDING',
            referrerAmount: 0,
            referredAmount: 0,
            referrerDays: 7,
            referredDays: 7,
          }),
        }),
      );
    });

    it('should skip referral entirely when referral code is invalid', async () => {
      prisma.user.findUnique.mockResolvedValue(null); // referrer not found

      await service.register({ ...registerDto, referralCode: 'INVALID' });

      // Only the initial grant should have been called, not a referral bonus
      expect(creditsService.addCredits).toHaveBeenCalledTimes(1);
      expect(prisma.referralReward.create).not.toHaveBeenCalled();
    });

    it('should create Team and EnterpriseAccount for enterprise signups', async () => {
      prisma.team.findUnique.mockResolvedValue(null); // no slug collision
      prisma.team.create.mockResolvedValue({ id: 'team-1' });
      prisma.user.update.mockResolvedValue({
        id: 'user-new',
        email: registerDto.email,
        name: registerDto.name,
        avatarUrl: null,
        credits: 100000,
        totalCreditsUsed: 0,
        isEmailVerified: false,
        isAdmin: false,
        gender: null,
        accountType: AccountType.ENTERPRISE,
        companyName: 'Acme Corp',
      });

      await service.register({
        ...registerDto,
        accountType: AccountType.ENTERPRISE,
        companyName: 'Acme Corp',
      });

      expect(prisma.team.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: 'Acme Corp',
            slug: 'acme-corp',
            ownerId: 'user-new',
          }),
        }),
      );

      expect(prisma.enterpriseAccount.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: 'Acme Corp',
            teamId: 'team-1',
            maxSeats: 5,
          }),
        }),
      );
    });

    it('should append timestamp to slug when slug already exists', async () => {
      prisma.team.findUnique.mockResolvedValue({ id: 'existing-team' }); // slug collision
      prisma.team.create.mockResolvedValue({ id: 'team-1' });
      prisma.user.update.mockResolvedValue({
        id: 'user-new',
        email: registerDto.email,
        name: registerDto.name,
        avatarUrl: null,
        credits: 100000,
        totalCreditsUsed: 0,
        isEmailVerified: false,
        isAdmin: false,
        gender: null,
        accountType: AccountType.ENTERPRISE,
        companyName: 'Acme Corp',
      });

      await service.register({
        ...registerDto,
        accountType: AccountType.ENTERPRISE,
        companyName: 'Acme Corp',
      });

      const teamCreateCall = prisma.team.create.mock.calls[0][0];
      expect(teamCreateCall.data.slug).toMatch(/^acme-corp-\d+$/);
    });
  });

  // ─── login() ──────────────────────────────────────────────────────

  describe('login', () => {
    const loginDto = { email: 'test@example.com', password: 'StrongP@ss1' };

    beforeEach(() => {
      jwtService.signAsync
        .mockResolvedValueOnce(mockTokens.accessToken)
        .mockResolvedValueOnce(mockTokens.refreshToken);
    });

    it('should throw UnauthorizedException if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw ForbiddenException if account is locked', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        lockedUntil: new Date(Date.now() + 10 * 60 * 1000), // locked for 10 more minutes
      });

      await expect(service.login(loginDto)).rejects.toThrow(ForbiddenException);
    });

    it('should not throw ForbiddenException if lockout has expired', async () => {
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      prisma.user.findUnique.mockResolvedValueOnce({
        ...mockUser,
        lockedUntil: new Date(Date.now() - 1000), // lockout expired
        failedLoginAttempts: 5,
      });
      prisma.subscription.findUnique.mockResolvedValue(null);

      const result = await service.login(loginDto);

      expect(result).toHaveProperty('user');
    });

    it('should throw UnauthorizedException on wrong password', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);
      prisma.user.update.mockResolvedValue(mockUser);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should increment failedLoginAttempts on wrong password', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        failedLoginAttempts: 2,
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);
      prisma.user.update.mockResolvedValue(mockUser);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        data: { failedLoginAttempts: 3 },
      });
    });

    it('should lock account after 5 failed attempts with 15 min lockout', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        failedLoginAttempts: 4, // this attempt makes it 5
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);
      prisma.user.update.mockResolvedValue(mockUser);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );

      const updateCall = prisma.user.update.mock.calls[0][0];
      expect(updateCall.data.failedLoginAttempts).toBe(5);
      expect(updateCall.data.lockedUntil).toBeInstanceOf(Date);
      const lockDiffMs = updateCall.data.lockedUntil.getTime() - Date.now();
      // Should be approximately 15 minutes (allow small timing variance)
      expect(lockDiffMs).toBeGreaterThan(14 * 60 * 1000);
      expect(lockDiffMs).toBeLessThanOrEqual(15 * 60 * 1000 + 1000);
    });

    it('should send account locked email after 5 failed attempts', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        failedLoginAttempts: 4,
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);
      prisma.user.update.mockResolvedValue(mockUser);

      await expect(service.login(loginDto)).rejects.toThrow();

      expect(mailService.sendAccountLockedEmail).toHaveBeenCalledWith(
        mockUser.email,
        mockUser.name,
      );
    });

    it('should reset failedLoginAttempts on successful login', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        failedLoginAttempts: 3,
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      prisma.subscription.findUnique.mockResolvedValue(null);

      await service.login(loginDto);

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        data: { failedLoginAttempts: 0, lockedUntil: null },
      });
    });

    it('should not update if failedLoginAttempts is already 0', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        failedLoginAttempts: 0,
        lockedUntil: null,
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      prisma.subscription.findUnique.mockResolvedValue(null);

      await service.login(loginDto);

      // update should not be called for resetting attempts
      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should return requiresVerification if email not verified', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        isEmailVerified: false,
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      prisma.user.update.mockResolvedValue(mockUser);

      const result = await service.login(loginDto);

      expect(result).toEqual(
        expect.objectContaining({
          requiresVerification: true,
          email: mockUser.email,
        }),
      );
    });

    it('should resend OTP when email is not verified', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        isEmailVerified: false,
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      prisma.user.update.mockResolvedValue(mockUser);

      await service.login(loginDto);

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: mockUser.id },
          data: expect.objectContaining({
            emailVerificationToken: expect.stringMatching(/^\d{6}$/),
            emailVerificationExpiry: expect.any(Date),
          }),
        }),
      );
      expect(mailService.sendOtpEmail).toHaveBeenCalled();
    });

    it('should return requiresTwoFactor if 2FA is enabled', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        twoFactorEnabled: true,
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.login(loginDto);

      expect(result).toEqual({
        requiresTwoFactor: true,
        userId: mockUser.id,
      });
    });

    it('should return user and tokens on successful login', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      prisma.subscription.findUnique.mockResolvedValue(null);

      const result = await service.login(loginDto);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect((result as { user: { id: string } }).user.id).toBe(mockUser.id);
      expect((result as { user: { email: string } }).user.email).toBe(
        mockUser.email,
      );
    });

    it('should include subscription info when user has a subscription', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      prisma.subscription.findUnique.mockResolvedValue({
        planSlug: 'pro-monthly',
        status: 'active',
      });

      const result = await service.login(loginDto);

      expect(
        (result as { user: { subscription: unknown } }).user.subscription,
      ).toEqual({
        planSlug: 'pro-monthly',
        status: 'active',
      });
    });

    it('should log successful login in audit service', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      prisma.subscription.findUnique.mockResolvedValue(null);

      await service.login(loginDto);

      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'user.login',
          resource: 'user',
          resourceId: mockUser.id,
        }),
      );
    });
  });

  // ─── verifyOtp() ──────────────────────────────────────────────────

  describe('verifyOtp', () => {
    // A user holding a valid, unexpired OTP (verifyOtp now finds by email then
    // checks the token/expiry itself, with a brute-force lockout).
    const otpUser = {
      ...mockUser,
      isEmailVerified: false,
      emailVerificationToken: '123456',
      emailVerificationExpiry: new Date(Date.now() + 5 * 60 * 1000),
      failedOtpAttempts: 0,
      otpLockedUntil: null,
    };

    it('should throw BadRequestException for invalid or expired OTP', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.verifyOtp('test@example.com', '000000'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should mark user as verified and clear OTP fields', async () => {
      prisma.user.findUnique.mockResolvedValue(otpUser);
      prisma.user.update.mockResolvedValue({
        ...otpUser,
        isEmailVerified: true,
      });
      prisma.subscription.findUnique.mockResolvedValue(null);
      jwtService.signAsync
        .mockResolvedValueOnce(mockTokens.accessToken)
        .mockResolvedValueOnce(mockTokens.refreshToken);

      await service.verifyOtp('test@example.com', '123456');

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        data: {
          isEmailVerified: true,
          emailVerificationToken: null,
          emailVerificationExpiry: null,
          failedOtpAttempts: 0,
          otpLockedUntil: null,
        },
      });
    });

    it('should return user and tokens after successful verification', async () => {
      prisma.user.findUnique.mockResolvedValue(otpUser);
      prisma.user.update.mockResolvedValue(mockUser);
      prisma.subscription.findUnique.mockResolvedValue(null);
      jwtService.signAsync
        .mockResolvedValueOnce(mockTokens.accessToken)
        .mockResolvedValueOnce(mockTokens.refreshToken);

      const result = await service.verifyOtp('test@example.com', '123456');

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user.isEmailVerified).toBe(true);
    });

    it('should send welcome email after verification', async () => {
      prisma.user.findUnique.mockResolvedValue(otpUser);
      prisma.user.update.mockResolvedValue(mockUser);
      prisma.subscription.findUnique.mockResolvedValue(null);
      jwtService.signAsync
        .mockResolvedValueOnce(mockTokens.accessToken)
        .mockResolvedValueOnce(mockTokens.refreshToken);

      await service.verifyOtp('test@example.com', '123456');

      expect(mailService.sendWelcomeEmail).toHaveBeenCalledWith(
        mockUser.email,
        mockUser.name,
      );
    });

    it('should notify admin about new verified user', async () => {
      prisma.user.findUnique.mockResolvedValue(otpUser);
      prisma.user.update.mockResolvedValue(mockUser);
      prisma.subscription.findUnique.mockResolvedValue(null);
      jwtService.signAsync
        .mockResolvedValueOnce(mockTokens.accessToken)
        .mockResolvedValueOnce(mockTokens.refreshToken);

      await service.verifyOtp('test@example.com', '123456');

      expect(mailService.sendNewUserNotificationEmail).toHaveBeenCalledWith({
        name: mockUser.name,
        email: mockUser.email,
        method: 'email',
      });
    });
  });

  // ─── refreshToken() ───────────────────────────────────────────────

  describe('refreshToken', () => {
    it('should throw UnauthorizedException if no token provided', async () => {
      await expect(service.refreshToken('')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException if token verification fails', async () => {
      jwtService.verifyAsync.mockRejectedValue(new Error('invalid'));

      await expect(service.refreshToken('bad-token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('refuses a token signed for Lamma admin', async () => {
      jwtService.verifyAsync.mockResolvedValue({
        sub: mockUser.id,
        email: mockUser.email,
        typ: 'lamma_admin',
        aud: 'lamma-admin',
      });

      await expect(service.refreshToken('lamma-token')).rejects.toThrow(
        UnauthorizedException,
      );
      expect(prisma.user.findUnique).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException if user no longer exists', async () => {
      jwtService.verifyAsync.mockResolvedValue({
        sub: 'deleted-user',
        email: 'gone@example.com',
      });
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.refreshToken('valid-token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should return new tokens and user on valid refresh', async () => {
      jwtService.verifyAsync.mockResolvedValue({
        sub: mockUser.id,
        email: mockUser.email,
      });
      prisma.user.findUnique.mockResolvedValue({
        id: mockUser.id,
        email: mockUser.email,
        name: mockUser.name,
        credits: mockUser.credits,
        totalCreditsUsed: mockUser.totalCreditsUsed,
        isEmailVerified: true,
        isAdmin: false,
        gender: null,
        accountType: AccountType.SOLO,
        companyName: null,
      });
      jwtService.signAsync
        .mockResolvedValueOnce('new-access-token')
        .mockResolvedValueOnce('new-refresh-token');

      const result = await service.refreshToken('valid-token');

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('accessToken', 'new-access-token');
      expect(result).toHaveProperty('refreshToken', 'new-refresh-token');
      expect(result.user.id).toBe(mockUser.id);
    });
  });

  // ─── forgotPassword() ─────────────────────────────────────────────

  describe('forgotPassword', () => {
    it('should return generic message when user does not exist (prevent enumeration)', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const result = await service.forgotPassword('nonexistent@example.com');

      expect(result.message).toContain('If an account exists');
    });

    it('should not send email when user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await service.forgotPassword('nonexistent@example.com');

      expect(mailService.sendPasswordResetEmail).not.toHaveBeenCalled();
    });

    it('should generate reset token and save to user when user exists', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
      });
      prisma.user.update.mockResolvedValue(mockUser);

      await service.forgotPassword(mockUser.email);

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        data: expect.objectContaining({
          passwordResetToken: expect.any(String),
          passwordResetExpiry: expect.any(Date),
        }),
      });
    });

    it('should set reset token expiry to 1 hour', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
      });
      prisma.user.update.mockResolvedValue(mockUser);

      await service.forgotPassword(mockUser.email);

      const updateCall = prisma.user.update.mock.calls[0][0];
      const expiry = updateCall.data.passwordResetExpiry as Date;
      const diffMs = expiry.getTime() - Date.now();
      expect(diffMs).toBeGreaterThan(59 * 60 * 1000);
      expect(diffMs).toBeLessThanOrEqual(60 * 60 * 1000 + 1000);
    });

    it('should send password reset email when user exists', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
      });
      prisma.user.update.mockResolvedValue(mockUser);

      await service.forgotPassword(mockUser.email);

      expect(mailService.sendPasswordResetEmail).toHaveBeenCalledWith(
        mockUser.email,
        mockUser.name,
        expect.any(String),
      );
    });

    it('should return the same message whether user exists or not', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      const resultNoUser = await service.forgotPassword('none@example.com');

      prisma.user.findUnique.mockResolvedValue({
        id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
      });
      prisma.user.update.mockResolvedValue(mockUser);
      const resultWithUser = await service.forgotPassword(mockUser.email);

      expect(resultNoUser.message).toBe(resultWithUser.message);
    });
  });

  // ─── resetPassword() ──────────────────────────────────────────────

  describe('resetPassword', () => {
    it('should throw BadRequestException for invalid or expired reset token', async () => {
      prisma.user.findFirst.mockResolvedValue(null);

      await expect(
        service.resetPassword('bad-token', 'NewP@ssw0rd'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should hash the new password with bcrypt 12 rounds', async () => {
      prisma.user.findFirst.mockResolvedValue(mockUser);
      (bcrypt.hash as jest.Mock).mockResolvedValue('new-hashed-password');
      prisma.user.update.mockResolvedValue(mockUser);

      await service.resetPassword('valid-token', 'NewP@ssw0rd');

      expect(bcrypt.hash).toHaveBeenCalledWith('NewP@ssw0rd', 12);
    });

    it('should update user password and clear reset token fields', async () => {
      prisma.user.findFirst.mockResolvedValue(mockUser);
      (bcrypt.hash as jest.Mock).mockResolvedValue('new-hashed-password');
      prisma.user.update.mockResolvedValue(mockUser);

      await service.resetPassword('valid-token', 'NewP@ssw0rd');

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        data: {
          password: 'new-hashed-password',
          passwordResetToken: null,
          passwordResetExpiry: null,
        },
      });
    });

    it('should send password changed notification email', async () => {
      prisma.user.findFirst.mockResolvedValue(mockUser);
      (bcrypt.hash as jest.Mock).mockResolvedValue('new-hashed-password');
      prisma.user.update.mockResolvedValue(mockUser);

      await service.resetPassword('valid-token', 'NewP@ssw0rd');

      expect(mailService.sendPasswordChangedEmail).toHaveBeenCalledWith(
        mockUser.email,
        mockUser.name,
      );
    });

    it('should return success message on valid reset', async () => {
      prisma.user.findFirst.mockResolvedValue(mockUser);
      (bcrypt.hash as jest.Mock).mockResolvedValue('new-hashed-password');
      prisma.user.update.mockResolvedValue(mockUser);

      const result = await service.resetPassword('valid-token', 'NewP@ssw0rd');

      expect(result.message).toBe('Password reset successfully');
    });
  });

  // ─── googleLogin() ────────────────────────────────────────────────

  describe('googleLogin', () => {
    const googleProfile = {
      email: 'google@example.com',
      name: 'Google User',
      googleId: 'google-123',
    };

    beforeEach(() => {
      jwtService.signAsync
        .mockResolvedValueOnce(mockTokens.accessToken)
        .mockResolvedValueOnce(mockTokens.refreshToken);
    });

    it('should throw BadRequestException if Google account has no email', async () => {
      await expect(
        service.googleLogin({ email: '', name: 'User', googleId: '123' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should create new user if email does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('random-hashed');
      prisma.user.create.mockResolvedValue({
        id: 'new-google-user',
        email: googleProfile.email,
        name: googleProfile.name,
        avatarUrl: null,
        credits: 100000,
        totalCreditsUsed: 0,
        isEmailVerified: true,
        isAdmin: false,
        gender: null,
        primaryTrack: null,
        additionalTracks: [],
        accountType: AccountType.SOLO,
      });

      const result = await service.googleLogin(googleProfile);

      expect(prisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            email: googleProfile.email,
            name: googleProfile.name,
            isEmailVerified: true,
          }),
        }),
      );
      expect(result.isNewUser).toBe(true);
    });

    it('should grant initial credits to new Google user', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('random-hashed');
      prisma.user.create.mockResolvedValue({
        id: 'new-google-user',
        email: googleProfile.email,
        name: googleProfile.name,
        avatarUrl: null,
        credits: 100000,
        totalCreditsUsed: 0,
        isEmailVerified: true,
        isAdmin: false,
        gender: null,
        primaryTrack: null,
        additionalTracks: [],
        accountType: AccountType.SOLO,
      });

      await service.googleLogin(googleProfile);

      expect(creditsService.addCredits).toHaveBeenCalledWith(
        'new-google-user',
        0,
        CreditTransactionType.INITIAL_GRANT,
        'Account created — free plan (Learn is free; credits arrive with a subscription)',
      );
    });

    it('should send welcome email for new Google user', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('random-hashed');
      prisma.user.create.mockResolvedValue({
        id: 'new-google-user',
        email: googleProfile.email,
        name: googleProfile.name,
        avatarUrl: null,
        credits: 100000,
        totalCreditsUsed: 0,
        isEmailVerified: true,
        isAdmin: false,
        gender: null,
        primaryTrack: null,
        additionalTracks: [],
        accountType: AccountType.SOLO,
      });

      await service.googleLogin(googleProfile);

      expect(mailService.sendWelcomeEmail).toHaveBeenCalledWith(
        googleProfile.email,
        googleProfile.name,
      );
    });

    it('should return existing user if email already exists', async () => {
      const existingUser = {
        id: 'existing-user',
        email: googleProfile.email,
        name: 'Existing',
        avatarUrl: null,
        credits: 50000,
        totalCreditsUsed: 10000,
        isEmailVerified: true,
        isAdmin: false,
        gender: null,
        primaryTrack: null,
        additionalTracks: [],
        accountType: AccountType.SOLO,
      };
      prisma.user.findFirst.mockResolvedValue(existingUser);

      const result = await service.googleLogin(googleProfile);

      expect(prisma.user.create).not.toHaveBeenCalled();
      expect(result.isNewUser).toBe(false);
      expect(result.user.id).toBe('existing-user');
    });

    it('should mark unverified existing user as verified via Google login', async () => {
      const unverifiedUser = {
        id: 'unverified-user',
        email: googleProfile.email,
        name: 'Unverified',
        avatarUrl: null,
        credits: 100000,
        totalCreditsUsed: 0,
        isEmailVerified: false,
        isAdmin: false,
        gender: null,
        primaryTrack: null,
        additionalTracks: [],
        accountType: AccountType.SOLO,
      };
      prisma.user.findFirst.mockResolvedValue(unverifiedUser);
      prisma.user.update.mockResolvedValue({
        ...unverifiedUser,
        isEmailVerified: true,
      });

      const result = await service.googleLogin(googleProfile);

      // Backfills verification (and the stable googleId for legacy accounts).
      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'unverified-user' },
          data: expect.objectContaining({ isEmailVerified: true }),
        }),
      );
      expect(result.user.isEmailVerified).toBe(true);
    });

    it('should return tokens on Google login', async () => {
      prisma.user.findFirst.mockResolvedValue({
        ...mockUser,
        googleId: 'g-123',
        email: googleProfile.email,
      });

      const result = await service.googleLogin(googleProfile);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
    });

    it('should use email prefix as name when Google name is empty', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('random-hashed');
      prisma.user.create.mockResolvedValue({
        id: 'new-user',
        email: 'noname@example.com',
        name: 'noname',
        avatarUrl: null,
        credits: 100000,
        totalCreditsUsed: 0,
        isEmailVerified: true,
        isAdmin: false,
        gender: null,
        primaryTrack: null,
        additionalTracks: [],
        accountType: AccountType.SOLO,
      });

      await service.googleLogin({
        email: 'noname@example.com',
        name: '',
        googleId: '456',
      });

      const createCall = prisma.user.create.mock.calls[0][0];
      expect(createCall.data.name).toBe('noname');
    });
  });

  // ─── generateTokens (via public methods) ──────────────────────────

  describe('token generation', () => {
    it('should generate access and refresh tokens with correct config', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      prisma.subscription.findUnique.mockResolvedValue(null);
      jwtService.signAsync
        .mockResolvedValueOnce('access-tok')
        .mockResolvedValueOnce('refresh-tok');

      await service.login({ email: mockUser.email, password: 'pass' });

      expect(jwtService.signAsync).toHaveBeenCalledTimes(2);
      // Access token call
      expect(jwtService.signAsync).toHaveBeenCalledWith(
        { sub: mockUser.id, email: mockUser.email },
        { expiresIn: '6h' },
      );
      // Refresh token call
      expect(jwtService.signAsync).toHaveBeenCalledWith(
        { sub: mockUser.id, email: mockUser.email },
        { expiresIn: '7d' },
      );
    });
  });

  // ─── createWebHandoffCode() ───────────────────────────────────────

  describe('createWebHandoffCode', () => {
    const handoffUser = {
      id: mockUser.id,
      email: mockUser.email,
      name: mockUser.name,
      isEmailVerified: true,
      isAdmin: false,
      accountType: AccountType.SOLO,
    };

    it('should throw UnauthorizedException when the user no longer exists', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.createWebHandoffCode('gone')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should mint a 60s code that exchanges once for fresh tokens', async () => {
      prisma.user.findUnique.mockResolvedValue(handoffUser);
      jwtService.signAsync
        .mockResolvedValueOnce('handoff-access')
        .mockResolvedValueOnce('handoff-refresh');

      const { code, expiresIn } = await service.createWebHandoffCode(
        mockUser.id,
      );

      expect(code).toMatch(/^[0-9a-f]{64}$/);
      expect(expiresIn).toBe(60);

      const exchanged = service.exchangeOAuthCode(code);
      expect(exchanged).toMatchObject({
        accessToken: 'handoff-access',
        refreshToken: 'handoff-refresh',
        isNewUser: false,
      });
    });

    it('should reject a replayed code (single-use)', async () => {
      prisma.user.findUnique.mockResolvedValue(handoffUser);

      const { code } = await service.createWebHandoffCode(mockUser.id);

      expect(service.exchangeOAuthCode(code)).not.toBeNull();
      expect(service.exchangeOAuthCode(code)).toBeNull();
    });

    it('should reject a code after its 60s TTL elapses', async () => {
      prisma.user.findUnique.mockResolvedValue(handoffUser);
      const nowSpy = jest.spyOn(Date, 'now').mockReturnValue(1_000_000);

      const { code } = await service.createWebHandoffCode(mockUser.id);

      nowSpy.mockReturnValue(1_000_000 + 61_000);
      expect(service.exchangeOAuthCode(code)).toBeNull();

      nowSpy.mockRestore();
    });
  });
});
