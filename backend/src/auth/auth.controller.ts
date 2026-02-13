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

  /** Alias so the CLI `whoami` call to /auth/me works */
  @UseGuards(JwtAuthGuard)
  @Get('me')
  getMe(@CurrentUser('id') userId: string) {
    return this.authService.getProfile(userId);
  }

  // ─── CLI Device Auth Flow ────────────────────────────────────────

  /**
   * Step 1: CLI calls this to create a pending session.
   * Returns a short code the user will see in the browser.
   */
  @Post('cli/code')
  createCliSession() {
    return this.cliAuthService.createSession();
  }

  /**
   * Step 2: CLI polls this every few seconds to check if the user approved.
   */
  @Get('cli/poll/:code')
  @SkipThrottle()
  pollCliSession(@Param('code') code: string) {
    return this.cliAuthService.poll(code);
  }

  /**
   * Step 2b: Frontend calls this to verify a code is valid before showing the approve button.
   */
  @Get('cli/verify/:code')
  verifyCliCode(@Param('code') code: string) {
    return this.cliAuthService.verify(code);
  }

  /**
   * Step 3: Authenticated user in the browser approves the CLI session.
   * This generates fresh tokens for the CLI and attaches them to the session.
   */
  @UseGuards(JwtAuthGuard)
  @Post('cli/approve')
  async approveCliSession(
    @CurrentUser('id') userId: string,
    @Body('code') code: string,
  ) {
    if (!code) {
      throw new BadRequestException('Code is required');
    }

    // Generate tokens for the CLI (long-lived for convenience)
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
