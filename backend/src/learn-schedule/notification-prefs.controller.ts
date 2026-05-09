import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  Patch,
  Query,
  UseGuards,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

class UpdatePrefsDto {
  @IsOptional()
  @IsString()
  timezone?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(23)
  reminderHour?: number;

  @IsOptional()
  @IsBoolean()
  learningRemindersEnabled?: boolean;
}

@Controller()
export class NotificationPrefsController {
  constructor(private prisma: PrismaService) {}

  @UseGuards(JwtAuthGuard)
  @Get('users/me/notification-prefs')
  async get(@CurrentUser('id') userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        timezone: true,
        reminderHour: true,
        learningRemindersEnabled: true,
      },
    });
    return user;
  }

  @UseGuards(JwtAuthGuard)
  @Patch('users/me/notification-prefs')
  async update(@CurrentUser('id') userId: string, @Body() dto: UpdatePrefsDto) {
    if (dto.timezone && !this.isValidTimezone(dto.timezone)) {
      throw new BadRequestException('Invalid IANA timezone');
    }
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        timezone: dto.timezone,
        reminderHour: dto.reminderHour,
        learningRemindersEnabled: dto.learningRemindersEnabled,
      },
      select: {
        timezone: true,
        reminderHour: true,
        learningRemindersEnabled: true,
      },
    });
  }

  @Get('unsubscribe')
  @Header('Content-Type', 'text/html; charset=utf-8')
  async unsubscribe(@Query('token') token: string, @Res() res: Response) {
    if (!token) {
      res.status(400).send(this.unsubPage('Missing token.', false));
      return;
    }
    const user = await this.prisma.user.findUnique({
      where: { emailUnsubscribeToken: token },
      select: { id: true, name: true },
    });
    if (!user) {
      res
        .status(404)
        .send(this.unsubPage('We couldn’t find that subscription.', false));
      return;
    }
    await this.prisma.user.update({
      where: { id: user.id },
      data: { learningRemindersEnabled: false },
    });
    res
      .status(200)
      .send(this.unsubPage(`We’ll miss nudging you, ${user.name}.`, true));
  }

  private isValidTimezone(tz: string): boolean {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: tz });
      return true;
    } catch {
      return false;
    }
  }

  private unsubPage(message: string, success: boolean): string {
    const color = success ? '#6366f1' : '#ef4444';
    return `<!doctype html><html><head><meta charset="utf-8"><title>Unsubscribe · Architecto</title>
<style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f4f4f5;margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center}
.card{background:#fff;border-radius:20px;padding:40px;max-width:420px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.08)}
h1{margin:0 0 12px;color:#18181b;font-size:22px}
p{color:#52525b;line-height:1.6;margin:0 0 20px}
.wave{font-size:56px;margin-bottom:8px}
a{display:inline-block;padding:10px 20px;background:${color};color:#fff;border-radius:10px;text-decoration:none;font-weight:600}</style></head>
<body><div class="card">
  <div class="wave">${success ? '\u{1F44B}' : '\u{26A0}\u{FE0F}'}</div>
  <h1>${message}</h1>
  <p>${success ? 'Your learning reminders are turned off. You can re-enable them anytime from your account settings.' : 'If you keep seeing this, please contact support.'}</p>
  <a href="/">Back to Architecto</a>
</div></body></html>`;
  }
}
