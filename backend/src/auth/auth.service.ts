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
import { runInBackground } from '../common/utils/run-in-background';
import { CreditTransactionType, AccountType } from '@prisma/client';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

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
  ) {}

  async register(dto: RegisterDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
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
        password: hashedPassword,
        gender: dto.gender,
        accountType,
        primaryTrack: dto.primaryTrack,
        companyName: dto.companyName,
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
        select: { id: true, email: true, name: true },
      });
      if (referrer) {
        updateData.referredById = referrer.id;
        // Grant 100k bonus credits to both referrer and new user
        await this.creditsService.addCredits(
          referrer.id,
          100000,
          CreditTransactionType.REFERRAL_BONUS,
          `Referral bonus: ${dto.name} signed up with your code`,
        );
        await this.creditsService.addCredits(
          user.id,
          100000,
          CreditTransactionType.REFERRAL_BONUS,
          'Referral bonus: signed up with a referral code',
        );
        await this.prisma.referralReward.create({
          data: {
            referrerId: referrer.id,
            referredId: user.id,
            referrerAmount: 100000,
            referredAmount: 100000,
          },
        });
        runInBackground(
          this.mailService.sendReferralSuccessEmail(
            referrer.email,
            referrer.name,
            dto.name,
          ),
          'mail.sendReferralSuccessEmail',
        );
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
    const user = await this.prisma.user.findFirst({
      where: {
        email,
        emailVerificationToken: otp,
        emailVerificationExpiry: { gte: new Date() },
      },
    });

    if (!user) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpiry: null,
      },
    });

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
          select: { planSlug: true, status: true },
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
    ] = await Promise.all([
      this.planLimitService.isFreeDesignLocked(userId),
      this.planLimitService.isFreeCareerPathLocked(userId),
      this.planLimitService.isFreeInterviewPrepLocked(userId),
      this.planLimitService.isFreeMockInterviewLocked(userId),
    ]);
    return {
      ...user,
      freeDesignLocked,
      freeCareerPathLocked,
      freeInterviewPrepLocked,
      freeMockInterviewLocked,
      subscription: user.subscription
        ? {
            planSlug: user.subscription.planSlug,
            status: user.subscription.status,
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

  async googleLogin(profile: {
    email: string;
    name: string;
    googleId: string;
  }) {
    if (!profile.email) {
      throw new BadRequestException('Google account has no email');
    }

    let user = await this.prisma.user.findUnique({
      where: { email: profile.email },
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
        primaryTrack: true,
        additionalTracks: true,
        accountType: true,
      },
    });

    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      const randomPassword = crypto.randomBytes(32).toString('hex');
      const hashedPassword = await bcrypt.hash(randomPassword, 12);

      user = await this.prisma.user.create({
        data: {
          name: profile.name || profile.email.split('@')[0],
          email: profile.email,
          password: hashedPassword,
          isEmailVerified: true,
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
          primaryTrack: true,
          additionalTracks: true,
          accountType: true,
        },
      });

      await this.creditsService.addCredits(
        user.id,
        0,
        CreditTransactionType.INITIAL_GRANT,
        'Account created — free plan (Learn is free; credits arrive with a subscription)',
      );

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
    } else if (!user.isEmailVerified) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { isEmailVerified: true },
      });
      user = { ...user, isEmailVerified: true };
    }

    const tokens = await this.generateTokens(user.id, user.email);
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

  async deleteAccount(userId: string) {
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

    // Delete records with RESTRICT FK constraints (must be removed before user deletion)
    await this.prisma.designLike.deleteMany({ where: { userId } });
    await this.prisma.publishedDesign.deleteMany({
      where: { authorId: userId },
    });

    // Delete user — all CASCADE relations are cleaned up automatically
    await this.prisma.user.delete({ where: { id: userId } });

    runInBackground(
      this.auditService.log({
        userId,
        action: 'user.account_deleted',
        resource: 'user',
        resourceId: userId,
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
      select: { referredById: true, name: true },
    });
    if (!user) throw new BadRequestException('User not found');
    if (user.referredById)
      throw new BadRequestException('Referral code already applied');

    const referrer = await this.prisma.user.findUnique({
      where: { referralCode: code },
      select: { id: true, email: true, name: true },
    });
    if (!referrer) throw new BadRequestException('Invalid referral code');
    if (referrer.id === userId)
      throw new BadRequestException('Cannot refer yourself');

    // Check if reward already exists
    const existing = await this.prisma.referralReward.findFirst({
      where: { referredId: userId },
    });
    if (existing)
      throw new BadRequestException('Referral bonus already claimed');

    // Grant 100k bonus credits to both
    await this.creditsService.addCredits(
      referrer.id,
      100000,
      CreditTransactionType.REFERRAL_BONUS,
      `Referral bonus: ${user.name} signed up with your code`,
    );
    await this.creditsService.addCredits(
      userId,
      100000,
      CreditTransactionType.REFERRAL_BONUS,
      'Referral bonus: signed up with a referral code',
    );

    await this.prisma.referralReward.create({
      data: {
        referrerId: referrer.id,
        referredId: userId,
        referrerAmount: 100000,
        referredAmount: 100000,
      },
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: { referredById: referrer.id },
    });

    runInBackground(
      this.mailService.sendReferralSuccessEmail(
        referrer.email,
        referrer.name,
        user.name,
      ),
      'mail.sendReferralSuccessEmail.applyReferral',
    );

    return { success: true, creditsAwarded: 100000 };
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
      select: { referralCode: true },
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

    const totalCreditsEarned = rewards.reduce(
      (sum, r) => sum + r.referrerAmount,
      0,
    );
    const frontendUrl = this.configService.get<string>(
      'FRONTEND_URL',
      'http://localhost:5173',
    );

    return {
      referralCode,
      referralLink: `${frontendUrl}/register?ref=${referralCode}`,
      totalReferrals,
      totalCreditsEarned,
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
}
