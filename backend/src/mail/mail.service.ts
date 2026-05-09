import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

interface EmailTheme {
  gradient: string;
  emoji: string;
  title: string;
  btnColor: string;
  btnHover: string;
  accentColor: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;
  private readonly fromEmail: string;
  private readonly fromName: string;
  private readonly contactEmail: string;
  private readonly frontendUrl: string;
  private readonly year = new Date().getFullYear();

  constructor(private configService: ConfigService) {
    this.fromEmail = this.configService.get(
      'MAIL_FROM',
      'noreply@architecto.com',
    );
    this.fromName = this.configService.get('MAIL_FROM_NAME', 'Architecto');
    this.contactEmail = this.configService.get(
      'CONTACT_EMAIL',
      'mahmoudabuzeed@architecto.com',
    );
    this.frontendUrl = this.configService.get(
      'FRONTEND_URL',
      'http://localhost:5173',
    );

    const host = this.configService.get('SMTP_HOST');
    if (host) {
      this.transporter = nodemailer.createTransport({
        host,
        port: Number(this.configService.get('SMTP_PORT', '587')),
        secure: this.configService.get('SMTP_SECURE', 'false') === 'true',
        auth: {
          user: this.configService.get('SMTP_USER'),
          pass: this.configService.get('SMTP_PASS'),
        },
      });
      this.logger.log(`Mail transport configured: ${host}`);
    } else {
      this.logger.warn(
        'SMTP_HOST not set -- emails will be logged but not sent',
      );
    }
  }

  private async send(options: SendMailOptions): Promise<void> {
    if (!this.transporter) {
      this.logger.log(
        `[MAIL-DRY] To: ${options.to} | Subject: ${options.subject}`,
      );
      return;
    }
    try {
      await this.transporter.sendMail({
        from: `"${this.fromName}" <${this.fromEmail}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
        ...(options.text && { text: options.text }),
      });
      this.logger.log(`Email sent to ${options.to}: ${options.subject}`);
    } catch (err) {
      this.logger.error(`Failed to send email to ${options.to}`, err);
    }
  }

  private preheader(text: string): string {
    return `<div style="display:none;font-size:1px;color:#f4f4f5;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden">${text}${'&zwnj;&nbsp;'.repeat(30)}</div>`;
  }

  private footer(): string {
    return `
    <table role="presentation" width="100%" style="border-collapse:collapse">
      <tr><td style="padding:0"><div style="height:1px;background:linear-gradient(90deg,transparent,#e4e4e7,transparent);margin:0 24px"></div></td></tr>
      <tr><td style="padding:20px 24px 24px;text-align:center">
        <p style="margin:0 0 8px;font-size:11px;color:#a1a1aa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
          Made with \u{1F9E0} by the Architecto team
        </p>
        <p style="margin:0 0 4px;font-size:11px;color:#a1a1aa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
          &copy; ${this.year} Architecto. All rights reserved.
        </p>
        <p style="margin:0">
          <a href="${this.frontendUrl}" style="color:#6366f1;font-size:11px;text-decoration:none;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">architecto.com</a>
        </p>
      </td></tr>
    </table>`;
  }

  private btn(
    href: string,
    label: string,
    color: string,
    hoverColor: string,
  ): string {
    return `<table role="presentation" width="100%" style="border-collapse:collapse"><tr><td style="text-align:center;padding:8px 0">
      <a href="${href}" style="display:inline-block;padding:14px 32px;background:${color};color:#ffffff!important;text-decoration:none;border-radius:10px;font-weight:700;font-size:15px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;letter-spacing:0.3px;mso-padding-alt:14px 32px" target="_blank">${label}</a>
    </td></tr></table>`;
  }

  private baseLayout(
    theme: EmailTheme,
    preheaderText: string,
    body: string,
  ): string {
    return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">
<style>
  @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
  @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
  @keyframes glow{0%,100%{box-shadow:0 0 8px rgba(99,102,241,.2)}50%{box-shadow:0 0 20px rgba(99,102,241,.4)}}
  @media(prefers-color-scheme:dark){
    .email-bg{background:#18181b!important}
    .email-card{background:#27272a!important;box-shadow:0 4px 24px rgba(0,0,0,.4)!important}
    .text-main{color:#fafafa!important}
    .text-sub{color:#a1a1aa!important}
    .card-inner{background:#323238!important;border-color:#3f3f46!important}
  }
</style>
</head>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;-webkit-font-smoothing:antialiased">
${this.preheader(preheaderText)}
<table role="presentation" width="100%" style="border-collapse:collapse" class="email-bg"><tr><td style="background:#f4f4f5;padding:32px 16px">
<table role="presentation" style="border-collapse:collapse;max-width:560px;width:100%;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.08)" class="email-card">
  <!-- Header -->
  <tr><td style="background:${theme.gradient};padding:32px 24px;text-align:center">
    <div style="font-size:48px;line-height:1;margin-bottom:12px;animation:float 3s ease-in-out infinite">${theme.emoji}</div>
    <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:800;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;letter-spacing:-0.3px">${theme.title}</h1>
  </td></tr>
  <!-- Body -->
  <tr><td style="padding:32px 24px 16px">${body}</td></tr>
  <!-- Footer -->
  <tr><td>${this.footer()}</td></tr>
</table>
</td></tr></table>
</body></html>`;
  }

  // ─── 0. OTP Verification ──────────────────────────────────────────

  async sendOtpEmail(to: string, name: string, otp: string): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#6366f1 0%,#8b5cf6 50%,#a78bfa 100%)',
      emoji: '\u{1F510}',
      title: 'Verify Your Email',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#6366f1',
    };
    await this.send({
      to,
      subject: '\u{1F510} Your Architecto verification code',
      html: this.baseLayout(
        theme,
        `Hey ${name}! Use this code to verify your email.`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700" class="text-main">Hey ${name}! \u{1F44B}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px" class="text-sub">
          Enter this code to verify your email and complete your registration.
        </p>

        <div style="background:linear-gradient(135deg,#ede9fe,#e0e7ff);border-radius:12px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0 0 8px;font-size:13px;color:#6366f1;font-weight:600;text-transform:uppercase;letter-spacing:1px">Your Verification Code</p>
          <p style="margin:0;font-size:36px;font-weight:800;color:#4c1d95;letter-spacing:8px;font-family:monospace">${otp}</p>
        </div>

        <p style="margin:0;font-size:12px;color:#a1a1aa;text-align:center" class="text-sub">
          This code expires in <strong>10 minutes</strong>. Didn't sign up? Just ignore this email.
        </p>
      `,
      ),
      text: `Hey ${name}! Your Architecto verification code is: ${otp}. It expires in 10 minutes.`,
    });
  }

  // ─── 1. Email Verification (Legacy Link) ───────────────────────────

  async sendVerificationEmail(
    to: string,
    name: string,
    token: string,
  ): Promise<void> {
    const link = `${this.frontendUrl}/verify-email?token=${token}`;
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#6366f1 0%,#8b5cf6 50%,#a78bfa 100%)',
      emoji: '\u{2709}\u{FE0F}',
      title: "You're Almost There!",
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#6366f1',
    };
    await this.send({
      to,
      subject: '\u{2728} One click to unlock Architecto',
      html: this.baseLayout(
        theme,
        `Hey ${name}! Verify your email to start designing amazing architectures.`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700" class="text-main">Hey ${name}! \u{1F44B}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px" class="text-sub">
          You're <strong>one click away</strong> from designing world-class architectures. We're genuinely excited to have you here!
        </p>

        <div style="background:linear-gradient(135deg,#ede9fe,#e0e7ff);border-radius:12px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0 0 4px;font-size:13px;color:#6366f1;font-weight:600;text-transform:uppercase;letter-spacing:1px">Verify & Unlock</p>
          <p style="margin:0 0 16px;font-size:14px;color:#4c1d95">\u{1F680} Your AI-powered design studio awaits</p>
          ${this.btn(link, '\u{2705} Verify My Email', '#6366f1', '#4f46e5')}
        </div>

        <p style="margin:0;font-size:12px;color:#a1a1aa;text-align:center" class="text-sub">
          This link expires in 24 hours. Didn't sign up? Just ignore this email.
        </p>
      `,
      ),
      text: `Hey ${name}! Verify your email to start using Architecto: ${link}`,
    });
  }

  // ─── 2. Password Reset ────────────────────────────────────────────

  async sendPasswordResetEmail(
    to: string,
    name: string,
    token: string,
  ): Promise<void> {
    const link = `${this.frontendUrl}/reset-password?token=${token}`;
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#334155 0%,#475569 50%,#64748b 100%)',
      emoji: '\u{1F512}',
      title: 'Password Reset',
      btnColor: '#475569',
      btnHover: '#334155',
      accentColor: '#475569',
    };
    await this.send({
      to,
      subject: '\u{1F512} Reset your password - Architecto',
      html: this.baseLayout(
        theme,
        `Hi ${name}, here's your password reset link.`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700" class="text-main">No worries, ${name}! \u{1F60C}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px" class="text-sub">
          Happens to the best of us. Click below to set a new password and get back to building amazing things.
        </p>

        <div style="background:#f1f5f9;border:2px dashed #cbd5e1;border-radius:12px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0 0 4px;font-size:28px;line-height:1">\u{1F6E1}\u{FE0F}</p>
          <p style="margin:0 0 16px;font-size:14px;color:#475569;font-weight:500">Secure password reset</p>
          ${this.btn(link, '\u{1F510} Set New Password', '#475569', '#334155')}
        </div>

        <div style="background:#fef3c7;border-radius:8px;padding:12px 16px;margin:0 0 8px">
          <p style="margin:0;font-size:13px;color:#92400e">\u{23F0} This link expires in <strong>1 hour</strong> for your security.</p>
        </div>
        <p style="margin:0;font-size:12px;color:#a1a1aa;text-align:center" class="text-sub">
          Didn't request this? No action needed -- your account is safe.
        </p>
      `,
      ),
      text: `Hi ${name}, reset your password here: ${link} (expires in 1 hour)`,
    });
  }

  // ─── 3. Welcome Email ─────────────────────────────────────────────

  async sendWelcomeEmail(to: string, name: string): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#6366f1 0%,#ec4899 40%,#f59e0b 100%)',
      emoji: '\u{1F680}',
      title: 'Welcome Aboard!',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#6366f1',
    };
    const features = [
      {
        emoji: '\u{1F3D7}\u{FE0F}',
        label: 'Design',
        desc: 'AI-guided system architecture',
      },
      {
        emoji: '\u{1F3AF}',
        label: 'Interview',
        desc: 'Mock system design interviews',
      },
      {
        emoji: '\u{1F50D}',
        label: 'Analyze',
        desc: 'Scan your codebase architecture',
      },
      {
        emoji: '\u{1F4DA}',
        label: 'Learn',
        desc: 'Interactive design concepts',
      },
    ];
    const featuresHtml = features
      .map(
        (f) =>
          `<tr><td style="padding:6px 0">
        <table role="presentation" style="border-collapse:collapse;width:100%"><tr>
          <td style="width:36px;vertical-align:top"><div style="width:32px;height:32px;background:#ede9fe;border-radius:8px;text-align:center;line-height:32px;font-size:16px">${f.emoji}</div></td>
          <td style="padding-left:12px;vertical-align:top">
            <p style="margin:0;font-size:14px;font-weight:700;color:#18181b" class="text-main">${f.label}</p>
            <p style="margin:2px 0 0;font-size:13px;color:#71717a" class="text-sub">${f.desc}</p>
          </td>
        </tr></table>
      </td></tr>`,
      )
      .join('');

    await this.send({
      to,
      subject: '\u{1F680} Houston, we have a developer! Welcome to Architecto',
      html: this.baseLayout(
        theme,
        `${name} just joined Architecto! 100,000 free credits are ready to go.`,
        `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800" class="text-main">Houston, we have ${name}! \u{1F468}\u{200D}\u{1F680}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px" class="text-sub">
          You've just joined the most fun way to master system design. We built this for engineers like you who love building things right.
        </p>

        <div style="background:linear-gradient(135deg,#faf5ff,#eef2ff);border:1px solid #e9d5ff;border-radius:12px;padding:16px;margin:0 0 20px">
          <p style="margin:0 0 12px;font-size:13px;font-weight:700;color:#6366f1;text-transform:uppercase;letter-spacing:1px">\u{2728} Your superpowers</p>
          <table role="presentation" style="border-collapse:collapse;width:100%">${featuresHtml}</table>
        </div>

        <div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:12px;padding:16px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:36px;font-weight:800;color:#059669;letter-spacing:-1px">100,000</p>
          <p style="margin:4px 0 0;font-size:13px;color:#065f46;font-weight:600">free credits to get you started \u{26A1}</p>
        </div>

        ${this.btn(`${this.frontendUrl}/dashboard`, '\u{1F3AF} Launch Dashboard', '#6366f1', '#4f46e5')}

        <p style="margin:16px 0 0;font-size:13px;color:#a1a1aa;text-align:center" class="text-sub">
          Pro tip: Try "Design a ride-sharing platform" to see the magic \u{2728}
        </p>
      `,
      ),
      text: `Welcome to Architecto, ${name}! You have 100,000 free credits. Start designing: ${this.frontendUrl}/dashboard`,
    });
  }

  // ─── 4. Interview Complete ────────────────────────────────────────

  async sendInterviewCompleteEmail(
    to: string,
    name: string,
    data: {
      questionTitle: string;
      overallScore: number;
      strengths: string[];
      improvements: string[];
      sessionId: string;
    },
  ): Promise<void> {
    const isGreat = data.overallScore >= 7.5;
    const isOkay = data.overallScore >= 5;
    const scoreGradient = isGreat
      ? 'linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)'
      : isOkay
        ? 'linear-gradient(135deg,#d97706 0%,#f59e0b 50%,#fbbf24 100%)'
        : 'linear-gradient(135deg,#dc2626 0%,#ef4444 50%,#f87171 100%)';
    const scoreEmoji = isGreat
      ? '\u{1F3C6}'
      : isOkay
        ? '\u{1F4AA}'
        : '\u{1F4A1}';
    const scoreMessage = isGreat
      ? "Crushed it! You're interview-ready!"
      : isOkay
        ? "Solid performance! A bit more practice and you'll nail it."
        : 'Great learning experience! Every pro started here.';
    const scoreBg = isGreat ? '#dcfce7' : isOkay ? '#fef9c3' : '#fee2e2';
    const scoreTextColor = isGreat ? '#065f46' : isOkay ? '#713f12' : '#7f1d1d';
    const scoreBadgeBg = isGreat ? '#059669' : isOkay ? '#d97706' : '#dc2626';

    const theme: EmailTheme = {
      gradient: scoreGradient,
      emoji: scoreEmoji,
      title: 'Interview Results',
      btnColor: isGreat ? '#059669' : isOkay ? '#d97706' : '#6366f1',
      btnHover: isGreat ? '#047857' : isOkay ? '#b45309' : '#4f46e5',
      accentColor: isGreat ? '#059669' : isOkay ? '#d97706' : '#dc2626',
    };

    const strengthsHtml = data.strengths
      .slice(0, 3)
      .map(
        (s) =>
          `<tr><td style="padding:4px 0"><span style="color:#059669;font-size:14px">\u{2705}</span> <span style="font-size:14px;color:#18181b" class="text-main">${s}</span></td></tr>`,
      )
      .join('');
    const improvementsHtml = data.improvements
      .slice(0, 3)
      .map(
        (s) =>
          `<tr><td style="padding:4px 0"><span style="color:#f59e0b;font-size:14px">\u{1F4A1}</span> <span style="font-size:14px;color:#18181b" class="text-main">${s}</span></td></tr>`,
      )
      .join('');

    await this.send({
      to,
      subject: `${scoreEmoji} ${data.questionTitle} - ${data.overallScore.toFixed(1)}/10`,
      html: this.baseLayout(
        theme,
        `${name} scored ${data.overallScore.toFixed(1)}/10 on "${data.questionTitle}"`,
        `
        <h2 style="margin:0 0 4px;font-size:18px;color:#18181b;font-weight:700" class="text-main">${data.questionTitle}</h2>
        <p style="margin:0 0 20px;font-size:14px;color:#71717a" class="text-sub">${scoreMessage}</p>

        <div style="background:${scoreBg};border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <div style="display:inline-block;background:${scoreBadgeBg};color:#fff;font-size:32px;font-weight:800;padding:12px 28px;border-radius:16px;letter-spacing:-1px;animation:pulse 2s ease-in-out infinite">
            ${data.overallScore.toFixed(1)}<span style="font-size:18px;font-weight:400;opacity:.8">/10</span>
          </div>
          <p style="margin:8px 0 0;font-size:12px;color:${scoreTextColor};font-weight:600">\u{2B50} Overall Score</p>
        </div>

        ${
          data.strengths.length
            ? `
        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:14px 16px;margin:0 0 12px">
          <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#059669">\u{1F4AA} Strengths</p>
          <table role="presentation" style="border-collapse:collapse;width:100%">${strengthsHtml}</table>
        </div>`
            : ''
        }

        ${
          data.improvements.length
            ? `
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:14px 16px;margin:0 0 20px">
          <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#d97706">\u{1F680} Areas to Level Up</p>
          <table role="presentation" style="border-collapse:collapse;width:100%">${improvementsHtml}</table>
        </div>`
            : ''
        }

        ${this.btn(`${this.frontendUrl}/interview/results/${data.sessionId}`, '\u{1F4CA} View Full Breakdown', theme.btnColor, theme.btnHover)}
      `,
      ),
      text: `Interview Results: ${data.questionTitle} - ${data.overallScore.toFixed(1)}/10. View: ${this.frontendUrl}/interview/results/${data.sessionId}`,
    });
  }

  // ─── 5. Analysis Complete ─────────────────────────────────────────

  async sendAnalysisCompleteEmail(
    to: string,
    name: string,
    data: {
      projectName: string;
      overallScore: number | null;
      reportId: string;
    },
  ): Promise<void> {
    const score = data.overallScore ?? 0;
    const scoreText =
      data.overallScore !== null ? `${data.overallScore.toFixed(1)}/10` : 'N/A';
    const scoreBadgeBg =
      score >= 7.5 ? '#0891b2' : score >= 5 ? '#0284c7' : '#6366f1';
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#0e7490 0%,#06b6d4 50%,#22d3ee 100%)',
      emoji: '\u{1F52C}',
      title: 'Analysis Complete',
      btnColor: '#0891b2',
      btnHover: '#0e7490',
      accentColor: '#0891b2',
    };

    await this.send({
      to,
      subject: `\u{1F52C} ${data.projectName} - Architecture Score: ${scoreText}`,
      html: this.baseLayout(
        theme,
        `${name}, your architecture analysis for ${data.projectName} is ready!`,
        `
        <h2 style="margin:0 0 4px;font-size:20px;color:#18181b;font-weight:700" class="text-main">${data.projectName}</h2>
        <p style="margin:0 0 20px;font-size:14px;color:#71717a" class="text-sub">Your architecture has been X-rayed! Here's the diagnosis \u{1F9EA}</p>

        <div style="background:linear-gradient(135deg,#ecfeff,#cffafe);border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <div style="display:inline-block;background:${scoreBadgeBg};color:#fff;font-size:32px;font-weight:800;padding:12px 28px;border-radius:16px;letter-spacing:-1px">
            ${scoreText}
          </div>
          <p style="margin:8px 0 0;font-size:12px;color:#155e75;font-weight:600">\u{1F3AF} Architecture Health Score</p>
        </div>

        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:14px" class="text-sub">
          Your full report includes component analysis, dependency mapping, scaling recommendations, and actionable improvements.
        </p>

        ${this.btn(`${this.frontendUrl}/analyze/${data.reportId}`, '\u{1F50E} View Full Report', '#0891b2', '#0e7490')}
      `,
      ),
      text: `Analysis complete for ${data.projectName}: ${scoreText}. View report: ${this.frontendUrl}/analyze/${data.reportId}`,
    });
  }

  // ─── 6. Team Invite ───────────────────────────────────────────────

  async sendTeamInviteEmail(
    to: string,
    name: string,
    teamName: string,
    inviteLink: string,
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#ea580c 0%,#f97316 50%,#fb923c 100%)',
      emoji: '\u{1F91D}',
      title: 'Team Invite',
      btnColor: '#ea580c',
      btnHover: '#c2410c',
      accentColor: '#ea580c',
    };

    await this.send({
      to,
      subject: `\u{1F91D} ${name}, you're invited to join "${teamName}"!`,
      html: this.baseLayout(
        theme,
        `${name}, join ${teamName} on Architecto and collaborate on system designs!`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700" class="text-main">The crew is calling! \u{1F4E3}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px" class="text-sub">
          Hey ${name}, you've been invited to collaborate on system architectures with the best.
        </p>

        <div style="background:linear-gradient(135deg,#fff7ed,#ffedd5);border:2px solid #fed7aa;border-radius:14px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0 0 4px;font-size:13px;color:#9a3412;text-transform:uppercase;letter-spacing:1px;font-weight:600">You're invited to</p>
          <p style="margin:0;font-size:24px;font-weight:800;color:#c2410c">${teamName}</p>
        </div>

        ${this.btn(inviteLink, '\u{1F680} Join the Squad', '#ea580c', '#c2410c')}

        <p style="margin:16px 0 0;font-size:13px;color:#a1a1aa;text-align:center" class="text-sub">
          You'll be able to share designs, leave comments, and review architectures together.
        </p>
      `,
      ),
      text: `Hi ${name}, join ${teamName} on Architecto: ${inviteLink}`,
    });
  }

  // ─── 7. Team Member Joined ────────────────────────────────────────

  async sendTeamMemberJoinedEmail(
    to: string,
    memberName: string,
    teamName: string,
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)',
      emoji: '\u{1F389}',
      title: 'New Team Member!',
      btnColor: '#059669',
      btnHover: '#047857',
      accentColor: '#059669',
    };

    await this.send({
      to,
      subject: `\u{1F389} ${memberName} just joined ${teamName}!`,
      html: this.baseLayout(
        theme,
        `${memberName} has joined your team ${teamName}. Say hello!`,
        `
        <div style="text-align:center;margin-bottom:20px">
          <div style="display:inline-block;width:64px;height:64px;background:linear-gradient(135deg,#d1fae5,#a7f3d0);border-radius:50%;line-height:64px;font-size:28px;font-weight:800;color:#059669;border:3px solid #6ee7b7">
            ${memberName.charAt(0).toUpperCase()}
          </div>
        </div>

        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">${memberName} just landed! \u{1F6EC}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Your team <strong>${teamName}</strong> just got stronger. Time to build something amazing together!
        </p>

        <div style="background:#ecfdf5;border-radius:10px;padding:14px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:24px">\u{1F44B}\u{1F389}\u{1F680}</p>
          <p style="margin:6px 0 0;font-size:13px;color:#065f46;font-weight:500">Welcome aboard, ${memberName}!</p>
        </div>

        ${this.btn(`${this.frontendUrl}/teams`, '\u{1F465} View Team', '#059669', '#047857')}
      `,
      ),
      text: `${memberName} joined ${teamName}! View team: ${this.frontendUrl}/teams`,
    });
  }

  // ─── 8. Design Shared ─────────────────────────────────────────────

  async sendDesignSharedEmail(
    to: string,
    sharerName: string,
    designTitle: string,
    teamName: string,
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#7c3aed 0%,#a855f7 50%,#c084fc 100%)',
      emoji: '\u{1F3A8}',
      title: 'Design Shared',
      btnColor: '#7c3aed',
      btnHover: '#6d28d9',
      accentColor: '#7c3aed',
    };

    await this.send({
      to,
      subject: `\u{1F3A8} Fresh architecture dropped: "${designTitle}"`,
      html: this.baseLayout(
        theme,
        `${sharerName} shared "${designTitle}" in ${teamName}.`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700" class="text-main">Fresh architecture just dropped! \u{1F525}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px" class="text-sub">
          <strong>${sharerName}</strong> shared a new design in <strong>${teamName}</strong>.
        </p>

        <div style="background:linear-gradient(135deg,#faf5ff,#f3e8ff);border:2px solid #e9d5ff;border-radius:14px;padding:20px;margin:0 0 20px">
          <p style="margin:0 0 4px;font-size:11px;color:#7c3aed;text-transform:uppercase;letter-spacing:1px;font-weight:600">\u{1F4D0} Blueprint</p>
          <p style="margin:0;font-size:18px;font-weight:700;color:#4c1d95">${designTitle}</p>
          <p style="margin:8px 0 0;font-size:12px;color:#7c3aed">by ${sharerName} \u{00B7} in ${teamName}</p>
        </div>

        ${this.btn(`${this.frontendUrl}/teams`, '\u{1F440} Review Design', '#7c3aed', '#6d28d9')}
      `,
      ),
      text: `${sharerName} shared "${designTitle}" in ${teamName}. View: ${this.frontendUrl}/teams`,
    });
  }

  // ─── 9. Review Status Update ──────────────────────────────────────

  async sendReviewStatusEmail(
    to: string,
    reviewerName: string,
    designTitle: string,
    status: string,
    teamName: string,
  ): Promise<void> {
    const statusLabel = status.replace(/_/g, ' ').toLowerCase();
    const isApproved = status === 'APPROVED';
    const isChanges = status === 'CHANGES_REQUESTED';
    const statusEmoji = isApproved
      ? '\u{2705}'
      : isChanges
        ? '\u{1F4DD}'
        : '\u{1F50D}';
    const statusColor = isApproved
      ? '#059669'
      : isChanges
        ? '#d97706'
        : '#3b82f6';
    const statusBg = isApproved ? '#dcfce7' : isChanges ? '#fef9c3' : '#dbeafe';
    const statusBorder = isApproved
      ? '#bbf7d0'
      : isChanges
        ? '#fde68a'
        : '#bfdbfe';

    const theme: EmailTheme = {
      gradient: isApproved
        ? 'linear-gradient(135deg,#059669 0%,#10b981 100%)'
        : isChanges
          ? 'linear-gradient(135deg,#d97706 0%,#f59e0b 100%)'
          : 'linear-gradient(135deg,#2563eb 0%,#3b82f6 100%)',
      emoji: '\u{1F4CB}',
      title: 'Review Update',
      btnColor: statusColor,
      btnHover: isApproved ? '#047857' : isChanges ? '#b45309' : '#1d4ed8',
      accentColor: statusColor,
    };

    await this.send({
      to,
      subject: `${statusEmoji} Design ${statusLabel}: "${designTitle}"`,
      html: this.baseLayout(
        theme,
        `${reviewerName} ${statusLabel} "${designTitle}" in ${teamName}`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700" class="text-main">${designTitle}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px" class="text-sub">
          <strong>${reviewerName}</strong> reviewed this design in <strong>${teamName}</strong>.
        </p>

        <div style="background:${statusBg};border:2px solid ${statusBorder};border-radius:14px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:36px;line-height:1">${statusEmoji}</p>
          <p style="margin:8px 0 0;font-size:16px;font-weight:700;color:${statusColor};text-transform:capitalize">${statusLabel}</p>
        </div>

        ${this.btn(`${this.frontendUrl}/teams`, '\u{1F4AC} View Details', statusColor, theme.btnHover)}
      `,
      ),
      text: `Design ${statusLabel}: "${designTitle}" by ${reviewerName} in ${teamName}. View: ${this.frontendUrl}/teams`,
    });
  }

  // ─── 10. Comment Notification ─────────────────────────────────────

  async sendCommentNotificationEmail(
    to: string,
    commenterName: string,
    designTitle: string,
    commentPreview: string,
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#0284c7 0%,#38bdf8 50%,#7dd3fc 100%)',
      emoji: '\u{1F4AC}',
      title: 'New Comment',
      btnColor: '#0284c7',
      btnHover: '#0369a1',
      accentColor: '#0284c7',
    };

    const preview =
      commentPreview.substring(0, 200) +
      (commentPreview.length > 200 ? '...' : '');

    await this.send({
      to,
      subject: `\u{1F4AC} ${commenterName} commented on "${designTitle}"`,
      html: this.baseLayout(
        theme,
        `${commenterName} left a comment on "${designTitle}".`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700" class="text-main">Someone's talking about your design! \u{1F4A1}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px" class="text-sub">
          <strong>${commenterName}</strong> left a comment on <strong>${designTitle}</strong>.
        </p>

        <div style="position:relative;margin:0 0 20px">
          <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:14px 14px 14px 4px;padding:16px 20px">
            <p style="margin:0 0 8px;font-size:12px;color:#0284c7;font-weight:700">${commenterName}</p>
            <p style="margin:0;font-size:14px;color:#0c4a6e;line-height:1.6;font-style:italic">"${preview}"</p>
          </div>
        </div>

        ${this.btn(`${this.frontendUrl}/teams`, '\u{1F4AC} View & Reply', '#0284c7', '#0369a1')}
      `,
      ),
      text: `${commenterName} commented on "${designTitle}": "${preview}". View: ${this.frontendUrl}/teams`,
    });
  }

  // ─── 11. Subscription Activated ───────────────────────────────────

  async sendSubscriptionActivatedEmail(
    to: string,
    name: string,
    planName: string,
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient:
        'linear-gradient(135deg,#b45309 0%,#d97706 30%,#f59e0b 60%,#fbbf24 100%)',
      emoji: '\u{1F451}',
      title: `${planName} Activated!`,
      btnColor: '#d97706',
      btnHover: '#b45309',
      accentColor: '#d97706',
    };

    await this.send({
      to,
      subject: `\u{1F451} You're officially ${planName} royalty!`,
      html: this.baseLayout(
        theme,
        `Congrats ${name}! Your ${planName} plan is now active on Architecto.`,
        `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800;text-align:center" class="text-main">Welcome to the VIP lounge! \u{2728}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          ${name}, you just unlocked the full power of Architecto. Your <strong>${planName}</strong> plan is live and your credits are loaded.
        </p>

        <div style="background:linear-gradient(135deg,#fffbeb,#fef3c7);border:2px solid #fde68a;border-radius:16px;padding:24px;text-align:center;margin:0 0 20px;animation:glow 3s ease-in-out infinite">
          <p style="margin:0;font-size:48px;line-height:1">\u{1F451}</p>
          <p style="margin:8px 0 0;font-size:20px;font-weight:800;color:#92400e">${planName}</p>
          <p style="margin:4px 0 0;font-size:12px;color:#b45309">All features unlocked \u{00B7} Credits allocated</p>
        </div>

        ${this.btn(`${this.frontendUrl}/dashboard`, '\u{1F680} Start Building', '#d97706', '#b45309')}
      `,
      ),
      text: `Congrats ${name}! Your ${planName} plan is active. Start: ${this.frontendUrl}/dashboard`,
    });
  }

  // ─── 12. Subscription Renewed (Credits Refreshed) ─────────────────

  async sendSubscriptionRenewedEmail(
    to: string,
    name: string,
    planName: string,
    credits: number,
  ): Promise<void> {
    const formatted =
      credits >= 1_000_000
        ? `${(credits / 1_000_000).toFixed(1)}M`
        : `${(credits / 1_000).toFixed(0)}K`;
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)',
      emoji: '\u{26A1}',
      title: 'Credits Refreshed!',
      btnColor: '#059669',
      btnHover: '#047857',
      accentColor: '#059669',
    };

    await this.send({
      to,
      subject: `\u{26A1} ${formatted} credits loaded -- you're fully charged!`,
      html: this.baseLayout(
        theme,
        `${name}, your ${planName} credits have been refreshed! ${formatted} credits ready to go.`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Fully charged! \u{1F50B}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Your <strong>${planName}</strong> credits just got a monthly top-up. Time to build something incredible!
        </p>

        <div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:14px;color:#065f46;font-weight:600">\u{26A1} Credits Available</p>
          <p style="margin:8px 0 0;font-size:42px;font-weight:800;color:#059669;letter-spacing:-2px">${formatted}</p>
          <div style="width:100%;height:8px;background:#bbf7d0;border-radius:4px;margin:12px 0 0;overflow:hidden">
            <div style="width:100%;height:100%;background:linear-gradient(90deg,#059669,#34d399);border-radius:4px;background-size:200% 100%;animation:shimmer 2s linear infinite"></div>
          </div>
        </div>

        ${this.btn(`${this.frontendUrl}/dashboard`, '\u{1F3AF} Continue Designing', '#059669', '#047857')}
      `,
      ),
      text: `Hi ${name}, your ${planName} credits refreshed: ${formatted} credits available. Go: ${this.frontendUrl}/dashboard`,
    });
  }

  // ─── 13. Subscription Cancelled ───────────────────────────────────

  async sendSubscriptionCancelledEmail(
    to: string,
    name: string,
    planName: string,
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#71717a 0%,#a1a1aa 100%)',
      emoji: '\u{1F44B}',
      title: 'Until Next Time',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#71717a',
    };

    await this.send({
      to,
      subject: `\u{1F44B} We'll keep the lights on for you, ${name}`,
      html: this.baseLayout(
        theme,
        `${name}, your ${planName} subscription has ended. You're always welcome back!`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">We'll miss you! \u{1F49C}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${name}, your <strong>${planName}</strong> plan has ended. No hard feelings -- we're grateful you gave us a shot.
        </p>

        <div style="background:#fafafa;border:1px solid #e4e4e7;border-radius:12px;padding:16px;margin:0 0 20px">
          <p style="margin:0 0 8px;font-size:13px;color:#71717a;font-weight:600">\u{2728} You'll still have access to:</p>
          <table role="presentation" style="border-collapse:collapse;width:100%">
            <tr><td style="padding:3px 0;font-size:14px;color:#52525b" class="text-sub">\u{2705} Free-tier design sessions</td></tr>
            <tr><td style="padding:3px 0;font-size:14px;color:#52525b" class="text-sub">\u{2705} Public gallery browsing</td></tr>
            <tr><td style="padding:3px 0;font-size:14px;color:#52525b" class="text-sub">\u{2705} Leaderboard participation</td></tr>
          </table>
        </div>

        <p style="margin:0 0 20px;color:#71717a;font-size:14px;text-align:center" class="text-sub">
          Changed your mind? You can resubscribe anytime -- your data is safe with us \u{1F512}
        </p>

        ${this.btn(`${this.frontendUrl}/pricing`, '\u{1F504} View Plans', '#6366f1', '#4f46e5')}
      `,
      ),
      text: `Hi ${name}, your ${planName} plan has ended. You can resubscribe anytime: ${this.frontendUrl}/pricing`,
    });
  }

  // ─── 14a. Credits Granted Notification ──────────────────────────────

  async sendCreditsGrantedEmail(
    to: string,
    name: string,
    amount: number,
    reason: string,
  ): Promise<void> {
    const formatted =
      amount >= 1_000_000
        ? `${(amount / 1_000_000).toFixed(1)}M`
        : amount >= 1_000
          ? `${(amount / 1_000).toFixed(0)}K`
          : String(amount);
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)',
      emoji: '\u{1F381}',
      title: 'Credits Added!',
      btnColor: '#059669',
      btnHover: '#047857',
      accentColor: '#059669',
    };

    await this.send({
      to,
      subject: `\u{1F381} ${formatted} credits just landed in your account!`,
      html: this.baseLayout(
        theme,
        `${name}, you just received ${formatted} credits on Architecto!`,
        `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800;text-align:center" class="text-main">You got credits! \u{1F389}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          ${name}, <strong>${formatted}</strong> credits have been added to your account.
        </p>

        <div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:42px;font-weight:800;color:#059669;letter-spacing:-2px">+${formatted}</p>
          <p style="margin:8px 0 0;font-size:13px;color:#065f46;font-weight:600">${reason}</p>
        </div>

        ${this.btn(`${this.frontendUrl}/dashboard`, '\u{1F680} Start Building', '#059669', '#047857')}
      `,
      ),
      text: `Hi ${name}, ${formatted} credits have been added to your account. Reason: ${reason}. Go: ${this.frontendUrl}/dashboard`,
    });
  }

  // ─── 14. Low Credits Warning ──────────────────────────────────────

  async sendLowCreditsEmail(
    to: string,
    name: string,
    remainingCredits: number,
  ): Promise<void> {
    const formatted =
      remainingCredits >= 1_000
        ? `${(remainingCredits / 1_000).toFixed(0)}K`
        : String(remainingCredits);
    const fuelPercent = Math.max(
      5,
      Math.min(100, (remainingCredits / 100_000) * 100),
    );
    const isVeryLow = remainingCredits < 2_000;
    const theme: EmailTheme = {
      gradient: isVeryLow
        ? 'linear-gradient(135deg,#dc2626 0%,#ef4444 50%,#f87171 100%)'
        : 'linear-gradient(135deg,#d97706 0%,#f59e0b 50%,#fbbf24 100%)',
      emoji: '\u{26FD}',
      title: 'Low Credits',
      btnColor: isVeryLow ? '#dc2626' : '#d97706',
      btnHover: isVeryLow ? '#b91c1c' : '#b45309',
      accentColor: isVeryLow ? '#dc2626' : '#d97706',
    };
    const barColor = isVeryLow ? '#dc2626' : '#f59e0b';
    const barBg = isVeryLow ? '#fee2e2' : '#fef9c3';

    await this.send({
      to,
      subject: `\u{26FD} Running on fumes! ${formatted} credits left`,
      html: this.baseLayout(
        theme,
        `${name}, you have ${formatted} credits remaining on Architecto.`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Running on fumes! \u{1F4A8}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          ${name}, your credits are getting low. Top up to keep the designs flowing!
        </p>

        <div style="background:${barBg};border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0 0 4px;font-size:14px;color:${isVeryLow ? '#991b1b' : '#92400e'};font-weight:600">\u{26FD} Credits Remaining</p>
          <p style="margin:0 0 16px;font-size:36px;font-weight:800;color:${barColor};letter-spacing:-1px">${formatted}</p>
          <div style="width:100%;height:12px;background:#e5e7eb;border-radius:6px;overflow:hidden">
            <div style="width:${fuelPercent}%;height:100%;background:linear-gradient(90deg,${barColor},${isVeryLow ? '#f87171' : '#fbbf24'});border-radius:6px;transition:width 1s"></div>
          </div>
          <p style="margin:8px 0 0;font-size:11px;color:#71717a">${isVeryLow ? '\u{1F6A8} Critically low -- top up now!' : '\u{26A0}\u{FE0F} Running low'}</p>
        </div>

        ${this.btn(`${this.frontendUrl}/pricing`, '\u{26A1} Top Up Credits', theme.btnColor, theme.btnHover)}

        <p style="margin:16px 0 0;font-size:12px;color:#a1a1aa;text-align:center" class="text-sub">
          Tip: Upgrade your plan for more monthly credits and premium features!
        </p>
      `,
      ),
      text: `Hi ${name}, you have ${formatted} credits remaining. Top up: ${this.frontendUrl}/pricing`,
    });
  }

  async sendContactInquiryEmail(inquiry: {
    id: string;
    name: string;
    email: string;
    company?: string;
    teamSize?: string;
    message: string;
    createdAt: Date;
  }) {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#6366f1 0%,#8b5cf6 50%,#a855f7 100%)',
      emoji: '🏢',
      title: 'New Enterprise Inquiry',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#6366f1',
    };

    const row = (label: string, value: string) =>
      `<tr>
        <td style="padding:8px 12px;font-size:13px;color:#71717a;font-weight:600;white-space:nowrap;vertical-align:top">${label}</td>
        <td style="padding:8px 12px;font-size:14px;color:#18181b;word-break:break-word" class="text-main">${value}</td>
      </tr>`;

    const body = `
      <h2 style="margin:0 0 16px;font-size:20px;color:#18181b;font-weight:700" class="text-main">New Enterprise Contact Request</h2>
      <p style="margin:0 0 24px;color:#52525b;line-height:1.6;font-size:15px" class="text-sub">
        Someone just submitted the Enterprise contact form on Architecto. Here are the details:
      </p>

      <div style="background:#f8f8ff;border:1px solid #e0e7ff;border-radius:12px;overflow:hidden;margin:0 0 24px">
        <table role="presentation" width="100%" style="border-collapse:collapse">
          ${row('Name', inquiry.name)}
          <tr><td colspan="2" style="padding:0"><div style="height:1px;background:#e0e7ff"></div></td></tr>
          ${row('Email', `<a href="mailto:${inquiry.email}" style="color:#6366f1;text-decoration:none">${inquiry.email}</a>`)}
          <tr><td colspan="2" style="padding:0"><div style="height:1px;background:#e0e7ff"></div></td></tr>
          ${row('Company', inquiry.company || '—')}
          <tr><td colspan="2" style="padding:0"><div style="height:1px;background:#e0e7ff"></div></td></tr>
          ${row('Team Size', inquiry.teamSize || '—')}
          <tr><td colspan="2" style="padding:0"><div style="height:1px;background:#e0e7ff"></div></td></tr>
          ${row('Submitted', inquiry.createdAt.toUTCString())}
        </table>
      </div>

      <div style="background:#faf5ff;border:1px solid #e9d5ff;border-radius:12px;padding:16px;margin:0 0 24px">
        <p style="margin:0 0 8px;font-size:13px;color:#7c3aed;font-weight:600">💬 Message</p>
        <p style="margin:0;font-size:14px;color:#18181b;line-height:1.7;white-space:pre-wrap" class="text-main">${inquiry.message}</p>
      </div>

      ${this.btn(`mailto:${inquiry.email}`, `↩ Reply to ${inquiry.name}`, theme.btnColor, theme.btnHover)}

      <p style="margin:16px 0 0;font-size:12px;color:#a1a1aa;text-align:center" class="text-sub">
        Inquiry ID: ${inquiry.id}
      </p>
    `;

    await this.send({
      to: this.contactEmail,
      subject: `🏢 New Enterprise Inquiry from ${inquiry.name}${inquiry.company ? ` (${inquiry.company})` : ''}`,
      html: this.baseLayout(
        theme,
        `New enterprise contact from ${inquiry.name}${inquiry.company ? ` at ${inquiry.company}` : ''}`,
        body,
      ),
      text: `New enterprise inquiry\nFrom: ${inquiry.name} <${inquiry.email}>\nCompany: ${inquiry.company || 'N/A'}\nTeam Size: ${inquiry.teamSize || 'N/A'}\n\n${inquiry.message}`,
    });
  }

  async sendFeedbackEmail(feedback: {
    id: string;
    name: string;
    email: string;
    type: string;
    message: string;
    page?: string;
    createdAt: Date;
  }) {
    const typeLabels: Record<
      string,
      { label: string; color: string; emoji: string }
    > = {
      feature_request: {
        label: 'Feature Request',
        color: '#8b5cf6',
        emoji: '💡',
      },
      bug_report: { label: 'Bug Report', color: '#ef4444', emoji: '🐛' },
      feedback: { label: 'General Feedback', color: '#3b82f6', emoji: '💬' },
      other: { label: 'Other', color: '#6b7280', emoji: '📝' },
    };
    const typeInfo = typeLabels[feedback.type] || typeLabels.other;

    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#3b82f6 0%,#6366f1 50%,#8b5cf6 100%)',
      emoji: typeInfo.emoji,
      title: `User Feedback: ${typeInfo.label}`,
      btnColor: '#3b82f6',
      btnHover: '#2563eb',
      accentColor: '#3b82f6',
    };

    const row = (label: string, value: string) =>
      `<tr>
        <td style="padding:8px 12px;font-size:13px;color:#71717a;font-weight:600;white-space:nowrap;vertical-align:top">${label}</td>
        <td style="padding:8px 12px;font-size:14px;color:#18181b;word-break:break-word" class="text-main">${value}</td>
      </tr>`;

    const body = `
      <h2 style="margin:0 0 16px;font-size:20px;color:#18181b;font-weight:700" class="text-main">New User Feedback</h2>
      <p style="margin:0 0 24px;color:#52525b;line-height:1.6;font-size:15px" class="text-sub">
        A user just submitted feedback through the in-app widget.
      </p>

      <div style="display:inline-block;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:700;color:#fff;background:${typeInfo.color};margin:0 0 16px">
        ${typeInfo.emoji} ${typeInfo.label}
      </div>

      <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;overflow:hidden;margin:0 0 24px">
        <table role="presentation" width="100%" style="border-collapse:collapse">
          ${row('User', feedback.name)}
          <tr><td colspan="2" style="padding:0"><div style="height:1px;background:#bae6fd"></div></td></tr>
          ${row('Email', `<a href="mailto:${feedback.email}" style="color:#3b82f6;text-decoration:none">${feedback.email}</a>`)}
          <tr><td colspan="2" style="padding:0"><div style="height:1px;background:#bae6fd"></div></td></tr>
          ${row('Submitted', feedback.createdAt.toUTCString())}
          ${feedback.page ? `<tr><td colspan="2" style="padding:0"><div style="height:1px;background:#bae6fd"></div></td></tr>${row('Page', feedback.page)}` : ''}
        </table>
      </div>

      <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:16px;margin:0 0 24px">
        <p style="margin:0 0 8px;font-size:13px;color:#2563eb;font-weight:600">${typeInfo.emoji} Message</p>
        <p style="margin:0;font-size:14px;color:#18181b;line-height:1.7;white-space:pre-wrap" class="text-main">${feedback.message}</p>
      </div>

      ${this.btn(`mailto:${feedback.email}`, `↩ Reply to ${feedback.name}`, theme.btnColor, theme.btnHover)}

      <p style="margin:16px 0 0;font-size:12px;color:#a1a1aa;text-align:center" class="text-sub">
        Feedback ID: ${feedback.id}
      </p>
    `;

    await this.send({
      to: this.contactEmail,
      subject: `${typeInfo.emoji} ${typeInfo.label} from ${feedback.name}`,
      html: this.baseLayout(
        theme,
        `${typeInfo.label} from ${feedback.name}: ${feedback.message.slice(0, 80)}...`,
        body,
      ),
      text: `${typeInfo.label}\nFrom: ${feedback.name} <${feedback.email}>\n${feedback.page ? `Page: ${feedback.page}\n` : ''}\n${feedback.message}`,
    });
  }

  async sendNewUserNotificationEmail(user: {
    name: string;
    email: string;
    method: string;
  }) {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#22c55e 0%,#16a34a 50%,#15803d 100%)',
      emoji: '🎉',
      title: 'New User Registered',
      btnColor: '#22c55e',
      btnHover: '#16a34a',
      accentColor: '#22c55e',
    };

    const body = `
      <h2 style="margin:0 0 16px;font-size:20px;color:#18181b;font-weight:700" class="text-main">New User Signed Up!</h2>
      <p style="margin:0 0 24px;color:#52525b;line-height:1.6;font-size:15px" class="text-sub">
        A new user just joined Architecto. Here are the details:
      </p>

      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;margin:0 0 24px;text-align:center">
        <div style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#22c55e,#16a34a);margin:0 auto 12px;display:flex;align-items:center;justify-content:center">
          <span style="font-size:24px;color:#fff;font-weight:700;line-height:56px">${user.name.charAt(0).toUpperCase()}</span>
        </div>
        <p style="margin:0 0 4px;font-size:16px;font-weight:700;color:#18181b" class="text-main">${user.name}</p>
        <p style="margin:0 0 8px;font-size:14px;color:#52525b" class="text-sub">
          <a href="mailto:${user.email}" style="color:#22c55e;text-decoration:none">${user.email}</a>
        </p>
        <div style="display:inline-block;padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600;color:#166534;background:#dcfce7">
          via ${user.method === 'google' ? '🔵 Google OAuth' : '📧 Email'}
        </div>
      </div>

      <p style="margin:0 0 24px;font-size:13px;color:#a1a1aa;text-align:center" class="text-sub">
        Registered at ${new Date().toUTCString()}
      </p>

      ${this.btn(`${this.frontendUrl}/admin/users`, '👥 View in Admin Panel', theme.btnColor, theme.btnHover)}
    `;

    await this.send({
      to: this.contactEmail,
      subject: `🎉 New user: ${user.name} (${user.email})`,
      html: this.baseLayout(
        theme,
        `${user.name} just signed up for Architecto via ${user.method}`,
        body,
      ),
      text: `New user registered\nName: ${user.name}\nEmail: ${user.email}\nMethod: ${user.method}`,
    });
  }

  // ─── Password Changed ──────────────────────────────────────────

  async sendPasswordChangedEmail(to: string, name: string): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#dc2626 0%,#ef4444 50%,#f87171 100%)',
      emoji: '\u{1F512}',
      title: 'Password Changed',
      btnColor: '#dc2626',
      btnHover: '#b91c1c',
      accentColor: '#dc2626',
    };
    await this.send({
      to,
      subject: '\u{1F512} Your password was changed',
      html: this.baseLayout(
        theme,
        `${name}, your Architecto password was just changed.`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Password Updated \u{2705}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${name}, your password was successfully changed. If you did not make this change, please reset your password immediately.
        </p>
        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:16px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:13px;color:#991b1b;font-weight:600">\u{26A0}\u{FE0F} Didn't do this?</p>
          <p style="margin:4px 0 0;font-size:13px;color:#b91c1c">Reset your password immediately to secure your account.</p>
        </div>
        ${this.btn(`${this.frontendUrl}/forgot-password`, '\u{1F512} Reset Password', '#dc2626', '#b91c1c')}
      `,
      ),
      text: `Hi ${name}, your Architecto password was changed. If this wasn't you, reset it here: ${this.frontendUrl}/forgot-password`,
    });
  }

  // ─── Account Locked ──────────────────────────────────────────

  async sendAccountLockedEmail(to: string, name: string): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#dc2626 0%,#ef4444 50%,#f87171 100%)',
      emoji: '\u{1F6A8}',
      title: 'Account Locked',
      btnColor: '#dc2626',
      btnHover: '#b91c1c',
      accentColor: '#dc2626',
    };
    await this.send({
      to,
      subject: '\u{1F6A8} Your account has been temporarily locked',
      html: this.baseLayout(
        theme,
        `${name}, your Architecto account was locked due to multiple failed login attempts.`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Account Temporarily Locked</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${name}, we detected 5 failed login attempts on your account. For your security, your account has been locked for 15 minutes.
        </p>
        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:16px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:13px;color:#991b1b;font-weight:600">\u{26A0}\u{FE0F} Not you?</p>
          <p style="margin:4px 0 0;font-size:13px;color:#b91c1c">Someone may be trying to access your account. We recommend resetting your password.</p>
        </div>
        ${this.btn(`${this.frontendUrl}/forgot-password`, '\u{1F512} Reset Password', '#dc2626', '#b91c1c')}
      `,
      ),
      text: `Hi ${name}, your account was locked after 5 failed login attempts. It will unlock in 15 minutes. Reset password: ${this.frontendUrl}/forgot-password`,
    });
  }

  // ─── Two-Factor Enabled ──────────────────────────────────────────

  async sendTwoFactorEnabledEmail(to: string, name: string): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)',
      emoji: '\u{1F6E1}\u{FE0F}',
      title: '2FA Enabled',
      btnColor: '#059669',
      btnHover: '#047857',
      accentColor: '#059669',
    };
    await this.send({
      to,
      subject: '\u{1F6E1}\u{FE0F} Two-factor authentication is now active',
      html: this.baseLayout(
        theme,
        `${name}, 2FA has been enabled on your Architecto account.`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">2FA Activated \u{2705}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Great move, ${name}! Your account is now protected with two-factor authentication.
        </p>
        <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:16px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:36px;line-height:1">\u{1F6E1}\u{FE0F}</p>
          <p style="margin:8px 0 0;font-size:14px;font-weight:700;color:#065f46">Your account is more secure now</p>
        </div>
      `,
      ),
      text: `Hi ${name}, two-factor authentication has been enabled on your Architecto account.`,
    });
  }

  // ─── Payment Failed ──────────────────────────────────────────

  async sendPaymentFailedEmail(
    to: string,
    name: string,
    planName: string,
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#dc2626 0%,#ef4444 50%,#f87171 100%)',
      emoji: '\u{26A0}\u{FE0F}',
      title: 'Payment Failed',
      btnColor: '#dc2626',
      btnHover: '#b91c1c',
      accentColor: '#dc2626',
    };
    await this.send({
      to,
      subject: `\u{26A0}\u{FE0F} Payment failed for your ${planName} subscription`,
      html: this.baseLayout(
        theme,
        `${name}, we couldn't process your payment for the ${planName} plan.`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Payment Issue \u{1F4B3}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${name}, we tried to charge your payment method for your <strong>${planName}</strong> subscription but it failed. Please update your payment details to avoid losing access.
        </p>
        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:16px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:14px;color:#991b1b;font-weight:700">\u{23F0} Action Required</p>
          <p style="margin:4px 0 0;font-size:13px;color:#b91c1c">Update your payment method to keep your ${planName} plan active.</p>
        </div>
        ${this.btn(`${this.frontendUrl}/subscription`, '\u{1F4B3} Update Payment', '#dc2626', '#b91c1c')}
      `,
      ),
      text: `Hi ${name}, payment failed for your ${planName} subscription. Update payment: ${this.frontendUrl}/subscription`,
    });
  }

  // ─── Cancellation Confirmation ──────────────────────────────────────────

  async sendCancellationConfirmEmail(
    to: string,
    name: string,
    planName: string,
    periodEnd: Date,
  ): Promise<void> {
    const endDate = periodEnd.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#71717a 0%,#a1a1aa 100%)',
      emoji: '\u{1F44B}',
      title: 'Subscription Cancelled',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#71717a',
    };
    await this.send({
      to,
      subject: `\u{1F44B} Your ${planName} subscription has been cancelled`,
      html: this.baseLayout(
        theme,
        `${name}, your ${planName} subscription has been cancelled.`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Subscription Cancelled</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${name}, your <strong>${planName}</strong> subscription has been cancelled. You'll still have access until <strong>${endDate}</strong>.
        </p>
        <div style="background:#fafafa;border:1px solid #e4e4e7;border-radius:12px;padding:16px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:13px;color:#71717a;font-weight:600">Access until</p>
          <p style="margin:4px 0 0;font-size:24px;font-weight:800;color:#18181b">${endDate}</p>
        </div>
        ${this.btn(`${this.frontendUrl}/pricing`, '\u{1F504} View Plans', '#6366f1', '#4f46e5')}
      `,
      ),
      text: `Hi ${name}, your ${planName} subscription is cancelled. Access until ${endDate}. Resubscribe: ${this.frontendUrl}/pricing`,
    });
  }

  // ─── Top-Up Confirmation ──────────────────────────────────────────

  async sendTopUpConfirmEmail(
    to: string,
    name: string,
    credits: number,
    topUpName: string,
  ): Promise<void> {
    const formatted =
      credits >= 1_000_000
        ? `${(credits / 1_000_000).toFixed(1)}M`
        : `${(credits / 1_000).toFixed(0)}K`;
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)',
      emoji: '\u{26A1}',
      title: 'Credits Added!',
      btnColor: '#059669',
      btnHover: '#047857',
      accentColor: '#059669',
    };
    await this.send({
      to,
      subject: `\u{26A1} ${formatted} credits added \u{2014} ${topUpName} top-up confirmed!`,
      html: this.baseLayout(
        theme,
        `${name}, your ${topUpName} top-up has been applied!`,
        `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800;text-align:center" class="text-main">Top-Up Confirmed! \u{1F389}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Your <strong>${topUpName}</strong> purchase is complete and credits are ready.
        </p>
        <div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:42px;font-weight:800;color:#059669;letter-spacing:-2px">+${formatted}</p>
          <p style="margin:8px 0 0;font-size:13px;color:#065f46;font-weight:600">${topUpName}</p>
        </div>
        ${this.btn(`${this.frontendUrl}/dashboard`, '\u{1F680} Start Building', '#059669', '#047857')}
      `,
      ),
      text: `Hi ${name}, your ${topUpName} top-up is confirmed! +${formatted} credits. Go: ${this.frontendUrl}/dashboard`,
    });
  }

  // ─── Certificate Earned ──────────────────────────────────────────

  async sendCertificateEarnedEmail(
    to: string,
    name: string,
    topicTitle: string,
    category: string,
    certUrl: string,
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#d97706 0%,#f59e0b 50%,#fbbf24 100%)',
      emoji: '\u{1F3C6}',
      title: 'Certificate Earned!',
      btnColor: '#d97706',
      btnHover: '#b45309',
      accentColor: '#d97706',
    };
    await this.send({
      to,
      subject: `\u{1F3C6} Certificate earned: ${topicTitle}`,
      html: this.baseLayout(
        theme,
        `Congrats ${name}! You earned a certificate for "${topicTitle}".`,
        `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800;text-align:center" class="text-main">Certificate Earned! \u{1F389}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          ${name}, you've mastered <strong>${topicTitle}</strong> in ${category}. Your certificate is ready!
        </p>
        <div style="background:linear-gradient(135deg,#fffbeb,#fef3c7);border:2px solid #fde68a;border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:48px;line-height:1">\u{1F3C6}</p>
          <p style="margin:12px 0 4px;font-size:18px;font-weight:800;color:#92400e">${topicTitle}</p>
          <p style="margin:0;font-size:12px;color:#b45309;text-transform:uppercase;letter-spacing:1px">${category}</p>
        </div>
        ${this.btn(certUrl || `${this.frontendUrl}/profile`, '\u{1F4DC} View Certificate', '#d97706', '#b45309')}
      `,
      ),
      text: `Congrats ${name}! Certificate earned for "${topicTitle}" in ${category}. View: ${certUrl || `${this.frontendUrl}/profile`}`,
    });
  }

  // ─── Achievement Unlocked ──────────────────────────────────────────

  async sendAchievementUnlockedEmail(
    to: string,
    name: string,
    achievementName: string,
    achievementDescription: string,
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#7c3aed 0%,#8b5cf6 50%,#a78bfa 100%)',
      emoji: '\u{1F3C5}',
      title: 'Achievement Unlocked!',
      btnColor: '#7c3aed',
      btnHover: '#6d28d9',
      accentColor: '#7c3aed',
    };
    await this.send({
      to,
      subject: `\u{1F3C5} Achievement unlocked: ${achievementName}`,
      html: this.baseLayout(
        theme,
        `${name} just unlocked a new achievement!`,
        `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800;text-align:center" class="text-main">Achievement Unlocked! \u{1F389}</h2>
        <div style="background:linear-gradient(135deg,#f5f3ff,#ede9fe);border:2px solid #c4b5fd;border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:48px;line-height:1">\u{1F3C5}</p>
          <p style="margin:12px 0 4px;font-size:18px;font-weight:800;color:#5b21b6">${achievementName}</p>
          <p style="margin:0;font-size:13px;color:#7c3aed">${achievementDescription}</p>
        </div>
        ${this.btn(`${this.frontendUrl}/learn/progress?tab=achievements`, '\u{1F3C6} View Achievements', '#7c3aed', '#6d28d9')}
      `,
      ),
      text: `Congrats ${name}! Achievement unlocked: ${achievementName} - ${achievementDescription}`,
    });
  }

  // ─── Member Removed from Team ──────────────────────────────────────────

  async sendMemberRemovedEmail(
    to: string,
    name: string,
    teamName: string,
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#71717a 0%,#a1a1aa 100%)',
      emoji: '\u{1F465}',
      title: 'Team Update',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#71717a',
    };
    await this.send({
      to,
      subject: `\u{1F465} You've been removed from ${teamName}`,
      html: this.baseLayout(
        theme,
        `${name}, you've been removed from "${teamName}".`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Team Membership Update</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${name}, you've been removed from <strong>${teamName}</strong>.
        </p>
        ${this.btn(`${this.frontendUrl}/dashboard`, '\u{1F3AF} Go to Dashboard', '#6366f1', '#4f46e5')}
      `,
      ),
      text: `Hi ${name}, you've been removed from the team "${teamName}".`,
    });
  }

  // ─── Design Published ──────────────────────────────────────────

  async sendDesignPublishedEmail(
    to: string,
    name: string,
    designTitle: string,
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#6366f1 0%,#818cf8 50%,#a5b4fc 100%)',
      emoji: '\u{1F680}',
      title: 'Design Published!',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#6366f1',
    };
    await this.send({
      to,
      subject: `\u{1F680} Your design "${designTitle}" is now live!`,
      html: this.baseLayout(
        theme,
        `${name}, your design has been published to the gallery!`,
        `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800;text-align:center" class="text-main">Design Published! \u{1F389}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Your design <strong>"${designTitle}"</strong> is now live in the public gallery.
        </p>
        <div style="background:linear-gradient(135deg,#eef2ff,#e0e7ff);border:2px solid #c7d2fe;border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:48px;line-height:1">\u{1F3D7}\u{FE0F}</p>
          <p style="margin:12px 0 0;font-size:16px;font-weight:700;color:#4338ca">${designTitle}</p>
        </div>
        ${this.btn(`${this.frontendUrl}/gallery`, '\u{1F517} View in Gallery', '#6366f1', '#4f46e5')}
      `,
      ),
      text: `Hi ${name}, your design "${designTitle}" is published! View: ${this.frontendUrl}/gallery`,
    });
  }

  // ─── Design Liked ──────────────────────────────────────────

  async sendDesignLikedEmail(
    to: string,
    authorName: string,
    designTitle: string,
    likerName: string,
    likeCount: number,
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#e11d48 0%,#f43f5e 50%,#fb7185 100%)',
      emoji: '\u{2764}\u{FE0F}',
      title: 'New Like!',
      btnColor: '#e11d48',
      btnHover: '#be123c',
      accentColor: '#e11d48',
    };
    await this.send({
      to,
      subject: `\u{2764}\u{FE0F} ${likerName} liked your design "${designTitle}"`,
      html: this.baseLayout(
        theme,
        `${authorName}, someone liked your design!`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">${likerName} liked your design! \u{2764}\u{FE0F}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          <strong>"${designTitle}"</strong> now has <strong>${likeCount}</strong> ${likeCount === 1 ? 'like' : 'likes'}!
        </p>
        ${this.btn(`${this.frontendUrl}/gallery`, '\u{1F3A8} View Gallery', '#e11d48', '#be123c')}
      `,
      ),
      text: `Hi ${authorName}, ${likerName} liked your design "${designTitle}". Total likes: ${likeCount}.`,
    });
  }

  // ─── Account Deleted ──────────────────────────────────────────

  async sendAccountDeletedEmail(to: string, name: string): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#71717a 0%,#a1a1aa 100%)',
      emoji: '\u{1F44B}',
      title: 'Account Deleted',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#71717a',
    };
    await this.send({
      to,
      subject: '\u{1F44B} Your Architecto account has been deleted',
      html: this.baseLayout(
        theme,
        `${name}, your Architecto account has been permanently deleted.`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Account Deleted</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${name}, your account and all data have been permanently removed. We're sad to see you go \u{1F49C}
        </p>
        ${this.btn(`${this.frontendUrl}/register`, '\u{1F504} Create New Account', '#6366f1', '#4f46e5')}
      `,
      ),
      text: `Hi ${name}, your Architecto account has been permanently deleted. Create a new one: ${this.frontendUrl}/register`,
    });
  }

  // ─── Credits Depleted ──────────────────────────────────────────

  async sendCreditsDepletedEmail(to: string, name: string): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#dc2626 0%,#ef4444 50%,#f87171 100%)',
      emoji: '\u{1FAB6}',
      title: 'Credits Depleted',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#dc2626',
    };
    await this.send({
      to,
      subject: "\u{1FAB6} You've used all your credits",
      html: this.baseLayout(
        theme,
        `${name}, your Architecto credits are fully used.`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Credits Used Up \u{1FAB6}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${name}, you've used all your credits. Subscribe or top up to keep building!
        </p>
        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:16px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:36px;font-weight:800;color:#dc2626">0</p>
          <p style="margin:4px 0 0;font-size:13px;color:#991b1b;font-weight:600">credits remaining</p>
        </div>
        ${this.btn(`${this.frontendUrl}/pricing`, '\u{26A1} Get More Credits', '#6366f1', '#4f46e5')}
      `,
      ),
      text: `Hi ${name}, you've used all your credits. Get more: ${this.frontendUrl}/pricing`,
    });
  }

  // ─── Contact Auto-Reply ──────────────────────────────────────────

  async sendContactAutoReplyEmail(to: string, name: string): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#6366f1 0%,#818cf8 50%,#a5b4fc 100%)',
      emoji: '\u{2709}\u{FE0F}',
      title: 'Message Received',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#6366f1',
    };
    await this.send({
      to,
      subject: '\u{2709}\u{FE0F} We received your message!',
      html: this.baseLayout(
        theme,
        `Thanks for reaching out, ${name}!`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Message Received! \u{2705}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${name}, we've received your message and will get back to you within 1-2 business days.
        </p>
        <div style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:12px;padding:16px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:13px;color:#4338ca;font-weight:600">\u{1F4E8} Our team is on it</p>
          <p style="margin:4px 0 0;font-size:13px;color:#6366f1">We typically respond within 24 hours</p>
        </div>
        ${this.btn(`${this.frontendUrl}`, '\u{1F3E0} Back to Architecto', '#6366f1', '#4f46e5')}
      `,
      ),
      text: `Hi ${name}, we received your message and will get back to you within 1-2 business days.`,
    });
  }

  // ─── Admin: New Subscription ──────────────────────────────────────────

  async sendAdminNewSubscriptionEmail(
    user: { name: string; email: string },
    planName: string,
    credits: number,
  ): Promise<void> {
    const formatted =
      credits >= 1_000_000
        ? `${(credits / 1_000_000).toFixed(1)}M`
        : `${(credits / 1_000).toFixed(0)}K`;
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#d97706 0%,#f59e0b 50%,#fbbf24 100%)',
      emoji: '\u{1F4B0}',
      title: 'New Subscriber!',
      btnColor: '#d97706',
      btnHover: '#b45309',
      accentColor: '#d97706',
    };
    await this.send({
      to: this.contactEmail,
      subject: `\u{1F4B0} New subscriber: ${user.name} \u{2192} ${planName}`,
      html: this.baseLayout(
        theme,
        `${user.name} just subscribed to the ${planName} plan!`,
        `
        <h2 style="margin:0 0 16px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">New Paying Customer! \u{1F389}</h2>
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:20px;text-align:center;margin:0 0 24px">
          <p style="margin:0 0 4px;font-size:16px;font-weight:700;color:#18181b">${user.name}</p>
          <p style="margin:0 0 8px;font-size:14px;color:#52525b"><a href="mailto:${user.email}" style="color:#d97706;text-decoration:none">${user.email}</a></p>
          <div style="display:inline-block;padding:4px 12px;border-radius:12px;font-size:12px;font-weight:700;color:#92400e;background:#fde68a">${planName} \u{00B7} ${formatted} credits</div>
        </div>
        ${this.btn(`${this.frontendUrl}/admin/subscriptions`, '\u{1F4CA} View Subscriptions', '#d97706', '#b45309')}
      `,
      ),
      text: `New subscriber: ${user.name} (${user.email}) - ${planName} plan (${formatted} credits)`,
    });
  }

  // ─── Admin: Account Deleted ──────────────────────────────────────────

  async sendAdminAccountDeletedEmail(user: {
    name: string;
    email: string;
  }): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#71717a 0%,#a1a1aa 100%)',
      emoji: '\u{1F6AE}',
      title: 'Account Deleted',
      btnColor: '#71717a',
      btnHover: '#52525b',
      accentColor: '#71717a',
    };
    await this.send({
      to: this.contactEmail,
      subject: `\u{1F6AE} Account deleted: ${user.name} (${user.email})`,
      html: this.baseLayout(
        theme,
        `${user.name} deleted their Architecto account.`,
        `
        <h2 style="margin:0 0 16px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">User Account Deleted</h2>
        <div style="background:#fafafa;border:1px solid #e4e4e7;border-radius:12px;padding:20px;text-align:center;margin:0 0 24px">
          <p style="margin:0 0 4px;font-size:16px;font-weight:700;color:#18181b">${user.name}</p>
          <p style="margin:0;font-size:14px;color:#52525b">${user.email}</p>
          <p style="margin:8px 0 0;font-size:12px;color:#a1a1aa">Deleted at ${new Date().toUTCString()}</p>
        </div>
      `,
      ),
      text: `Account deleted: ${user.name} (${user.email}) at ${new Date().toUTCString()}`,
    });
  }

  // ─── Admin: Payment Failed ──────────────────────────────────────────

  async sendAdminPaymentFailedEmail(
    user: { name: string; email: string },
    planName: string,
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#dc2626 0%,#ef4444 50%,#f87171 100%)',
      emoji: '\u{26A0}\u{FE0F}',
      title: 'Payment Failed',
      btnColor: '#dc2626',
      btnHover: '#b91c1c',
      accentColor: '#dc2626',
    };
    await this.send({
      to: this.contactEmail,
      subject: `\u{26A0}\u{FE0F} Payment failed: ${user.name} (${planName})`,
      html: this.baseLayout(
        theme,
        `Payment failed for ${user.name}'s ${planName} subscription.`,
        `
        <h2 style="margin:0 0 16px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Subscription Payment Failed</h2>
        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:20px;text-align:center;margin:0 0 24px">
          <p style="margin:0 0 4px;font-size:16px;font-weight:700;color:#18181b">${user.name}</p>
          <p style="margin:0 0 8px;font-size:14px;color:#52525b">${user.email}</p>
          <div style="display:inline-block;padding:4px 12px;border-radius:12px;font-size:12px;font-weight:700;color:#991b1b;background:#fecaca">${planName} \u{00B7} PAST DUE</div>
        </div>
        ${this.btn(`${this.frontendUrl}/admin/subscriptions`, '\u{1F4CA} View Subscriptions', '#dc2626', '#b91c1c')}
      `,
      ),
      text: `Payment failed: ${user.name} (${user.email}) - ${planName} plan marked PAST_DUE`,
    });
  }

  // ─── Referral Success ──────────────────────────────────────────────

  async sendReferralSuccessEmail(
    to: string,
    referrerName: string,
    newUserName: string,
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#7c3aed 0%,#a855f7 50%,#c084fc 100%)',
      emoji: '\u{1F381}',
      title: 'Referral Bonus!',
      btnColor: '#7c3aed',
      btnHover: '#6d28d9',
      accentColor: '#7c3aed',
    };

    await this.send({
      to,
      subject: `\u{1F381} You earned 100,000 credits! ${newUserName} joined with your referral`,
      html: this.baseLayout(
        theme,
        `${newUserName} signed up using your referral link. You both earned bonus credits!`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Hey ${referrerName}! \u{1F389}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Great news! <strong>${newUserName}</strong> just signed up using your referral link.
        </p>

        <div style="background:#f5f3ff;border-radius:10px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:32px;font-weight:800;color:#7c3aed">+100,000</p>
          <p style="margin:6px 0 0;font-size:13px;color:#5b21b6;font-weight:500">bonus credits added to your account</p>
        </div>

        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:14px;text-align:center" class="text-sub">
          Keep sharing your referral link to earn more credits with every signup!
        </p>

        ${this.btn(`${this.frontendUrl}/referrals`, '\u{1F517} View Referrals', '#7c3aed', '#6d28d9')}
      `,
      ),
      text: `${newUserName} signed up with your referral! You earned 100,000 bonus credits.`,
    });
  }

  // ─── Newsletter Welcome ────────────────────────────────────────────

  async sendNewsletterWelcomeEmail(
    to: string,
    name: string | null,
    unsubscribeToken: string,
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#2563eb 0%,#3b82f6 50%,#60a5fa 100%)',
      emoji: '\u{1F4E8}',
      title: 'Welcome to Architecto!',
      btnColor: '#2563eb',
      btnHover: '#1d4ed8',
      accentColor: '#2563eb',
    };

    const greeting = name ? `Hey ${name}!` : 'Hey there!';

    await this.send({
      to,
      subject: '\u{1F4E8} Welcome to the Architecto newsletter!',
      html: this.baseLayout(
        theme,
        `You're now subscribed to the Architecto newsletter.`,
        `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">${greeting} \u{1F44B}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Thanks for subscribing! You'll get updates on new features, system design tips, and architecture best practices.
        </p>

        <div style="background:#eff6ff;border-radius:10px;padding:16px;margin:0 0 20px">
          <p style="margin:0 0 8px;font-size:14px;color:#1e40af;font-weight:600">What to expect:</p>
          <ul style="margin:0;padding-left:18px;color:#3b82f6;font-size:13px;line-height:2">
            <li>New architecture templates & patterns</li>
            <li>System design tips & best practices</li>
            <li>Product updates & new features</li>
          </ul>
        </div>

        ${this.btn(`${this.frontendUrl}`, '\u{1F680} Explore Architecto', '#2563eb', '#1d4ed8')}

        <p style="margin:20px 0 0;text-align:center;font-size:11px;color:#a1a1aa" class="text-sub">
          <a href="${this.frontendUrl}/api/newsletter/unsubscribe/${unsubscribeToken}" style="color:#a1a1aa;text-decoration:underline">Unsubscribe</a>
        </p>
      `,
      ),
      text: `Welcome to the Architecto newsletter! Unsubscribe: ${this.frontendUrl}/api/newsletter/unsubscribe/${unsubscribeToken}`,
    });
  }

  // ─── 20. Screening Invite (Candidate) ────────────────────────────

  /**
   * Renders an optional logo + company-name strip above the body of a screening email.
   * Logos render at 56px height, centered, with company name beneath.
   */
  private companyHeader(
    companyName?: string | null,
    logoUrl?: string | null,
  ): string {
    const safeLogoUrl = (() => {
      if (!logoUrl) return null;
      try {
        const u = new URL(logoUrl);
        return u.protocol === 'http:' || u.protocol === 'https:'
          ? u.toString()
          : null;
      } catch {
        return null;
      }
    })();
    if (!companyName && !safeLogoUrl) return '';
    const logoImg = safeLogoUrl
      ? `<img src="${this.escapeAttr(safeLogoUrl)}" alt="" style="max-height:56px;max-width:200px;display:inline-block;border-radius:8px" />`
      : '';
    const nameEl = companyName
      ? `<p style="margin:${safeLogoUrl ? '8px' : '0'} 0 0;font-size:14px;font-weight:600;color:#475569;letter-spacing:0.3px" class="text-sub">${this.escapeHtml(companyName)}</p>`
      : '';
    return `<div style="text-align:center;margin:0 0 20px;padding:8px 0">${logoImg}${nameEl}</div>`;
  }

  private escapeHtml(s: string): string {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private escapeAttr(s: string): string {
    return s
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  async sendScreeningInviteEmail(
    to: string,
    candidateName: string,
    role: string,
    interviewLink: string,
    companyName?: string | null,
    logoUrl?: string | null,
    jobDescription?: string | null,
  ): Promise<void> {
    const company = companyName || 'our team';
    // Pull the first paragraph after the "About the role" heading (or the first non-heading paragraph)
    // to use as a short teaser. Cap at ~280 chars so the email stays tight.
    const jdTeaser = (() => {
      if (!jobDescription) return null;
      const aboutMatch = jobDescription.match(
        /##\s*About the role[^\n]*\n+([\s\S]+?)(?=\n##|$)/i,
      );
      const raw = (aboutMatch ? aboutMatch[1] : jobDescription).trim();
      const firstPara = raw
        .split(/\n\n+/)[0]
        .replace(/^#+\s.*$/gm, '')
        .replace(/[*_`>]/g, '')
        .trim();
      if (!firstPara) return null;
      return firstPara.length > 280
        ? firstPara.slice(0, 277).trimEnd() + '…'
        : firstPara;
    })();
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#0891b2 0%,#06b6d4 50%,#22d3ee 100%)',
      emoji: '\u{1F4CB}',
      title: 'Interview Invitation',
      btnColor: '#0891b2',
      btnHover: '#0e7490',
      accentColor: '#0891b2',
    };

    await this.send({
      to,
      subject: `\u{1F4CB} ${candidateName}, ${company} invited you to interview for ${role}`,
      html: this.baseLayout(
        theme,
        `${candidateName}, you've been invited by ${company} to complete a technical interview for the ${role} position.`,
        `
        ${this.companyHeader(companyName, logoUrl)}
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">You're Invited!</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${candidateName}, the team at <strong>${company}</strong> has reviewed your profile and would like to invite you to the next step in the interview process.
        </p>

        <div style="background:linear-gradient(135deg,#ecfeff,#cffafe);border:2px solid #a5f3fc;border-radius:14px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0 0 4px;font-size:13px;color:#155e75;text-transform:uppercase;letter-spacing:1px;font-weight:600">Position</p>
          <p style="margin:0;font-size:22px;font-weight:800;color:#0e7490">${role}</p>
          ${companyName ? `<p style="margin:4px 0 0;font-size:14px;color:#155e75">${companyName}</p>` : ''}
        </div>

        ${jdTeaser ? `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px;margin:0 0 20px"><p style="margin:0 0 6px;font-size:13px;color:#475569;font-weight:600">\u{1F4C4} About the role</p><p style="margin:0;font-size:14px;color:#334155;line-height:1.6">${jdTeaser}</p><p style="margin:8px 0 0;font-size:12px;color:#64748b;font-style:italic">Full job description on the next page.</p></div>` : ''}

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px;margin:0 0 20px">
          <p style="margin:0 0 8px;font-size:13px;color:#475569;font-weight:600">\u{2139}\u{FE0F} What to expect:</p>
          <table role="presentation" style="border-collapse:collapse;width:100%">
            <tr><td style="padding:3px 0;font-size:14px;color:#334155">\u{2705} Multiple interview phases with targeted questions</td></tr>
            <tr><td style="padding:3px 0;font-size:14px;color:#334155">\u{2705} Navigate freely between questions</td></tr>
            <tr><td style="padding:3px 0;font-size:14px;color:#334155">\u{2705} Take your time \u{2014} answer thoroughly</td></tr>
            <tr><td style="padding:3px 0;font-size:14px;color:#334155">\u{23F0} Link expires in 7 days</td></tr>
          </table>
        </div>

        ${this.btn(interviewLink, '\u{1F680} Start Interview', '#0891b2', '#0e7490')}

        <p style="margin:16px 0 0;font-size:13px;color:#a1a1aa;text-align:center" class="text-sub">
          If you have any questions, please reply to this email.
        </p>
      `,
      ),
      text: `Hi ${candidateName}, you've been invited by ${company} to interview for ${role}. Start here: ${interviewLink}`,
    });
  }

  // ─── 21. Screening Passed (Candidate Advanced) ───────────────────

  async sendScreeningPassedEmail(
    to: string,
    candidateName: string,
    role: string,
    companyName?: string,
    logoUrl?: string | null,
    customMessage?: string | null,
  ): Promise<void> {
    const company = companyName || 'our company';
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)',
      emoji: '\u{1F389}',
      title: 'Congratulations!',
      btnColor: '#059669',
      btnHover: '#047857',
      accentColor: '#059669',
    };

    await this.send({
      to,
      subject: `\u{1F389} Great news, ${candidateName}! You've advanced to the next round at ${company}`,
      html: this.baseLayout(
        theme,
        `${candidateName}, congratulations! You've passed the initial screening for the ${role} position at ${company}.`,
        `
        ${this.companyHeader(companyName, logoUrl)}
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Congratulations! \u{1F38A}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${candidateName}, the team at <strong>${company}</strong> is impressed with your interview responses and pleased to invite you to the next stage of the hiring process.
        </p>

        <div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:2px solid #6ee7b7;border-radius:14px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0 0 4px;font-size:13px;color:#065f46;text-transform:uppercase;letter-spacing:1px;font-weight:600">\u{2705} Advanced</p>
          <p style="margin:0;font-size:22px;font-weight:800;color:#047857">${role}</p>
          <p style="margin:4px 0 0;font-size:14px;color:#065f46">${company}</p>
        </div>

        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:14px;margin:0 0 20px">
          <p style="margin:0 0 8px;font-size:13px;color:#166534;font-weight:600">\u{1F4AC} What happens next:</p>
          <table role="presentation" style="border-collapse:collapse;width:100%">
            <tr><td style="padding:3px 0;font-size:14px;color:#14532d">\u{1F4C5} A member of the ${company} team will reach out to schedule the next round</td></tr>
            <tr><td style="padding:3px 0;font-size:14px;color:#14532d">\u{1F91D} You'll meet with the hiring team for a deeper conversation</td></tr>
            <tr><td style="padding:3px 0;font-size:14px;color:#14532d">\u{2728} Keep an eye on your inbox for scheduling details</td></tr>
          </table>
        </div>

        ${customMessage ? `<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:14px;margin:0 0 20px"><p style="margin:0 0 6px;font-size:13px;color:#92400e;font-weight:600">A note from ${company}</p><p style="margin:0;font-size:14px;color:#78350f;line-height:1.7;white-space:pre-wrap">${customMessage}</p></div>` : ''}

        <p style="margin:0;font-size:14px;color:#52525b;text-align:center;line-height:1.7" class="text-sub">
          Thank you for your time and effort. We look forward to speaking with you!
        </p>
      `,
      ),
      text: `Hi ${candidateName}, congratulations! You've advanced to the next round for the ${role} position at ${company}. The team will reach out soon to schedule the next step.${customMessage ? `\n\nNote from ${company}: ${customMessage}` : ''}`,
    });
  }

  // ─── 21b. Screening Completed Notification (Team) ──────────────────

  async sendScreeningCompletedNotification(
    to: string | string[],
    data: {
      candidateName: string;
      candidateEmail: string;
      role: string;
      industry: string;
      dashboardUrl: string;
    },
  ): Promise<void> {
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#7c3aed 0%,#8b5cf6 50%,#a78bfa 100%)',
      emoji: '\u{1F514}',
      title: 'Interview Submitted',
      btnColor: '#7c3aed',
      btnHover: '#6d28d9',
      accentColor: '#7c3aed',
    };

    const recipients = Array.isArray(to) ? to : [to];
    for (const recipient of recipients) {
      await this.send({
        to: recipient,
        subject: `\u{1F514} ${data.candidateName} completed their interview for ${data.role}`,
        html: this.baseLayout(
          theme,
          `${data.candidateName} has completed their screening interview for ${data.role}.`,
          `
          <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Interview Submitted \u{2705}</h2>
          <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
            A candidate has completed their screening interview and is ready for review.
          </p>

          <div style="background:linear-gradient(135deg,#f5f3ff,#ede9fe);border:2px solid #c4b5fd;border-radius:14px;padding:20px;margin:0 0 20px">
            <table role="presentation" style="border-collapse:collapse;width:100%">
              <tr>
                <td style="padding:6px 0;font-size:13px;color:#6b7280;width:100px">Candidate</td>
                <td style="padding:6px 0;font-size:15px;color:#18181b;font-weight:600">${data.candidateName}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;font-size:13px;color:#6b7280">Email</td>
                <td style="padding:6px 0;font-size:15px;color:#18181b">${data.candidateEmail}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;font-size:13px;color:#6b7280">Position</td>
                <td style="padding:6px 0;font-size:15px;color:#7c3aed;font-weight:600">${data.role}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;font-size:13px;color:#6b7280">Industry</td>
                <td style="padding:6px 0;font-size:15px;color:#18181b">${data.industry}</td>
              </tr>
            </table>
          </div>

          <p style="margin:0 0 16px;color:#52525b;font-size:14px;text-align:center;line-height:1.7" class="text-sub">
            Review their responses and score the interview from your screening dashboard.
          </p>

          ${this.btn(data.dashboardUrl, '\u{1F4CA} Review Candidate', '#7c3aed', '#6d28d9')}
        `,
        ),
        text: `${data.candidateName} (${data.candidateEmail}) has completed their screening interview for ${data.role} (${data.industry}). Review at: ${data.dashboardUrl}`,
      });
    }
  }

  // ─── 22. Screening Rejected (Candidate) ──────────────────────────

  async sendScreeningRejectedEmail(
    to: string,
    candidateName: string,
    role: string,
    companyName?: string,
    logoUrl?: string | null,
    customMessage?: string | null,
  ): Promise<void> {
    const company = companyName || 'our company';
    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#64748b 0%,#94a3b8 50%,#cbd5e1 100%)',
      emoji: '\u{1F4E8}',
      title: 'Application Update',
      btnColor: '#64748b',
      btnHover: '#475569',
      accentColor: '#64748b',
    };

    await this.send({
      to,
      subject: `Update on your application at ${company} for ${role}`,
      html: this.baseLayout(
        theme,
        `${candidateName}, an update on your application for the ${role} position at ${company}.`,
        `
        ${this.companyHeader(companyName, logoUrl)}
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Application Update</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${candidateName}, thank you for taking the time to apply for the <strong>${role}</strong> position at <strong>${company}</strong> and for the effort you put into the process.
        </p>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0 0 12px;color:#475569;font-size:14px;line-height:1.7">
            After careful consideration, we've decided to move forward with other candidates whose experience more closely aligns with our current needs.
          </p>
          <p style="margin:0;color:#64748b;font-size:14px;line-height:1.7">
            This doesn't reflect on your skills or potential \u{2014} hiring decisions involve many factors, and we encourage you to keep pursuing opportunities that match your strengths.
          </p>
        </div>

        ${customMessage ? `<div style="background:#f1f5f9;border:1px solid #cbd5e1;border-radius:10px;padding:14px;margin:0 0 20px"><p style="margin:0 0 6px;font-size:13px;color:#475569;font-weight:600">A note from ${company}</p><p style="margin:0;font-size:14px;color:#334155;line-height:1.7;white-space:pre-wrap">${customMessage}</p></div>` : ''}

        <p style="margin:0;font-size:14px;color:#52525b;text-align:center;line-height:1.7" class="text-sub">
          We wish you the very best in your career. Don't hesitate to apply again in the future \u{2014} our needs are always evolving!
        </p>
      `,
      ),
      text: `Hi ${candidateName}, thank you for applying for the ${role} position at ${company}. After careful review, we've decided to move forward with other candidates. We wish you the best and encourage you to apply again in the future.${customMessage ? `\n\nNote from ${company}: ${customMessage}` : ''}`,
    });
  }

  // ─── Daily Learning Reminder ────────────────────────────────────────

  async sendLearningReminderEmail(params: {
    to: string;
    name: string;
    unsubscribeToken: string;
    payload: {
      reviews: { topicSlug: string; title: string }[];
      scheduled: {
        topicSlug: string;
        title: string;
        estimatedMinutes: number;
      }[];
      streak: number;
    };
  }): Promise<void> {
    const { to, name, unsubscribeToken, payload } = params;
    const reviewCount = payload.reviews.length;
    const scheduledCount = payload.scheduled.length;
    const unsubscribeUrl = `${this.frontendUrl}/unsubscribe?token=${unsubscribeToken}`;
    const deepLink = `${this.frontendUrl}/learn/calendar?date=today`;

    const subject =
      scheduledCount > 0 && reviewCount > 0
        ? `\u{1F4DA} ${scheduledCount} lesson${scheduledCount > 1 ? 's' : ''} + ${reviewCount} review${reviewCount > 1 ? 's' : ''} waiting`
        : scheduledCount > 0
          ? `\u{1F4DA} ${scheduledCount} lesson${scheduledCount > 1 ? 's' : ''} planned for today`
          : `\u{1F504} ${reviewCount} review${reviewCount > 1 ? 's' : ''} due today`;

    const theme: EmailTheme = {
      gradient: 'linear-gradient(135deg,#f97316 0%,#ef4444 50%,#ec4899 100%)',
      emoji: '\u{1F525}',
      title: 'Ready for today’s session?',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#f97316',
    };

    const streakBlock =
      payload.streak > 0
        ? `
      <div style="background:linear-gradient(135deg,#fff7ed,#ffedd5);border:2px solid #fed7aa;border-radius:14px;padding:16px 20px;margin:0 0 20px;display:flex;align-items:center;gap:12px">
        <span style="font-size:32px;line-height:1">\u{1F525}</span>
        <div>
          <p style="margin:0;font-size:15px;font-weight:800;color:#9a3412">${payload.streak}-day streak</p>
          <p style="margin:2px 0 0;font-size:12px;color:#c2410c">Keep it alive — don’t break the chain.</p>
        </div>
      </div>`
        : '';

    const scheduledBlock =
      scheduledCount > 0
        ? `
      <div style="background:linear-gradient(135deg,#eef2ff,#e0e7ff);border:1px solid #c7d2fe;border-radius:14px;padding:18px 20px;margin:0 0 14px">
        <p style="margin:0 0 10px;font-size:11px;font-weight:800;color:#4338ca;text-transform:uppercase;letter-spacing:1px">\u{1F4C5} Scheduled today</p>
        ${payload.scheduled
          .slice(0, 5)
          .map(
            (s) => `
          <p style="margin:6px 0;font-size:14px;color:#312e81;font-weight:600">
            \u{25CB} ${s.title} <span style="color:#6366f1;font-weight:500;font-size:12px">· ${s.estimatedMinutes}m</span>
          </p>`,
          )
          .join('')}
        ${scheduledCount > 5 ? `<p style="margin:8px 0 0;font-size:12px;color:#6366f1">+${scheduledCount - 5} more</p>` : ''}
      </div>`
        : '';

    const reviewsBlock =
      reviewCount > 0
        ? `
      <div style="background:linear-gradient(135deg,#fffbeb,#fef3c7);border:1px solid #fde68a;border-radius:14px;padding:18px 20px;margin:0 0 20px">
        <p style="margin:0 0 10px;font-size:11px;font-weight:800;color:#b45309;text-transform:uppercase;letter-spacing:1px">\u{1F504} Reviews due</p>
        ${payload.reviews
          .slice(0, 5)
          .map(
            (r) => `
          <p style="margin:6px 0;font-size:14px;color:#78350f;font-weight:600">
            \u{25CB} ${r.title}
          </p>`,
          )
          .join('')}
        ${reviewCount > 5 ? `<p style="margin:8px 0 0;font-size:12px;color:#b45309">+${reviewCount - 5} more</p>` : ''}
      </div>`
        : '';

    await this.send({
      to,
      subject,
      html: this.baseLayout(
        theme,
        `Hey ${name} — here’s what’s waiting for you in Architecto today.`,
        `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800;text-align:center" class="text-main">Ready for today’s session? \u{1F525}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hey ${name}, a quick look at your learning plan for today.
        </p>
        ${streakBlock}
        ${scheduledBlock}
        ${reviewsBlock}
        ${this.btn(deepLink, '\u{1F4DA} Open today’s plan', '#6366f1', '#4f46e5')}
        <p style="margin:24px 0 0;font-size:11px;color:#a1a1aa;text-align:center;line-height:1.6" class="text-sub">
          Don’t want these reminders? <a href="${unsubscribeUrl}" style="color:#6366f1;text-decoration:none">Unsubscribe</a> with one click.
        </p>
      `,
      ),
      text: `Hey ${name}! You have ${scheduledCount} scheduled topic${scheduledCount !== 1 ? 's' : ''} and ${reviewCount} review${reviewCount !== 1 ? 's' : ''} waiting. Open: ${deepLink}\n\nUnsubscribe: ${unsubscribeUrl}`,
    });
  }
}
