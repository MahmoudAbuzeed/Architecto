import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Param,
  Req,
  Res,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { SkipThrottle, Throttle } from '@nestjs/throttler';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { CliAuthService } from './cli-auth.service';
import { GoogleIdTokenVerifier } from './google-id-token.verifier';
import { AppleIdTokenVerifier } from './apple-id-token.verifier';
import { GoogleMobileDto } from './dto/google-mobile.dto';
import { AppleMobileDto } from './dto/apple-mobile.dto';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { TwoFactorVerifyDto } from './dto/two-factor.dto';
import { TwoFactorLoginDto } from './dto/two-factor-login.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private cliAuthService: CliAuthService,
    private configService: ConfigService,
    private googleIdTokenVerifier: GoogleIdTokenVerifier,
    private appleIdTokenVerifier: AppleIdTokenVerifier,
  ) {}

  // Registration is unauthenticated, so the throttle keys on IP (see
  // `trust proxy` in main.ts). Tighten well below the global limits to blunt
  // bulk-account farming that would then burn free-tier AI. Overrides the
  // named `short`/`long` throttlers → 3 per 10s and 10 per hour per IP.
  @Throttle({
    short: { limit: 3, ttl: 10000 },
    long: { limit: 10, ttl: 3600000 },
  })
  @Post('register')
  register(@Body() dto: RegisterDto, @Req() req: Request) {
    return this.authService.register(dto, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  // Proof-of-work signup challenge. Public + lightly throttled. Returns
  // { enabled: false } when PoW is off so the client skips it.
  @Throttle({ long: { limit: 60, ttl: 3600000 } })
  @Get('pow/challenge')
  getPowChallenge() {
    return this.authService.getPowChallenge();
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('refresh')
  refresh(@Body('refreshToken') refreshToken: string) {
    return this.authService.refreshToken(refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@CurrentUser('id') userId: string) {
    return this.authService.getProfile(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getMe(@CurrentUser('id') userId: string) {
    return this.authService.getProfile(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('profile')
  updateProfile(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.authService.updateProfile(userId, {
      name: dto.name,
      avatarUrl: dto.avatarUrl,
      gender: dto.gender,
      arabicVoiceStyle: dto.arabicVoiceStyle,
      primaryTrack: dto.primaryTrack,
      additionalTracks: dto.additionalTracks,
    });
  }

  // ─── Delete Account ────────────────────────────────────────────

  @UseGuards(JwtAuthGuard)
  @Delete('account')
  deleteAccount(@CurrentUser('id') userId: string, @Req() req: Request) {
    return this.authService.deleteAccount(userId, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  // ─── Email Verification (OTP) ─────────────────────────────────

  // Throttle OTP verification per IP (belt-and-braces on top of the per-account
  // OTP lockout) to blunt brute-forcing a 6-digit code across many accounts.
  @Throttle({
    short: { limit: 5, ttl: 60000 },
    long: { limit: 40, ttl: 3600000 },
  })
  @Post('verify-otp')
  verifyOtp(@Body('email') email: string, @Body('otp') otp: string) {
    if (!email) throw new BadRequestException('Email is required');
    if (!otp) throw new BadRequestException('OTP is required');
    return this.authService.verifyOtp(email, otp);
  }

  // Tightly throttle resends — each one sends an email, so this prevents inbox
  // bombing / using the endpoint as a mailer.
  @Throttle({
    short: { limit: 2, ttl: 60000 },
    long: { limit: 8, ttl: 3600000 },
  })
  @Post('resend-otp')
  resendOtp(@Body('email') email: string) {
    if (!email) throw new BadRequestException('Email is required');
    return this.authService.resendOtp(email);
  }

  // Legacy link-based verification (for old emails)
  @Post('verify-email')
  verifyEmail(@Body('token') token: string) {
    if (!token) throw new BadRequestException('Token is required');
    return this.authService.verifyEmail(token);
  }

  @UseGuards(JwtAuthGuard)
  @Post('resend-verification')
  resendVerification(@CurrentUser('id') userId: string) {
    return this.authService.resendVerification(userId);
  }

  // ─── Password Reset ────────────────────────────────────────────

  @Post('forgot-password')
  forgotPassword(@Body('email') email: string) {
    if (!email) throw new BadRequestException('Email is required');
    return this.authService.forgotPassword(email);
  }

  @Post('reset-password')
  resetPassword(
    @Body('token') token: string,
    @Body('password') password: string,
  ) {
    if (!token) throw new BadRequestException('Token is required');
    if (!password || password.length < 6) {
      throw new BadRequestException('Password must be at least 6 characters');
    }
    return this.authService.resetPassword(token, password);
  }

  // ─── Two-Factor Authentication ──────────────────────────────────

  @UseGuards(JwtAuthGuard)
  @Post('2fa/enable')
  enableTwoFactor(@CurrentUser('id') userId: string) {
    return this.authService.enableTwoFactor(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('2fa/verify')
  verifyAndActivateTwoFactor(
    @CurrentUser('id') userId: string,
    @Body() dto: TwoFactorVerifyDto,
  ) {
    return this.authService.verifyAndActivateTwoFactor(userId, dto.token);
  }

  @Post('2fa/login')
  twoFactorLogin(@Body() dto: TwoFactorLoginDto) {
    return this.authService.verifyTwoFactorLogin(dto.userId, dto.token);
  }

  // ─── Referral System ──────────────────────────────────────────────

  @Get('referral/stats')
  @UseGuards(JwtAuthGuard)
  getReferralStats(@CurrentUser('id') userId: string) {
    return this.authService.getReferralStats(userId);
  }

  @Post('referral/apply')
  @UseGuards(JwtAuthGuard)
  applyReferralCode(
    @CurrentUser('id') userId: string,
    @Body('referralCode') referralCode: string,
  ) {
    return this.authService.applyReferralCode(userId, referralCode);
  }

  @Get('referral/:code')
  validateReferralCode(@Param('code') code: string) {
    return this.authService.validateReferralCode(code);
  }

  // ─── Google OAuth ────────────────────────────────────────────────

  @Get('google')
  @UseGuards(AuthGuard('google'))
  googleAuth() {
    // Guard redirects to Google
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(@Req() req: Request, @Res() res: Response) {
    const profile = req.user as {
      email: string;
      name: string;
      googleId: string;
    };
    const result = await this.authService.googleLogin(profile, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    const frontendUrl = this.configService.get<string>(
      'FRONTEND_URL',
      'http://localhost:5173',
    );
    // Use a short-lived, one-time code instead of putting tokens in the URL
    const code = this.authService.storeOAuthCode(
      result.accessToken,
      result.refreshToken,
      result.user,
      result.isNewUser,
    );
    const params = new URLSearchParams({
      code,
      ...(result.isNewUser && { newUser: '1' }),
    });
    res.redirect(`${frontendUrl}/auth/callback?${params.toString()}`);
  }

  @Post('oauth/exchange')
  exchangeOAuthCode(@Body('code') code: string) {
    if (!code) throw new BadRequestException('Code is required');
    const result = this.authService.exchangeOAuthCode(code);
    if (!result) throw new BadRequestException('Invalid or expired code');
    return result;
  }

  // Mobile → web session handoff. The app (already signed in) trades its JWT for
  // a short-lived one-time code, then opens the web app at
  // /auth/callback?code=… so the user lands on the web checkout already
  // authenticated. The code is consumed by POST /auth/oauth/exchange above.
  // Rate limited per user: a handful of taps a minute is plenty, and it blunts
  // any attempt to mint tokens in bulk.
  @UseGuards(JwtAuthGuard)
  @Throttle({
    short: { limit: 5, ttl: 60000 },
    long: { limit: 30, ttl: 3600000 },
  })
  @Post('web-handoff')
  createWebHandoff(@CurrentUser('id') userId: string) {
    return this.authService.createWebHandoffCode(userId);
  }

  // Mobile apps sign in natively and post the resulting Google ID token;
  // unlike the web flow above there is no redirect, so tokens return in the
  // response body directly.
  @Throttle({
    short: { limit: 5, ttl: 10000 },
    long: { limit: 30, ttl: 3600000 },
  })
  @Post('google/mobile')
  async googleMobile(@Body() dto: GoogleMobileDto, @Req() req: Request) {
    const profile = await this.googleIdTokenVerifier.verify(dto.idToken);
    return this.authService.googleLogin(profile, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  // Sign in with Apple (native iOS): the app posts the Apple identity token
  // (plus the user's name on first authorization, which Apple only sends once).
  @Throttle({
    short: { limit: 5, ttl: 10000 },
    long: { limit: 30, ttl: 3600000 },
  })
  @Post('apple/mobile')
  async appleMobile(@Body() dto: AppleMobileDto, @Req() req: Request) {
    const profile = await this.appleIdTokenVerifier.verify(
      dto.identityToken,
      dto.fullName,
    );
    return this.authService.appleLogin(profile, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  // ─── CLI Device Auth Flow ────────────────────────────────────────

  @Post('cli/code')
  createCliSession() {
    return this.cliAuthService.createSession();
  }

  @Get('cli/poll/:code')
  @SkipThrottle()
  pollCliSession(@Param('code') code: string) {
    return this.cliAuthService.poll(code);
  }

  @Get('cli/verify/:code')
  verifyCliCode(@Param('code') code: string) {
    return this.cliAuthService.verify(code);
  }

  @UseGuards(JwtAuthGuard)
  @Post('cli/approve')
  async approveCliSession(
    @CurrentUser('id') userId: string,
    @Body('code') code: string,
  ) {
    if (!code) {
      throw new BadRequestException('Code is required');
    }

    const profile = await this.authService.getProfile(userId);
    const tokens = await this.authService.refreshToken(userId);

    const approved = this.cliAuthService.approve(
      code,
      tokens.accessToken,
      tokens.refreshToken,
      profile?.name ?? '',
      profile?.email ?? '',
    );

    if (!approved) {
      throw new BadRequestException(
        'Code is invalid or expired. Please run `architecto-cli login` again.',
      );
    }

    return { approved: true };
  }
}
