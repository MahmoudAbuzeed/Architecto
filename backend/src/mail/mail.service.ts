import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;
  private readonly fromEmail: string;
  private readonly fromName: string;
  private readonly frontendUrl: string;

  constructor(private configService: ConfigService) {
    this.fromEmail = this.configService.get('MAIL_FROM', 'noreply@archeticto.com');
    this.fromName = this.configService.get('MAIL_FROM_NAME', 'Architecto');
    this.frontendUrl = this.configService.get('FRONTEND_URL', 'http://localhost:5173');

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
      this.logger.warn('SMTP_HOST not set -- emails will be logged but not sent');
    }
  }

  private async send(options: SendMailOptions): Promise<void> {
    if (!this.transporter) {
      this.logger.log(`[MAIL-DRY] To: ${options.to} | Subject: ${options.subject}`);
      return;
    }
    try {
      await this.transporter.sendMail({
        from: `"${this.fromName}" <${this.fromEmail}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
      });
      this.logger.log(`Email sent to ${options.to}: ${options.subject}`);
    } catch (err) {
      this.logger.error(`Failed to send email to ${options.to}`, err);
    }
  }

  private wrap(title: string, body: string): string {
    return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body{margin:0;padding:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}
  .container{max-width:560px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.1)}
  .header{background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:24px;text-align:center}
  .header h1{color:#fff;margin:0;font-size:24px;font-weight:700}
  .body{padding:32px 24px}
  .body h2{margin:0 0 16px;font-size:20px;color:#18181b}
  .body p{margin:0 0 16px;color:#52525b;line-height:1.6;font-size:15px}
  .btn{display:inline-block;padding:12px 28px;background:#6366f1;color:#fff!important;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px;margin:8px 0}
  .btn:hover{background:#4f46e5}
  .footer{padding:16px 24px;text-align:center;color:#a1a1aa;font-size:12px;border-top:1px solid #f4f4f5}
  .score-badge{display:inline-block;padding:4px 12px;border-radius:20px;font-weight:700;font-size:18px}
  .score-green{background:#dcfce7;color:#16a34a}
  .score-yellow{background:#fef9c3;color:#ca8a04}
  .score-red{background:#fee2e2;color:#dc2626}
  .dim-row{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f4f4f5}
  .dim-label{color:#52525b;font-size:14px}
  .dim-value{font-weight:600;font-size:14px;color:#18181b}
  .info-box{background:#f4f4f5;border-radius:8px;padding:16px;margin:16px 0}
</style></head>
<body><div class="container">
  <div class="header"><h1>${title}</h1></div>
  <div class="body">${body}</div>
  <div class="footer">
    <p>&copy; ${new Date().getFullYear()} Architecto. All rights reserved.</p>
    <p><a href="${this.frontendUrl}" style="color:#6366f1">architecto.dev</a></p>
  </div>
</div></body></html>`;
  }

  // ─── Email Verification ─────────────────────────────────────────

  async sendVerificationEmail(to: string, name: string, token: string): Promise<void> {
    const link = `${this.frontendUrl}/verify-email?token=${token}`;
    await this.send({
      to,
      subject: 'Verify your email - Architecto',
      html: this.wrap('Architecto', `
        <h2>Welcome, ${name}!</h2>
        <p>Thanks for signing up for Architecto. Please verify your email address to unlock all features.</p>
        <p style="text-align:center"><a class="btn" href="${link}">Verify Email</a></p>
        <p style="font-size:13px;color:#a1a1aa">This link expires in 24 hours. If you didn't create an account, you can ignore this email.</p>
      `),
    });
  }

  // ─── Password Reset ─────────────────────────────────────────────

  async sendPasswordResetEmail(to: string, name: string, token: string): Promise<void> {
    const link = `${this.frontendUrl}/reset-password?token=${token}`;
    await this.send({
      to,
      subject: 'Reset your password - Architecto',
      html: this.wrap('Architecto', `
        <h2>Password Reset</h2>
        <p>Hi ${name}, we received a request to reset your password.</p>
        <p style="text-align:center"><a class="btn" href="${link}">Reset Password</a></p>
        <p style="font-size:13px;color:#a1a1aa">This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.</p>
      `),
    });
  }

  // ─── Welcome Email ──────────────────────────────────────────────

  async sendWelcomeEmail(to: string, name: string): Promise<void> {
    await this.send({
      to,
      subject: 'Welcome to Architecto!',
      html: this.wrap('Welcome to Architecto!', `
        <h2>Hey ${name}, great to have you!</h2>
        <p>You've just joined the platform that helps engineers master system design through AI-powered tools.</p>
        <div class="info-box">
          <p style="margin:0"><strong>Here's what you can do:</strong></p>
          <ul style="margin:8px 0;padding-left:20px;color:#52525b">
            <li>Design system architectures with AI guidance</li>
            <li>Practice mock system design interviews</li>
            <li>Analyze your codebase architecture via CLI</li>
            <li>Learn system design concepts interactively</li>
          </ul>
        </div>
        <p style="text-align:center"><a class="btn" href="${this.frontendUrl}/dashboard">Go to Dashboard</a></p>
        <p>You've been granted <strong>50,000 free credits</strong> to get started. Happy designing!</p>
      `),
    });
  }

  // ─── Interview Completed ────────────────────────────────────────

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
    const scoreClass = data.overallScore >= 7.5 ? 'score-green' : data.overallScore >= 5 ? 'score-yellow' : 'score-red';
    const strengthsHtml = data.strengths.slice(0, 3).map((s) => `<li>${s}</li>`).join('');
    const improvementsHtml = data.improvements.slice(0, 3).map((s) => `<li>${s}</li>`).join('');

    await this.send({
      to,
      subject: `Interview Results: ${data.questionTitle} - ${data.overallScore.toFixed(1)}/10`,
      html: this.wrap('Interview Complete', `
        <h2>${data.questionTitle}</h2>
        <p style="text-align:center"><span class="score-badge ${scoreClass}">${data.overallScore.toFixed(1)}/10</span></p>
        <p>Great effort, ${name}! Here's a quick summary:</p>
        ${data.strengths.length ? `<p><strong>Strengths:</strong></p><ul style="color:#16a34a">${strengthsHtml}</ul>` : ''}
        ${data.improvements.length ? `<p><strong>Areas to improve:</strong></p><ul style="color:#ca8a04">${improvementsHtml}</ul>` : ''}
        <p style="text-align:center"><a class="btn" href="${this.frontendUrl}/interview/results/${data.sessionId}">View Full Results</a></p>
      `),
    });
  }

  // ─── Analysis Completed ─────────────────────────────────────────

  async sendAnalysisCompleteEmail(
    to: string,
    name: string,
    data: {
      projectName: string;
      overallScore: number | null;
      reportId: string;
    },
  ): Promise<void> {
    const scoreText = data.overallScore !== null ? `${data.overallScore.toFixed(1)}/10` : 'N/A';
    const scoreClass = (data.overallScore ?? 0) >= 7.5 ? 'score-green' : (data.overallScore ?? 0) >= 5 ? 'score-yellow' : 'score-red';

    await this.send({
      to,
      subject: `Analysis Complete: ${data.projectName} - ${scoreText}`,
      html: this.wrap('Analysis Complete', `
        <h2>${data.projectName}</h2>
        <p style="text-align:center"><span class="score-badge ${scoreClass}">${scoreText}</span></p>
        <p>Hi ${name}, your architecture analysis is ready. View the full report for detailed scores, findings, and recommendations.</p>
        <p style="text-align:center"><a class="btn" href="${this.frontendUrl}/analyze/${data.reportId}">View Report</a></p>
      `),
    });
  }

  // ─── Team Notifications ─────────────────────────────────────────

  async sendTeamInviteEmail(to: string, name: string, teamName: string, inviteLink: string): Promise<void> {
    await this.send({
      to,
      subject: `You've been invited to join "${teamName}" on Architecto`,
      html: this.wrap('Team Invite', `
        <h2>Join ${teamName}</h2>
        <p>Hi ${name}, you've been invited to join the team <strong>${teamName}</strong> on Architecto.</p>
        <p style="text-align:center"><a class="btn" href="${inviteLink}">Accept Invite</a></p>
      `),
    });
  }

  async sendTeamMemberJoinedEmail(to: string, memberName: string, teamName: string): Promise<void> {
    await this.send({
      to,
      subject: `${memberName} joined "${teamName}"`,
      html: this.wrap('New Team Member', `
        <h2>New Team Member</h2>
        <p><strong>${memberName}</strong> has joined your team <strong>${teamName}</strong>.</p>
        <p style="text-align:center"><a class="btn" href="${this.frontendUrl}/teams">View Team</a></p>
      `),
    });
  }

  async sendDesignSharedEmail(to: string, sharerName: string, designTitle: string, teamName: string): Promise<void> {
    await this.send({
      to,
      subject: `New design shared: "${designTitle}" in ${teamName}`,
      html: this.wrap('Design Shared', `
        <h2>${designTitle}</h2>
        <p><strong>${sharerName}</strong> shared a design in <strong>${teamName}</strong>.</p>
        <p style="text-align:center"><a class="btn" href="${this.frontendUrl}/teams">View Design</a></p>
      `),
    });
  }

  async sendReviewStatusEmail(
    to: string,
    reviewerName: string,
    designTitle: string,
    status: string,
    teamName: string,
  ): Promise<void> {
    const statusLabel = status.replace(/_/g, ' ').toLowerCase();
    await this.send({
      to,
      subject: `Design ${statusLabel}: "${designTitle}" in ${teamName}`,
      html: this.wrap('Review Update', `
        <h2>${designTitle}</h2>
        <p><strong>${reviewerName}</strong> marked this design as <strong>${statusLabel}</strong> in <strong>${teamName}</strong>.</p>
        <p style="text-align:center"><a class="btn" href="${this.frontendUrl}/teams">View Details</a></p>
      `),
    });
  }

  async sendCommentNotificationEmail(
    to: string,
    commenterName: string,
    designTitle: string,
    commentPreview: string,
  ): Promise<void> {
    await this.send({
      to,
      subject: `New comment on "${designTitle}"`,
      html: this.wrap('New Comment', `
        <h2>${designTitle}</h2>
        <p><strong>${commenterName}</strong> commented:</p>
        <div class="info-box"><p style="margin:0;font-style:italic;color:#52525b">"${commentPreview.substring(0, 200)}${commentPreview.length > 200 ? '...' : ''}"</p></div>
        <p style="text-align:center"><a class="btn" href="${this.frontendUrl}/teams">View Comment</a></p>
      `),
    });
  }

  // ─── Subscription Notifications ─────────────────────────────────

  async sendSubscriptionActivatedEmail(to: string, name: string, planName: string): Promise<void> {
    await this.send({
      to,
      subject: `Your ${planName} plan is active - Architecto`,
      html: this.wrap('Subscription Activated', `
        <h2>You're on the ${planName} plan!</h2>
        <p>Hi ${name}, your subscription is now active. You have access to all ${planName} features and your credits have been allocated.</p>
        <p style="text-align:center"><a class="btn" href="${this.frontendUrl}/dashboard">Start Designing</a></p>
      `),
    });
  }

  async sendSubscriptionRenewedEmail(to: string, name: string, planName: string, credits: number): Promise<void> {
    const formatted = credits >= 1_000_000 ? `${(credits / 1_000_000).toFixed(1)}M` : `${(credits / 1_000).toFixed(0)}K`;
    await this.send({
      to,
      subject: `Monthly credits refreshed - ${formatted} credits added`,
      html: this.wrap('Credits Refreshed', `
        <h2>Credits Refreshed</h2>
        <p>Hi ${name}, your ${planName} credits have been reset for this billing period. You now have <strong>${formatted} credits</strong>.</p>
        <p style="text-align:center"><a class="btn" href="${this.frontendUrl}/dashboard">Continue Designing</a></p>
      `),
    });
  }

  async sendSubscriptionCancelledEmail(to: string, name: string, planName: string): Promise<void> {
    await this.send({
      to,
      subject: `Your ${planName} subscription has ended - Architecto`,
      html: this.wrap('Subscription Ended', `
        <h2>We're sorry to see you go</h2>
        <p>Hi ${name}, your ${planName} subscription has been cancelled. You'll continue to have access to the free tier features.</p>
        <p>If you change your mind, you can resubscribe anytime.</p>
        <p style="text-align:center"><a class="btn" href="${this.frontendUrl}/pricing">View Plans</a></p>
      `),
    });
  }

  // ─── Credit Warnings ────────────────────────────────────────────

  async sendLowCreditsEmail(to: string, name: string, remainingCredits: number): Promise<void> {
    const formatted = remainingCredits >= 1_000 ? `${(remainingCredits / 1_000).toFixed(0)}K` : String(remainingCredits);
    await this.send({
      to,
      subject: 'Low credits warning - Architecto',
      html: this.wrap('Low Credits', `
        <h2>Running low on credits</h2>
        <p>Hi ${name}, you have <strong>${formatted} credits</strong> remaining. You may run out soon if you continue using AI features.</p>
        <p style="text-align:center"><a class="btn" href="${this.frontendUrl}/pricing">Top Up or Upgrade</a></p>
      `),
    });
  }
}
