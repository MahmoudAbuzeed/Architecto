import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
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
import { runInBackground } from '../common/utils/run-in-background';
import { normalizeEmail } from '../common/utils/normalize-email';
import { emailHash, hashIp } from '../common/utils/hash';
import { isDisposableEmail } from '../common/utils/disposable-email';
import { isScopedToken } from './scoped-token';
import {
  CreditTransactionType,
  AccountType,
  ReferralRewardStatus,
} from '@prisma/client';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

// Signup context threaded from the controller for abuse checks (real client IP
// behind Caddy/CloudFront via `trust proxy` in main.ts).
export interface SignupContext {
  ip?: string;
  userAgent?: string;
}

// Max successful signups per client IP per rolling 24h. DB-backed (SignupAttempt)
// so it survives the planned multi-instance move — the in-memory throttler does not.
const MAX_SIGNUPS_PER_IP_24H = Number(process.env.MAX_SIGNUPS_PER_IP_24H || 5);
// Lifetime cap on GRANTED referral bonuses per referrer.
const MAX_REFERRAL_BONUSES = Number(process.env.MAX_REFERRAL_BONUSES || 20);
// OTP brute-force guard: lock verification after this many wrong codes.
const OTP_MAX_ATTEMPTS = 5;
const OTP_LOCK_MINUTES = 15;
// Referral reward = free Pro time (not credits — credits are internal-only under
// the "unlimited fair use" model, so they're meaningless to a recipient). Both
// the referrer and the new user get this many days of Pro; multiple referrals
// stack. See SubscriptionService.grantProReferralDays.
const REFERRAL_BONUS_DAYS = Number(process.env.REFERRAL_BONUS_DAYS || 7);

function generateReferralCode(): string {
  return crypto.randomBytes(6).toString('base64url').slice(0, 8);
}

function verifyTOTP(secret: string, token: string): boolean {
  // TOTP codes are exactly 6 digits — bail early on length mismatch.
  // crypto.timingSafeEqual requires equal-length buffers and we want to
  // compare in constant time once we know the inputs are well-formed.
  if (token.length !== 6) return false;
  const tokenBuf = Buffer.from(token);

  for (let i = -1; i <= 1; i++) {
    const time = Math.floor(Date.now() / 30000) + i;
    const buffer = Buffer.alloc(8);
    buffer.writeBigInt64BE(BigInt(time));
    const hmac = crypto.createHmac('sha1', Buffer.from(secret, 'hex'));
    hmac.update(buffer);
    const hash = hmac.digest();
    const offset = hash[hash.length - 1] & 0x0f;
    const code =
      (((hash[offset] & 0x7f) << 24) |
        (hash[offset + 1] << 16) |
        (hash[offset + 2] << 8) |
        hash[offset + 3]) %
      1000000;
    const expectedBuf = Buffer.from(code.toString().padStart(6, '0'));
    if (
      expectedBuf.length === tokenBuf.length &&
      crypto.timingSafeEqual(expectedBuf, tokenBuf)
    ) {
      return true;
    }
  }
  return false;
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private creditsService: CreditsService,
    private mailService: MailService,
    private uploadService: UploadService,
    private auditService: AuditService,
    private subscriptionService: SubscriptionService,
    private planLimitService: PlanLimitService,
    private featureFlags: FeatureFlagService,
    private turnstile: TurnstileService,
    private pow: PowService,
  ) {}

  // ─── Anti-abuse helpers ────────────────────────────────────────────

  /**
   * Issue a signup proof-of-work challenge, or `{ enabled: false }` when PoW is
   * inactive so the frontend can self-configure (solve only when required).
   */
  getPowChallenge() {
    const challenge = this.pow.createChallenge();
    return challenge ? { enabled: true, challenge } : { enabled: false };
  }

  /**
   * Reject signup when too many accounts have already been created from this IP
   * in the last 24h. DB-backed (SignupAttempt) rather than the in-memory
   * throttler so the limit holds across horizontally-scaled instances. Behind the
   * `signup_ip_velocity` flag. No-op when no IP is available.
   */
  private async assertSignupVelocity(ip?: string): Promise<void> {
    if (!ip) return;
    if (!this.featureFlags.isEnabled('signup_ip_velocity')) return;
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const count = await this.prisma.signupAttempt.count({
      where: { ipHash: hashIp(ip), succeeded: true, createdAt: { gte: since } },
    });
    if (count >= MAX_SIGNUPS_PER_IP_24H) {
      throw new ForbiddenException(
        'Too many accounts have been created from this network recently. Please try again later.',
      );
    }
  }

  /** Record a signup attempt for velocity limiting + self-referral detection. */
  private async recordSignupAttempt(
    normalized: string,
    succeeded: boolean,
    ip?: string,
  ): Promise<void> {
    if (!ip) return;
    try {
      await this.prisma.signupAttempt.create({
        data: { ipHash: hashIp(ip), normalizedEmail: normalized, succeeded },
      });
    } catch {
      // Non-fatal: velocity telemetry must never block a real signup.
    }
  }

  /** Block disposable/temp-mail domains at signup (behind `signup_block_disposable`). */
  private assertNotDisposable(email: string): void {
    if (!this.featureFlags.isEnabled('signup_block_disposable')) return;
    if (isDisposableEmail(email)) {
      throw new BadRequestException(
        'Please sign up with a permanent email address.',
      );
    }
  }

  async register(dto: RegisterDto, ctx: SignupContext = {}) {
    const normalizedEmail = normalizeEmail(dto.email);

    // 1) Anti-bot: proof-of-work challenge and/or CAPTCHA. Both no-op unless
    //    configured, so either (or neither) can be the active anti-script layer.
    if (!this.pow.verify(dto.powSolution)) {
      throw new BadRequestException(
        'Verification failed — please retry the challenge.',
      );
    }
    if (!(await this.turnstile.verify(dto.turnstileToken, ctx.ip))) {
      throw new BadRequestException('CAPTCHA verification failed.');
    }

    // 2) Disposable / temp-mail domains.
    this.assertNotDisposable(dto.email);

    // 3) Per-IP signup velocity (DB-backed, HA-safe).
    await this.assertSignupVelocity(ctx.ip);

    // 4) Duplicate guard on BOTH the raw email and its normalized form, so alias
    //    tricks (you+1@gmail.com, y.o.u@gmail.com) can't mint extra accounts.
    const existingUser = await this.prisma.user.findFirst({
      where: { OR: [{ email: dto.email }, { normalizedEmail }] },
      select: { id: true },
    });
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);

    // Generate 6-digit OTP for email verification
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const verificationExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const accountType = dto.accountType ?? AccountType.SOLO;

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        normalizedEmail,
        password: hashedPassword,
        gender: dto.gender,
        accountType,
        primaryTrack: dto.primaryTrack,
        companyName: dto.companyName,
        signupSource: dto.signupSource,
        signupMedium: dto.signupMedium,
        signupCampaign: dto.signupCampaign,
        signupReferrer: dto.signupReferrer,
        emailVerificationToken: otp,
        emailVerificationExpiry: verificationExpiry,
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        credits: true,
        totalCreditsUsed: true,
        isEmailVerified: true,
        isAdmin: true,
        gender: true,
        accountType: true,
        primaryTrack: true,
        additionalTracks: true,
        companyName: true,
      },
    });

    await this.creditsService.addCredits(
      user.id,
      0,
      CreditTransactionType.INITIAL_GRANT,
      'Account created — free plan (Learn is free; credits arrive with a subscription)',
    );

    // Generate referral code and handle referral bonus
    const referralCode = generateReferralCode();
    const updateData: { referralCode: string; referredById?: string } = {
      referralCode,
    };

    if (dto.referralCode) {
      const referrer = await this.prisma.user.findUnique({
        where: { referralCode: dto.referralCode },
        select: { id: true },
      });
      if (referrer && referrer.id !== user.id) {
        updateData.referredById = referrer.id;
        // Record the link only — payout is WITHHELD until the referred user
        // verifies their email and clears the anti-farming gates. See
        // grantReferralIfEligible(), invoked from verifyOtp(). This kills the
        // "create account, self-refer, farm the reward, never verify" loop.
        await this.prisma.referralReward.create({
          data: {
            referrerId: referrer.id,
            referredId: user.id,
            referrerAmount: 0, // legacy credit field — reward is Pro-days now
            referredAmount: 0,
            referrerDays: REFERRAL_BONUS_DAYS,
            referredDays: REFERRAL_BONUS_DAYS,
            status: ReferralRewardStatus.PENDING,
          },
        });
      }
    }

    const freshUser = await this.prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        credits: true,
        totalCreditsUsed: true,
        isEmailVerified: true,
        isAdmin: true,
        gender: true,
        accountType: true,
        companyName: true,
      },
    });

    // Auto-create Team + EnterpriseAccount for enterprise signups
    if (accountType === AccountType.ENTERPRISE && dto.companyName) {
      const slug = dto.companyName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const existingSlug = await this.prisma.team.findUnique({
        where: { slug },
      });
      const finalSlug = existingSlug ? `${slug}-${Date.now()}` : slug;

      const team = await this.prisma.team.create({
        data: {
          name: dto.companyName,
          slug: finalSlug,
          ownerId: freshUser.id,
          members: { create: { userId: freshUser.id, role: 'OWNER' } },
        },
      });

      await this.prisma.enterpriseAccount.create({
        data: {
          name: dto.companyName,
          slug: finalSlug,
          contactName: dto.name,
          contactEmail: dto.email,
          teamId: team.id,
          maxSeats: 5,
          creditsPerSeat: 1470000,
          totalCredits: 7360000,
          contractStartDate: new Date(),
        },
      });
    }

    // Record the successful signup for IP velocity + self-referral detection.
    await this.recordSignupAttempt(normalizedEmail, true, ctx.ip);

    // Send OTP email (non-blocking, fire-and-forget)
    runInBackground(
      this.mailService.sendOtpEmail(freshUser.email, freshUser.name, otp),
      'mail.sendOtpEmail.register',
    );

    runInBackground(
      this.auditService.log({
        userId: freshUser.id,
        action: 'user.register',
        resource: 'user',
        resourceId: freshUser.id,
        ipAddress: ctx.ip,
        userAgent: ctx.userAgent,
      }),
      'audit.user.register',
    );

    return {
      message:
        'Registration successful. Please verify your email with the OTP sent.',
      email: freshUser.email,
      requiresVerification: true,
    };
  }

  async verifyOtp(email: string, otp: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    // OTP brute-force lockout (a 6-digit code is guessable without a cap).
    if (user.otpLockedUntil && user.otpLockedUntil > new Date()) {
      const mins = Math.ceil(
        (user.otpLockedUntil.getTime() - Date.now()) / 60000,
      );
      throw new ForbiddenException(
        `Too many incorrect codes. Try again in ${mins} minute(s).`,
      );
    }

    const valid =
      !!user.emailVerificationToken &&
      user.emailVerificationToken === otp &&
      !!user.emailVerificationExpiry &&
      user.emailVerificationExpiry >= new Date();

    if (!valid) {
      const attempts = user.failedOtpAttempts + 1;
      const data: { failedOtpAttempts: number; otpLockedUntil?: Date } = {
        failedOtpAttempts: attempts,
      };
      if (attempts >= OTP_MAX_ATTEMPTS) {
        data.otpLockedUntil = new Date(
          Date.now() + OTP_LOCK_MINUTES * 60 * 1000,
        );
      }
      await this.prisma.user.update({ where: { id: user.id }, data });
      throw new BadRequestException('Invalid or expired OTP');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpiry: null,
        failedOtpAttempts: 0,
        otpLockedUntil: null,
      },
    });

    // Now that the user proved control of the inbox, release any withheld
    // referral payout (subject to the self-referral + lifetime-cap gates).
    runInBackground(
      this.grantReferralIfEligible(user.id),
      'referral.grantOnVerify',
    );

    // Send welcome email after successful email verification (non-blocking, fire-and-forget)
    runInBackground(
      this.mailService.sendWelcomeEmail(user.email, user.name),
      'mail.sendWelcomeEmail.verify',
    );
    // Notify admin about new user registration
    runInBackground(
      this.mailService.sendNewUserNotificationEmail({
        name: user.name,
        email: user.email,
        method: 'email',
      }),
      'mail.sendNewUserNotificationEmail.email',
    );

    // Now issue tokens since the user is verified
    const tokens = await this.generateTokens(user.id, user.email);

    runInBackground(
      this.stampLastLogin(user.id),
      'auth.stampLastLogin.verifyEmail',
    );

    const subscription = await this.prisma.subscription.findUnique({
      where: { userId: user.id },
      select: { planSlug: true, status: true },
    });

    runInBackground(
      this.auditService.log({
        userId: user.id,
        action: 'user.email_verified',
        resource: 'user',
        resourceId: user.id,
      }),
      'audit.user.email_verified',
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: (user as { avatarUrl?: string }).avatarUrl ?? null,
        credits: user.credits,
        totalCreditsUsed: user.totalCreditsUsed,
        isEmailVerified: true,
        isAdmin: user.isAdmin,
        gender: (user as { gender?: string }).gender ?? null,
        accountType:
          (user as { accountType?: AccountType }).accountType ??
          AccountType.SOLO,
        companyName: (user as { companyName?: string }).companyName ?? null,
        subscription: subscription
          ? { planSlug: subscription.planSlug, status: subscription.status }
          : null,
      },
      ...tokens,
    };
  }

  async resendOtp(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true, isEmailVerified: true },
    });

    if (!user) {
      // Don't reveal if email exists
      return { message: 'If an account exists, a new OTP has been sent.' };
    }

    if (user.isEmailVerified) {
      return { message: 'Email is already verified' };
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerificationToken: otp,
        emailVerificationExpiry: expiry,
      },
    });

    runInBackground(
      this.mailService.sendOtpEmail(user.email, user.name, otp),
      'mail.sendOtpEmail.resend',
    );

    return { message: 'If an account exists, a new OTP has been sent.' };
  }

  // Keep legacy verify-email for old verification links
  async verifyEmail(token: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        emailVerificationToken: token,
        emailVerificationExpiry: { gte: new Date() },
      },
    });

    if (!user) {
      throw new BadRequestException('Invalid or expired verification link');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpiry: null,
      },
    });

    runInBackground(
      this.mailService.sendWelcomeEmail(user.email, user.name),
      'mail.sendWelcomeEmail.legacy',
    );
    runInBackground(
      this.mailService.sendNewUserNotificationEmail({
        name: user.name,
        email: user.email,
        method: 'email',
      }),
      'mail.sendNewUserNotificationEmail.legacy',
    );

    return { message: 'Email verified successfully' };
  }

  async resendVerification(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, isEmailVerified: true },
    });

    if (!user) throw new UnauthorizedException();
    if (user.isEmailVerified) {
      return { message: 'Email is already verified' };
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerificationToken: otp,
        emailVerificationExpiry: expiry,
      },
    });

    runInBackground(
      this.mailService.sendOtpEmail(user.email, user.name, otp),
      'mail.sendOtpEmail.resendVerification',
    );

    return { message: 'Verification OTP sent' };
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true },
    });

    // Always return success to prevent email enumeration
    if (!user) {
      return {
        message:
          'If an account exists with that email, a reset link has been sent.',
      };
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1h

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: token,
        passwordResetExpiry: expiry,
      },
    });

    runInBackground(
      this.mailService.sendPasswordResetEmail(user.email, user.name, token),
      'mail.sendPasswordResetEmail',
    );

    runInBackground(
      this.auditService.log({
        userId: user.id,
        action: 'user.password_reset_requested',
        resource: 'user',
        resourceId: user.id,
      }),
      'audit.user.password_reset_requested',
    );

    return {
      message:
        'If an account exists with that email, a reset link has been sent.',
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        passwordResetToken: token,
        passwordResetExpiry: { gte: new Date() },
      },
    });

    if (!user) {
      throw new BadRequestException('Invalid or expired reset link');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        passwordResetToken: null,
        passwordResetExpiry: null,
      },
    });

    runInBackground(
      this.auditService.log({
        userId: user.id,
        action: 'user.password_reset',
        resource: 'user',
        resourceId: user.id,
      }),
      'audit.user.password_reset',
    );

    // Notify user that their password was changed
    runInBackground(
      this.mailService.sendPasswordChangedEmail(user.email, user.name),
      'mail.sendPasswordChangedEmail',
    );

    return { message: 'Password reset successfully' };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Account lockout check
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingMs = user.lockedUntil.getTime() - Date.now();
      const remainingMinutes = Math.ceil(remainingMs / 60000);
      runInBackground(
        this.auditService.log({
          userId: user.id,
          action: 'user.account_locked',
          resource: 'user',
          resourceId: user.id,
        }),
        'audit.user.account_locked.lookup',
      );
      throw new ForbiddenException(
        `Account locked. Try again after ${remainingMinutes} minutes.`,
      );
    }

    const passwordMatch = await bcrypt.compare(dto.password, user.password);

    if (!passwordMatch) {
      const newAttempts = user.failedLoginAttempts + 1;
      const updateData: { failedLoginAttempts: number; lockedUntil?: Date } = {
        failedLoginAttempts: newAttempts,
      };
      if (newAttempts >= 5) {
        updateData.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
      await this.prisma.user.update({
        where: { id: user.id },
        data: updateData,
      });
      runInBackground(
        this.auditService.log({
          userId: user.id,
          action: 'user.login_failed',
          resource: 'user',
          resourceId: user.id,
        }),
        'audit.user.login_failed',
      );
      if (newAttempts >= 5) {
        runInBackground(
          this.auditService.log({
            userId: user.id,
            action: 'user.account_locked',
            resource: 'user',
            resourceId: user.id,
          }),
          'audit.user.account_locked.threshold',
        );
        // Notify user their account has been locked
        runInBackground(
          this.mailService.sendAccountLockedEmail(user.email, user.name),
          'mail.sendAccountLockedEmail',
        );
      }
      throw new UnauthorizedException('Invalid credentials');
    }

    // Reset failed attempts on successful login
    if (user.failedLoginAttempts > 0 || user.lockedUntil) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: 0, lockedUntil: null },
      });
    }

    // Email verification check — block unverified users and resend OTP
    if (!user.isEmailVerified) {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiry = new Date(Date.now() + 10 * 60 * 1000);
      await this.prisma.user.update({
        where: { id: user.id },
        data: { emailVerificationToken: otp, emailVerificationExpiry: expiry },
      });
      runInBackground(
        this.mailService.sendOtpEmail(user.email, user.name, otp),
        'mail.sendOtpEmail.loginUnverified',
      );
      return {
        requiresVerification: true,
        email: user.email,
        message: 'Email not verified. A new OTP has been sent.',
      };
    }

    // 2FA check
    if (user.twoFactorEnabled) {
      return { requiresTwoFactor: true, userId: user.id };
    }

    const tokens = await this.generateTokens(user.id, user.email);

    runInBackground(this.stampLastLogin(user.id), 'auth.stampLastLogin.login');

    const subscription = await this.prisma.subscription.findUnique({
      where: { userId: user.id },
      select: { planSlug: true, status: true },
    });

    runInBackground(
      this.auditService.log({
        userId: user.id,
        action: 'user.login',
        resource: 'user',
        resourceId: user.id,
      }),
      'audit.user.login',
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: (user as { avatarUrl?: string }).avatarUrl ?? null,
        credits: user.credits,
        totalCreditsUsed: user.totalCreditsUsed,
        isEmailVerified: user.isEmailVerified,
        isAdmin: user.isAdmin,
        accountType:
          (user as { accountType?: AccountType }).accountType ??
          AccountType.SOLO,
        companyName: (user as { companyName?: string }).companyName ?? null,
        subscription: subscription
          ? { planSlug: subscription.planSlug, status: subscription.status }
          : null,
      },
      ...tokens,
    };
  }

  async refreshToken(refreshToken: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }

    let payload: { sub: string; email: string };
    try {
      payload = await this.jwtService.verifyAsync(refreshToken);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
    if (isScopedToken(payload)) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        name: true,
        credits: true,
        totalCreditsUsed: true,
        isEmailVerified: true,
        isAdmin: true,
        gender: true,
        accountType: true,
        companyName: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException();
    }

    const tokens = await this.generateTokens(user.id, user.email);

    return { user, ...tokens };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        credits: true,
        totalCreditsUsed: true,
        isEmailVerified: true,
        isAdmin: true,
        gender: true,
        arabicVoiceStyle: true,
        accountType: true,
        primaryTrack: true,
        additionalTracks: true,
        companyName: true,
        createdAt: true,
        subscription: {
          select: { planSlug: true, status: true, currentPeriodEnd: true },
        },
      },
    });
    if (!user) return null;
    // Proactive "one free try, then locked" signals for the client. True only for
    // free-tier users who've spent their free try of each paid feature; mirror the
    // server-side enforcement so the UI can lock the feature before a doomed try.
    // Batched — these are independent DB round-trips in a hot endpoint.
    const [
      freeDesignLocked,
      freeCareerPathLocked,
      freeInterviewPrepLocked,
      freeMockInterviewLocked,
      freeTopicLocked,
    ] = await Promise.all([
      this.planLimitService.isFreeDesignLocked(userId),
      this.planLimitService.isFreeCareerPathLocked(userId),
      this.planLimitService.isFreeInterviewPrepLocked(userId),
      this.planLimitService.isFreeMockInterviewLocked(userId),
      this.planLimitService.isFreeTopicLocked(userId),
    ]);
    return {
      ...user,
      freeDesignLocked,
      freeCareerPathLocked,
      freeInterviewPrepLocked,
      freeMockInterviewLocked,
      freeTopicLocked,
      subscription: user.subscription
        ? {
            planSlug: user.subscription.planSlug,
            status: user.subscription.status,
            // Lets the client apply the same grace-period rule as the server
            // (see PlanLimitService.subscriptionEntitlesPaidPlan) so a user who
            // cancels auto-renew isn't shown upgrade ads while still in-period.
            currentPeriodEnd: user.subscription.currentPeriodEnd,
          }
        : null,
    };
  }

  async updateProfile(
    userId: string,
    data: {
      name?: string;
      avatarUrl?: string | null;
      gender?: string;
      arabicVoiceStyle?: 'dialect' | 'multilingual' | null;
      primaryTrack?: string;
      additionalTracks?: string[];
    },
  ) {
    const updateData: Record<string, unknown> = {};
    if (data.name !== undefined) updateData.name = data.name.trim();
    if (data.gender !== undefined) updateData.gender = data.gender;
    if (data.arabicVoiceStyle !== undefined)
      updateData.arabicVoiceStyle = data.arabicVoiceStyle;
    if (data.primaryTrack !== undefined)
      updateData.primaryTrack = data.primaryTrack;
    if (data.additionalTracks !== undefined) {
      updateData.additionalTracks = data.additionalTracks;
    }
    if (data.avatarUrl !== undefined) {
      // Delete the old avatar from S3 when it is being replaced or removed
      const existing = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { avatarUrl: true },
      });
      if (existing?.avatarUrl && existing.avatarUrl !== data.avatarUrl) {
        await this.uploadService.deleteFile(existing.avatarUrl);
      }
      updateData.avatarUrl = data.avatarUrl || null;
    }

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        credits: true,
        totalCreditsUsed: true,
        isEmailVerified: true,
        isAdmin: true,
        gender: true,
        arabicVoiceStyle: true,
        primaryTrack: true,
        additionalTracks: true,
        accountType: true,
        createdAt: true,
      },
    });
    return user;
  }

  async googleLogin(
    profile: {
      email: string;
      name: string;
      googleId: string;
    },
    ctx: SignupContext = {},
  ) {
    if (!profile.email) {
      throw new BadRequestException('Google account has no email');
    }

    const normalizedEmail = normalizeEmail(profile.email);
    const googleSelect = {
      id: true,
      email: true,
      name: true,
      avatarUrl: true,
      credits: true,
      totalCreditsUsed: true,
      isEmailVerified: true,
      isAdmin: true,
      gender: true,
      primaryTrack: true,
      additionalTracks: true,
      accountType: true,
      googleId: true,
    } as const;

    // Dedupe by stable Google subject id, then normalized email, then raw email
    // (older accounts predate normalizedEmail and match on the exact address).
    let user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { googleId: profile.googleId },
          { normalizedEmail },
          { email: profile.email },
        ],
      },
      select: googleSelect,
    });

    let isNewUser = false;

    if (!user) {
      // New Google signup — apply the same abuse gates as password signup.
      this.assertNotDisposable(profile.email);
      await this.assertSignupVelocity(ctx.ip);

      isNewUser = true;
      const randomPassword = crypto.randomBytes(32).toString('hex');
      const hashedPassword = await bcrypt.hash(randomPassword, 12);

      user = await this.prisma.user.create({
        data: {
          name: profile.name || profile.email.split('@')[0],
          email: profile.email,
          normalizedEmail,
          googleId: profile.googleId,
          password: hashedPassword,
          isEmailVerified: true,
        },
        select: googleSelect,
      });

      await this.creditsService.addCredits(
        user.id,
        0,
        CreditTransactionType.INITIAL_GRANT,
        'Account created — free plan (Learn is free; credits arrive with a subscription)',
      );

      await this.recordSignupAttempt(normalizedEmail, true, ctx.ip);

      runInBackground(
        this.mailService.sendWelcomeEmail(user.email, user.name),
        'mail.sendWelcomeEmail.google',
      );
      // Notify admin about new Google OAuth user
      runInBackground(
        this.mailService.sendNewUserNotificationEmail({
          name: user.name,
          email: user.email,
          method: 'google',
        }),
        'mail.sendNewUserNotificationEmail.google',
      );
    } else {
      // Existing account matched — backfill missing google id / verification.
      // normalizedEmail is intentionally left to the idempotent seed backfill,
      // which resolves legacy collisions safely.
      const patch: { isEmailVerified?: boolean; googleId?: string } = {};
      if (!user.isEmailVerified) patch.isEmailVerified = true;
      if (!user.googleId) patch.googleId = profile.googleId;
      if (Object.keys(patch).length > 0) {
        try {
          await this.prisma.user.update({
            where: { id: user.id },
            data: patch,
          });
          user = { ...user, ...patch };
        } catch {
          // A googleId unique clash is not expected (stable per person); ignore
          // and proceed with login.
        }
      }
    }

    const tokens = await this.generateTokens(user.id, user.email);
    runInBackground(this.stampLastLogin(user.id), 'auth.stampLastLogin.google');
    return { user, isNewUser, ...tokens };
  }

  async appleLogin(
    profile: {
      email: string;
      name: string;
      appleId: string;
    },
    ctx: SignupContext = {},
  ) {
    if (!profile.email) {
      throw new BadRequestException('Apple account has no email');
    }

    const normalizedEmail = normalizeEmail(profile.email);
    const appleSelect = {
      id: true,
      email: true,
      name: true,
      avatarUrl: true,
      credits: true,
      totalCreditsUsed: true,
      isEmailVerified: true,
      isAdmin: true,
      gender: true,
      primaryTrack: true,
      additionalTracks: true,
      accountType: true,
      googleId: true,
      appleId: true,
    } as const;

    // Dedupe by stable Apple subject id, then normalized email, then raw email
    // (matches the Google flow so a user who signed up either way is one account).
    let user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { appleId: profile.appleId },
          { normalizedEmail },
          { email: profile.email },
        ],
      },
      select: appleSelect,
    });

    let isNewUser = false;

    if (!user) {
      // New Apple signup — apply the same abuse gates as password/Google signup.
      this.assertNotDisposable(profile.email);
      await this.assertSignupVelocity(ctx.ip);

      isNewUser = true;
      const randomPassword = crypto.randomBytes(32).toString('hex');
      const hashedPassword = await bcrypt.hash(randomPassword, 12);

      user = await this.prisma.user.create({
        data: {
          name: profile.name || profile.email.split('@')[0],
          email: profile.email,
          normalizedEmail,
          appleId: profile.appleId,
          password: hashedPassword,
          isEmailVerified: true,
        },
        select: appleSelect,
      });

      await this.creditsService.addCredits(
        user.id,
        0,
        CreditTransactionType.INITIAL_GRANT,
        'Account created — free plan (Learn is free; credits arrive with a subscription)',
      );

      await this.recordSignupAttempt(normalizedEmail, true, ctx.ip);

      runInBackground(
        this.mailService.sendWelcomeEmail(user.email, user.name),
        'mail.sendWelcomeEmail.apple',
      );
      runInBackground(
        this.mailService.sendNewUserNotificationEmail({
          name: user.name,
          email: user.email,
          method: 'apple',
        }),
        'mail.sendNewUserNotificationEmail.apple',
      );
    } else {
      // Existing account matched — backfill missing apple id / verification.
      const patch: { isEmailVerified?: boolean; appleId?: string } = {};
      if (!user.isEmailVerified) patch.isEmailVerified = true;
      if (!user.appleId) patch.appleId = profile.appleId;
      if (Object.keys(patch).length > 0) {
        try {
          await this.prisma.user.update({
            where: { id: user.id },
            data: patch,
          });
          user = { ...user, ...patch };
        } catch {
          // An appleId unique clash is not expected (stable per person); ignore
          // and proceed with login.
        }
      }
    }

    const tokens = await this.generateTokens(user.id, user.email);
    runInBackground(this.stampLastLogin(user.id), 'auth.stampLastLogin.apple');
    return { user, isNewUser, ...tokens };
  }

  // ─── Two-Factor Authentication ──────────────────────────────────

  async enableTwoFactor(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, twoFactorEnabled: true },
    });

    if (!user) throw new UnauthorizedException();
    if (user.twoFactorEnabled) {
      throw new BadRequestException(
        'Two-factor authentication is already enabled',
      );
    }

    const secret = crypto.randomBytes(20).toString('hex');

    await this.prisma.user.update({
      where: { id: userId },
      data: { twoFactorSecret: secret },
    });

    const otpauthUri = `otpauth://totp/Architecto:${encodeURIComponent(user.email)}?secret=${secret}&issuer=Architecto&algorithm=SHA1&digits=6&period=30`;

    return { secret, otpauthUri };
  }

  async verifyAndActivateTwoFactor(userId: string, token: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, twoFactorSecret: true, twoFactorEnabled: true },
    });

    if (!user) throw new UnauthorizedException();
    if (user.twoFactorEnabled) {
      throw new BadRequestException(
        'Two-factor authentication is already enabled',
      );
    }
    if (!user.twoFactorSecret) {
      throw new BadRequestException(
        'Two-factor setup not initiated. Call enable first.',
      );
    }

    if (!verifyTOTP(user.twoFactorSecret, token)) {
      throw new BadRequestException('Invalid verification code');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { twoFactorEnabled: true },
    });

    runInBackground(
      this.auditService.log({
        userId,
        action: 'user.2fa_enabled',
        resource: 'user',
        resourceId: userId,
      }),
      'audit.user.2fa_enabled',
    );

    // Notify user that 2FA was enabled
    const twoFaUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });
    if (twoFaUser) {
      runInBackground(
        this.mailService.sendTwoFactorEnabledEmail(
          twoFaUser.email,
          twoFaUser.name,
        ),
        'mail.sendTwoFactorEnabledEmail',
      );
    }

    return { message: 'Two-factor authentication enabled successfully' };
  }

  async verifyTwoFactorLogin(userId: string, token: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        credits: true,
        totalCreditsUsed: true,
        isEmailVerified: true,
        isAdmin: true,
        gender: true,
        twoFactorSecret: true,
        twoFactorEnabled: true,
      },
    });

    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (!user.twoFactorEnabled || !user.twoFactorSecret) {
      throw new BadRequestException('Two-factor authentication is not enabled');
    }

    if (!verifyTOTP(user.twoFactorSecret, token)) {
      throw new UnauthorizedException('Invalid two-factor code');
    }

    const tokens = await this.generateTokens(user.id, user.email);

    runInBackground(this.stampLastLogin(user.id), 'auth.stampLastLogin.2fa');

    const subscription = await this.prisma.subscription.findUnique({
      where: { userId: user.id },
      select: { planSlug: true, status: true },
    });

    runInBackground(
      this.auditService.log({
        userId: user.id,
        action: 'user.2fa_login',
        resource: 'user',
        resourceId: user.id,
      }),
      'audit.user.2fa_login',
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl ?? null,
        credits: user.credits,
        totalCreditsUsed: user.totalCreditsUsed,
        isEmailVerified: user.isEmailVerified,
        isAdmin: user.isAdmin,
        subscription: subscription
          ? { planSlug: subscription.planSlug, status: subscription.status }
          : null,
      },
      ...tokens,
    };
  }

  // ─── Delete Account ──────────────────────────────────────────────

  async deleteAccount(userId: string, ctx: SignupContext = {}) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, avatarUrl: true },
    });

    if (!user) throw new UnauthorizedException();

    // Send deletion confirmation email BEFORE deleting user data
    runInBackground(
      this.mailService.sendAccountDeletedEmail(user.email, user.name),
      'mail.sendAccountDeletedEmail',
    );
    runInBackground(
      this.mailService.sendAdminAccountDeletedEmail({
        name: user.name,
        email: user.email,
      }),
      'mail.sendAdminAccountDeletedEmail',
    );

    // Cancel active subscription via Lemon Squeezy if exists
    try {
      await this.subscriptionService.cancelSubscription(userId);
    } catch {
      // Subscription may not exist — that's fine
    }

    // Delete S3 avatar
    if (user.avatarUrl) {
      runInBackground(
        this.uploadService.deleteFile(user.avatarUrl),
        'upload.deleteAvatar',
      );
    }

    // Delete S3 certificate images
    const certificates = await this.prisma.certificate.findMany({
      where: { userId },
      select: { imageUrl: true },
    });
    for (const cert of certificates) {
      if (cert.imageUrl) {
        runInBackground(
          this.uploadService.deleteFile(cert.imageUrl),
          'upload.deleteCertificate',
        );
      }
    }

    // Capture the durable free-tier entitlement BEFORE deletion so re-registering
    // with the same email can't reset the free allowances. Stored as a peppered
    // hash of the normalized email — no PII — so it's GDPR-safe to retain after
    // the account is gone. Flags are OR-merged (monotonic; never un-spent).
    const hash = emailHash(user.email);
    const rawUsage = await this.planLimitService.getRawFreeUsage(userId);
    const existing = await this.prisma.freeTierEntitlement.findUnique({
      where: { emailHash: hash },
    });
    const merged = {
      freeDesignUsed:
        (existing?.freeDesignUsed ?? false) || rawUsage.freeDesignUsed,
      freeCareerUsed:
        (existing?.freeCareerUsed ?? false) || rawUsage.freeCareerUsed,
      freeInterviewUsed:
        (existing?.freeInterviewUsed ?? false) || rawUsage.freeInterviewUsed,
      freeMockUsed: (existing?.freeMockUsed ?? false) || rawUsage.freeMockUsed,
      freeTopicUsed:
        (existing?.freeTopicUsed ?? false) || rawUsage.freeTopicUsed,
    };
    const lastIpHash = ctx.ip ? hashIp(ctx.ip) : undefined;

    // Write the tombstone, clear RESTRICT-constrained rows, and delete the user
    // atomically so the entitlement and the deletion can never diverge.
    await this.prisma.$transaction(async (tx) => {
      await tx.freeTierEntitlement.upsert({
        where: { emailHash: hash },
        create: { emailHash: hash, ...merged, deleteCount: 1, lastIpHash },
        update: {
          ...merged,
          deleteCount: { increment: 1 },
          lastDeletedAt: new Date(),
          lastIpHash,
        },
      });
      await tx.designLike.deleteMany({ where: { userId } });
      await tx.publishedDesign.deleteMany({ where: { authorId: userId } });
      // Delete user — all CASCADE relations are cleaned up automatically.
      await tx.user.delete({ where: { id: userId } });
    });

    runInBackground(
      this.auditService.log({
        userId,
        action: 'user.account_deleted',
        resource: 'user',
        resourceId: userId,
        metadata: {
          emailHash: hash,
          deleteCount: (existing?.deleteCount ?? 0) + 1,
        },
      }),
      'audit.user.account_deleted',
    );

    return { message: 'Account deleted successfully' };
  }

  // ─── Referral System ──────────────────────────────────────────────

  async applyReferralCode(userId: string, code: string) {
    // Check if user already used a referral
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { referredById: true },
    });
    if (!user) throw new BadRequestException('User not found');
    if (user.referredById)
      throw new BadRequestException('Referral code already applied');

    const referrer = await this.prisma.user.findUnique({
      where: { referralCode: code },
      select: { id: true },
    });
    if (!referrer) throw new BadRequestException('Invalid referral code');
    if (referrer.id === userId)
      throw new BadRequestException('Cannot refer yourself');

    // Check if reward already exists
    const existing = await this.prisma.referralReward.findUnique({
      where: { referredId: userId },
    });
    if (existing)
      throw new BadRequestException('Referral bonus already claimed');

    // Record the link + a PENDING reward, then attempt to release it through the
    // shared gate. An already-verified user usually gets an immediate grant.
    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { referredById: referrer.id },
      });
      await tx.referralReward.create({
        data: {
          referrerId: referrer.id,
          referredId: userId,
          referrerAmount: 0, // legacy credit field — reward is Pro-days now
          referredAmount: 0,
          referrerDays: REFERRAL_BONUS_DAYS,
          referredDays: REFERRAL_BONUS_DAYS,
          status: ReferralRewardStatus.PENDING,
        },
      });
    });

    const granted = await this.grantReferralIfEligible(userId);
    return granted
      ? { success: true, proDaysAwarded: REFERRAL_BONUS_DAYS }
      : { success: true, pending: true, proDaysAwarded: 0 };
  }

  /**
   * Release a WITHHELD referral payout iff it passes the anti-farming gates:
   *  (a) the referred user's email is verified,
   *  (b) it isn't a self-referral (referrer & referred share their signup IP),
   *  (c) the referrer is under the lifetime bonus cap.
   * Idempotent: the PENDING→GRANTED flip is a conditional updateMany, so credits
   * are added at most once even under concurrent calls. Returns true iff granted.
   */
  private async grantReferralIfEligible(
    referredUserId: string,
  ): Promise<boolean> {
    if (!this.featureFlags.isEnabled('referrals')) return false;

    const reward = await this.prisma.referralReward.findUnique({
      where: { referredId: referredUserId },
    });
    if (!reward || reward.status !== ReferralRewardStatus.PENDING) return false;

    const [referred, referrer] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: referredUserId },
        select: { id: true, email: true, name: true, isEmailVerified: true },
      }),
      this.prisma.user.findUnique({
        where: { id: reward.referrerId },
        select: { id: true, email: true, name: true },
      }),
    ]);
    if (!referred || !referrer) return false;

    // (a) verification gate — leave PENDING so a later verify/apply can retry.
    if (
      this.featureFlags.isEnabled('referral_require_verification') &&
      !referred.isEmailVerified
    ) {
      return false;
    }

    // (b) self-referral gate.
    if (
      this.featureFlags.isEnabled('referral_block_shared_identity') &&
      (await this.isSharedSignupIdentity(referrer.email, referred.email))
    ) {
      await this.rejectReferral(reward.id, 'shared_identity');
      return false;
    }

    // (c) lifetime cap gate.
    const grantedCount = await this.prisma.referralReward.count({
      where: { referrerId: referrer.id, status: ReferralRewardStatus.GRANTED },
    });
    if (grantedCount >= MAX_REFERRAL_BONUSES) {
      await this.rejectReferral(reward.id, 'cap_reached');
      return false;
    }

    // Claim atomically — only the winner of the flip pays out the reward.
    const claimed = await this.prisma.referralReward.updateMany({
      where: { id: reward.id, status: ReferralRewardStatus.PENDING },
      data: { status: ReferralRewardStatus.GRANTED, grantedAt: new Date() },
    });
    if (claimed.count !== 1) return false;

    // Reward = free Pro time. If a recipient already pays, the days are banked
    // and auto-applied when they lapse (their real sub is never touched).
    await this.subscriptionService.grantProReferralDays(
      referrer.id,
      reward.referrerDays,
    );
    await this.subscriptionService.grantProReferralDays(
      referred.id,
      reward.referredDays,
    );

    runInBackground(
      this.mailService.sendReferralSuccessEmail(
        referrer.email,
        referrer.name,
        referred.name,
        reward.referrerDays,
      ),
      'mail.sendReferralSuccessEmail',
    );

    return true;
  }

  private async rejectReferral(
    rewardId: string,
    reason: string,
  ): Promise<void> {
    await this.prisma.referralReward.updateMany({
      where: { id: rewardId, status: ReferralRewardStatus.PENDING },
      data: { status: ReferralRewardStatus.REJECTED },
    });
    runInBackground(
      this.auditService.log({
        action: 'referral.rejected',
        resource: 'referral_reward',
        resourceId: rewardId,
        metadata: { reason },
      }),
      'audit.referral.rejected',
    );
  }

  /** True when both accounts' most recent successful signup shared a client IP. */
  private async isSharedSignupIdentity(
    referrerEmail: string,
    referredEmail: string,
  ): Promise<boolean> {
    const [a, b] = await Promise.all([
      this.prisma.signupAttempt.findFirst({
        where: {
          normalizedEmail: normalizeEmail(referrerEmail),
          succeeded: true,
        },
        orderBy: { createdAt: 'desc' },
        select: { ipHash: true },
      }),
      this.prisma.signupAttempt.findFirst({
        where: {
          normalizedEmail: normalizeEmail(referredEmail),
          succeeded: true,
        },
        orderBy: { createdAt: 'desc' },
        select: { ipHash: true },
      }),
    ]);
    return !!a?.ipHash && a.ipHash === b?.ipHash;
  }

  async validateReferralCode(code: string) {
    const referrer = await this.prisma.user.findUnique({
      where: { referralCode: code },
      select: { name: true },
    });
    if (!referrer) {
      throw new BadRequestException('Invalid referral code');
    }
    return { valid: true, referrerName: referrer.name };
  }

  async getReferralStats(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        referralCode: true,
        bankedProReferralDays: true,
        subscription: {
          select: {
            status: true,
            providerSubscriptionId: true,
            currentPeriodEnd: true,
          },
        },
      },
    });

    // Lazy-generate referral code for existing users
    let referralCode = user?.referralCode;
    if (!referralCode) {
      referralCode = generateReferralCode();
      await this.prisma.user.update({
        where: { id: userId },
        data: { referralCode },
      });
    }

    const [totalReferrals, rewards] = await Promise.all([
      this.prisma.user.count({ where: { referredById: userId } }),
      this.prisma.referralReward.findMany({
        where: { referrerId: userId },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ]);

    // Only GRANTED rewards actually paid out Pro-days.
    const totalProDaysEarned = rewards
      .filter((r) => r.status === ReferralRewardStatus.GRANTED)
      .reduce((sum, r) => sum + r.referrerDays, 0);

    // Surface an active referral-Pro grant so the UI can show "Pro until …".
    const sub = user?.subscription;
    const proAccessUntil =
      sub &&
      sub.status === 'ACTIVE' &&
      sub.providerSubscriptionId.startsWith('referral-')
        ? sub.currentPeriodEnd
        : null;

    const frontendUrl = this.configService.get<string>(
      'FRONTEND_URL',
      'http://localhost:5173',
    );

    return {
      referralCode,
      referralLink: `${frontendUrl}/register?ref=${referralCode}`,
      totalReferrals,
      totalProDaysEarned,
      bankedProDays: user?.bankedProReferralDays ?? 0,
      proAccessUntil,
      recentRewards: rewards,
    };
  }

  // ─── OAuth Code Exchange ─────────────────────────────────────────
  // Short-lived codes that can be exchanged for tokens exactly once.
  // This prevents leaking JWT tokens in the OAuth callback URL.

  private oauthCodes = new Map<
    string,
    {
      accessToken: string;
      refreshToken: string;
      user: object;
      isNewUser: boolean;
      expiresAt: number;
    }
  >();

  storeOAuthCode(
    accessToken: string,
    refreshToken: string,
    user: object,
    isNewUser: boolean,
  ): string {
    const code = crypto.randomBytes(32).toString('hex');
    this.oauthCodes.set(code, {
      accessToken,
      refreshToken,
      user,
      isNewUser,
      expiresAt: Date.now() + 60_000, // 60 seconds
    });
    // Clean up expired codes
    for (const [key, val] of this.oauthCodes) {
      if (val.expiresAt < Date.now()) this.oauthCodes.delete(key);
    }
    return code;
  }

  exchangeOAuthCode(code: string): {
    accessToken: string;
    refreshToken: string;
    user: object;
    isNewUser: boolean;
  } | null {
    const entry = this.oauthCodes.get(code);
    if (!entry) return null;
    this.oauthCodes.delete(code); // one-time use
    if (entry.expiresAt < Date.now()) return null;
    return {
      accessToken: entry.accessToken,
      refreshToken: entry.refreshToken,
      user: entry.user,
      isNewUser: entry.isNewUser,
    };
  }

  /**
   * Mobile → web session handoff. The caller is already authenticated (this runs
   * behind JwtAuthGuard); mint a fresh token pair for that user and stash it
   * behind the same short-lived one-time code that POST /auth/oauth/exchange
   * consumes, so no long-lived token ever rides in the browser URL. Used by the
   * app to open the web checkout already signed in.
   */
  async createWebHandoffCode(
    userId: string,
  ): Promise<{ code: string; expiresIn: number }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        isEmailVerified: true,
        isAdmin: true,
        accountType: true,
      },
    });
    if (!user) throw new UnauthorizedException();
    const tokens = await this.generateTokens(user.id, user.email);
    const code = this.storeOAuthCode(
      tokens.accessToken,
      tokens.refreshToken,
      user,
      false,
    );
    return { code, expiresIn: 60 };
  }

  private async generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        expiresIn: this.configService.get('JWT_EXPIRATION', '1h'),
      }),
      this.jwtService.signAsync(payload, {
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION', '7d'),
      }),
    ]);

    return { accessToken, refreshToken };
  }

  // Records the moment of a successful login for admin visibility.
  // Called fire-and-forget from every real login path (password, 2FA,
  // OAuth, email-verify auto-login) — NOT from silent token refresh.
  private async stampLastLogin(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
    });
  }
}
