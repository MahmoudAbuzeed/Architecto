import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { CliAuthService } from './cli-auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private cliAuthService: CliAuthService,
  ) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('refresh')
  refresh(@CurrentUser('id') userId: string) {
    return this.authService.refreshToken(userId);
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

  // ─── Email Verification ────────────────────────────────────────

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
