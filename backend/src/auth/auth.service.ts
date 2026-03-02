import {
  BadRequestException,
  ConflictException,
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
import { CreditTransactionType } from '@prisma/client';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private creditsService: CreditsService,
    private mailService: MailService,
    private uploadService: UploadService,
  ) {}

  async register(dto: RegisterDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        password: hashedPassword,
        emailVerificationToken: verificationToken,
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
      },
    });

    await this.creditsService.addCredits(
      user.id,
      0,
      CreditTransactionType.INITIAL_GRANT,
      'Welcome bonus: 50,000 free credits',
    );

    // Generate tokens BEFORE sending emails (in case email fails)
    const tokens = await this.generateTokens(user.id, user.email);

    // Send verification email only (non-blocking, fire-and-forget)
    // Welcome email will be sent after email verification
    this.mailService.sendVerificationEmail(user.email, user.name, verificationToken).catch(() => {});

    return { user, ...tokens };
  }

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

    // Send welcome email after successful email verification (non-blocking, fire-and-forget)
    this.mailService.sendWelcomeEmail(user.email, user.name).catch(() => {});

    return { message: 'Email verified successfully' };
  }

  async resendVerification(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true, isEmailVerified: true },
    });

    if (!user) throw new UnauthorizedException();
    if (user.isEmailVerified) {
      return { message: 'Email is already verified' };
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        emailVerificationToken: token,
        emailVerificationExpiry: expiry,
      },
    });

    this.mailService.sendVerificationEmail(user.email, user.name, token).catch(() => {});

    return { message: 'Verification email sent' };
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true },
    });

    // Always return success to prevent email enumeration
    if (!user) {
      return { message: 'If an account exists with that email, a reset link has been sent.' };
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

    this.mailService.sendPasswordResetEmail(user.email, user.name, token).catch(() => {});

    return { message: 'If an account exists with that email, a reset link has been sent.' };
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

    return { message: 'Password reset successfully' };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatch = await bcrypt.compare(dto.password, user.password);

    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user.id, user.email);

    const subscription = await this.prisma.subscription.findUnique({
      where: { userId: user.id },
      select: { planSlug: true, status: true },
    });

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
        subscription: subscription ? { planSlug: subscription.planSlug, status: subscription.status } : null,
      },
      ...tokens,
    };
  }

  async refreshToken(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        credits: true,
        totalCreditsUsed: true,
        isEmailVerified: true,
        isAdmin: true,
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
        createdAt: true,
        subscription: {
          select: { planSlug: true, status: true },
        },
      },
    });
    if (!user) return null;
    return {
      ...user,
      subscription: user.subscription
        ? { planSlug: user.subscription.planSlug, status: user.subscription.status }
        : null,
    };
  }

  async updateProfile(
    userId: string,
    data: { name?: string; avatarUrl?: string | null },
  ) {
    const updateData: { name?: string; avatarUrl?: string | null } = {};
    if (data.name !== undefined) updateData.name = data.name.trim();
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
        createdAt: true,
      },
    });
    return user;
  }

  async googleLogin(profile: { email: string; name: string; googleId: string }) {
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
      },
    });

    if (!user) {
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
        },
      });

      await this.creditsService.addCredits(
        user.id,
        0,
        CreditTransactionType.INITIAL_GRANT,
        'Welcome bonus: 50,000 free credits',
      );

      this.mailService.sendWelcomeEmail(user.email, user.name).catch(() => {});
    } else if (!user.isEmailVerified) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { isEmailVerified: true },
      });
      user = { ...user, isEmailVerified: true };
    }

    const tokens = await this.generateTokens(user.id, user.email);
    return { user, ...tokens };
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
