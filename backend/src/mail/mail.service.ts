import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import {
  baseLayout as renderBaseLayout,
  btn as renderBtn,
  companyHeader as renderCompanyHeader,
  plainLayout as renderPlainLayout,
  EmailTheme,
} from './mail-layout';
import type { BuiltTemplate, PlainTemplate } from './templates/types';
import { otpTemplate } from './templates/otp.template';
import { verificationTemplate } from './templates/verification.template';
import { passwordResetTemplate } from './templates/password-reset.template';
import { welcomeTemplate } from './templates/welcome.template';
import { passwordChangedTemplate } from './templates/password-changed.template';
import {
  interviewCompleteTemplate,
  type InterviewCompleteData,
} from './templates/interview-complete.template';
import {
  analysisCompleteTemplate,
  type AnalysisCompleteData,
} from './templates/analysis-complete.template';
import { teamInviteTemplate } from './templates/team-invite.template';
import { teamMemberJoinedTemplate } from './templates/team-member-joined.template';
import { designSharedTemplate } from './templates/design-shared.template';
import { reviewStatusTemplate } from './templates/review-status.template';
import { commentNotificationTemplate } from './templates/comment-notification.template';
import { subscriptionActivatedTemplate } from './templates/subscription-activated.template';
import { subscriptionRenewedTemplate } from './templates/subscription-renewed.template';
import { subscriptionCancelledTemplate } from './templates/subscription-cancelled.template';
import { creditsGrantedTemplate } from './templates/credits-granted.template';
import { lowCreditsTemplate } from './templates/low-credits.template';
import {
  contactInquiryTemplate,
  type ContactInquiry,
} from './templates/contact-inquiry.template';
import {
  feedbackTemplate,
  type FeedbackPayload,
} from './templates/feedback.template';
import {
  newUserNotificationTemplate,
  type NewUserPayload,
} from './templates/new-user-notification.template';
import { accountLockedTemplate } from './templates/account-locked.template';
import { twoFactorEnabledTemplate } from './templates/two-factor-enabled.template';
import { paymentFailedTemplate } from './templates/payment-failed.template';
import { cancellationConfirmTemplate } from './templates/cancellation-confirm.template';
import { topUpConfirmTemplate } from './templates/top-up-confirm.template';
import { certificateEarnedTemplate } from './templates/certificate-earned.template';
import { achievementUnlockedTemplate } from './templates/achievement-unlocked.template';
import { memberRemovedTemplate } from './templates/member-removed.template';
import { designPublishedTemplate } from './templates/design-published.template';
import { designLikedTemplate } from './templates/design-liked.template';
import { accountDeletedTemplate } from './templates/account-deleted.template';
import { creditsDepletedTemplate } from './templates/credits-depleted.template';
import { contactAutoReplyTemplate } from './templates/contact-auto-reply.template';
import {
  adminNewSubscriptionTemplate,
  type AdminNewSubscriptionUser,
} from './templates/admin-new-subscription.template';
import {
  adminAccountDeletedTemplate,
  type AdminAccountDeletedUser,
} from './templates/admin-account-deleted.template';
import {
  adminPaymentFailedTemplate,
  type AdminPaymentFailedUser,
} from './templates/admin-payment-failed.template';
import { referralSuccessTemplate } from './templates/referral-success.template';
import { newsletterWelcomeTemplate } from './templates/newsletter-welcome.template';
import { screeningInviteTemplate } from './templates/screening-invite.template';
import { screeningPassedTemplate } from './templates/screening-passed.template';
import {
  screeningCompletedNotificationTemplate,
  type ScreeningCompletedData,
} from './templates/screening-completed-notification.template';
import { screeningRejectedTemplate } from './templates/screening-rejected.template';
import {
  learningReminderTemplate,
  type LearningReminderPayload,
} from './templates/learning-reminder.template';
import {
  challengeNudgeTemplate,
  type ChallengeNudgePayload,
} from './templates/challenge-nudge.template';
import {
  activationCheckinTemplate,
  winbackCheckinTemplate,
} from './templates/founder-checkin.template';

interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  /** Overrides the default "Architecto <MAIL_FROM>" sender. */
  from?: string;
  replyTo?: string;
  headers?: Record<string, string>;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;
  private readonly fromEmail: string;
  private readonly fromName: string;
  private readonly contactEmail: string;
  private readonly frontendUrl: string;
  private readonly founderName: string;
  private readonly founderEmail: string | undefined;
  private readonly founderReplyTo: string;
  private readonly year = new Date().getFullYear();

  constructor(private configService: ConfigService) {
    this.fromEmail = this.configService.get<string>(
      'MAIL_FROM',
      'noreply@architecto.com',
    );
    this.fromName = this.configService.get<string>(
      'MAIL_FROM_NAME',
      'Architecto',
    );
    this.contactEmail = this.configService.get<string>(
      'CONTACT_EMAIL',
      'mahmoudabuzeed@architecto.com',
    );
    this.frontendUrl = this.configService.get<string>(
      'FRONTEND_URL',
      'http://localhost:5173',
    );
    // Founder check-in emails go out as a person, not a brand. FOUNDER_EMAIL
    // must live on the verified sending domain (same as MAIL_FROM); when unset
    // we fall back to the default sender and only set Reply-To.
    this.founderName = this.configService.get<string>('FOUNDER_NAME', 'Mahmoud');
    this.founderEmail =
      this.configService.get<string>('FOUNDER_EMAIL') || undefined;
    this.founderReplyTo =
      this.configService.get<string>('FOUNDER_REPLY_TO') ||
      this.founderEmail ||
      this.contactEmail;

    const host = this.configService.get<string>('SMTP_HOST');
    if (host) {
      this.transporter = nodemailer.createTransport({
        host,
        port: Number(this.configService.get<string>('SMTP_PORT', '587')),
        secure:
          this.configService.get<string>('SMTP_SECURE', 'false') === 'true',
        auth: {
          user: this.configService.get<string>('SMTP_USER'),
          pass: this.configService.get<string>('SMTP_PASS'),
        },
      });
      this.logger.log(`Mail transport configured: ${host}`);
    } else {
      this.logger.warn(
        'SMTP_HOST not set -- emails will be logged but not sent',
      );
    }
  }

  /**
   * Never throws. Resolves false when the transport rejected the message, so
   * callers that must not lose a send (founder check-ins) can retry; everyone
   * else ignores the result. Dry mode (no SMTP_HOST) counts as delivered.
   */
  private async send(options: SendMailOptions): Promise<boolean> {
    if (!this.transporter) {
      this.logger.log(
        `[MAIL-DRY] To: ${options.to} | Subject: ${options.subject}`,
      );
      return true;
    }
    try {
      await this.transporter.sendMail({
        from: options.from ?? `"${this.fromName}" <${this.fromEmail}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
        ...(options.text && { text: options.text }),
        ...(options.replyTo && { replyTo: options.replyTo }),
        ...(options.headers && { headers: options.headers }),
      });
      this.logger.log(`Email sent to ${options.to}: ${options.subject}`);
      return true;
    } catch (err) {
      this.logger.error(`Failed to send email to ${options.to}`, err);
      return false;
    }
  }

  // ─── Layout helpers ────────────────────────────────────────────────
  // Implementation lives in `./mail-layout.ts`. These thin wrappers exist
  // so the existing call sites keep their `this.*(...)` shape and so the
  // year + frontendUrl context is supplied from instance state.

  private btn(
    href: string,
    label: string,
    color: string,
    hoverColor: string,
  ): string {
    return renderBtn(href, label, color, hoverColor);
  }

  private baseLayout(
    theme: EmailTheme,
    preheaderText: string,
    body: string,
  ): string {
    return renderBaseLayout(
      { year: this.year, frontendUrl: this.frontendUrl },
      theme,
      preheaderText,
      body,
    );
  }

  /**
   * Render a `BuiltTemplate` through the base layout and dispatch via send().
   * Lets `sendXxxEmail` methods stay 2 lines once the template is extracted
   * to `./templates/<name>.template.ts`.
   */
  private async sendTemplated(
    to: string,
    template: BuiltTemplate,
  ): Promise<void> {
    await this.send({
      to,
      subject: template.subject,
      html: this.baseLayout(template.theme, template.preheader, template.body),
      text: template.text,
    });
  }

  // ─── 0. OTP Verification ──────────────────────────────────────────

  async sendOtpEmail(to: string, name: string, otp: string): Promise<void> {
    await this.sendTemplated(to, otpTemplate(name, otp));
  }

  // ─── 1. Email Verification (Legacy Link) ───────────────────────────

  async sendVerificationEmail(
    to: string,
    name: string,
    token: string,
  ): Promise<void> {
    const link = `${this.frontendUrl}/verify-email?token=${token}`;
    await this.sendTemplated(to, verificationTemplate(name, link));
  }

  // ─── 2. Password Reset ────────────────────────────────────────────

  async sendPasswordResetEmail(
    to: string,
    name: string,
    token: string,
  ): Promise<void> {
    const link = `${this.frontendUrl}/reset-password?token=${token}`;
    await this.sendTemplated(to, passwordResetTemplate(name, link));
  }

  // ─── 3. Welcome Email ─────────────────────────────────────────────

  async sendWelcomeEmail(to: string, name: string): Promise<void> {
    await this.sendTemplated(to, welcomeTemplate(name, this.frontendUrl));
  }

  // ─── 4. Interview Complete ────────────────────────────────────────

  async sendInterviewCompleteEmail(
    to: string,
    name: string,
    data: InterviewCompleteData,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      interviewCompleteTemplate(name, this.frontendUrl, data),
    );
  }

  // ─── 5. Analysis Complete ─────────────────────────────────────────

  async sendAnalysisCompleteEmail(
    to: string,
    name: string,
    data: AnalysisCompleteData,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      analysisCompleteTemplate(name, this.frontendUrl, data),
    );
  }

  // ─── 6. Team Invite ───────────────────────────────────────────────

  async sendTeamInviteEmail(
    to: string,
    name: string,
    teamName: string,
    inviteLink: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      teamInviteTemplate(name, teamName, inviteLink),
    );
  }

  // ─── 7. Team Member Joined ────────────────────────────────────────

  async sendTeamMemberJoinedEmail(
    to: string,
    memberName: string,
    teamName: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      teamMemberJoinedTemplate(memberName, teamName, this.frontendUrl),
    );
  }

  // ─── 8. Design Shared ─────────────────────────────────────────────

  async sendDesignSharedEmail(
    to: string,
    sharerName: string,
    designTitle: string,
    teamName: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      designSharedTemplate(sharerName, designTitle, teamName, this.frontendUrl),
    );
  }

  // ─── 9. Review Status Update ──────────────────────────────────────

  async sendReviewStatusEmail(
    to: string,
    reviewerName: string,
    designTitle: string,
    status: string,
    teamName: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      reviewStatusTemplate(
        reviewerName,
        designTitle,
        status,
        teamName,
        this.frontendUrl,
      ),
    );
  }

  // ─── 10. Comment Notification ─────────────────────────────────────

  async sendCommentNotificationEmail(
    to: string,
    commenterName: string,
    designTitle: string,
    commentPreview: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      commentNotificationTemplate(
        commenterName,
        designTitle,
        commentPreview,
        this.frontendUrl,
      ),
    );
  }

  // ─── 11. Subscription Activated ───────────────────────────────────

  async sendSubscriptionActivatedEmail(
    to: string,
    name: string,
    planName: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      subscriptionActivatedTemplate(name, planName, this.frontendUrl),
    );
  }

  // ─── 12. Subscription Renewed ─────────────────────────────────────

  async sendSubscriptionRenewedEmail(
    to: string,
    name: string,
    planName: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      subscriptionRenewedTemplate(name, planName, this.frontendUrl),
    );
  }

  // ─── 13. Subscription Cancelled ───────────────────────────────────

  async sendSubscriptionCancelledEmail(
    to: string,
    name: string,
    planName: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      subscriptionCancelledTemplate(name, planName, this.frontendUrl),
    );
  }

  // ─── 14a. Credits Granted Notification ──────────────────────────────

  async sendCreditsGrantedEmail(
    to: string,
    name: string,
    amount: number,
    reason: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      creditsGrantedTemplate(name, amount, reason, this.frontendUrl),
    );
  }

  // ─── 14. Low Credits Warning ──────────────────────────────────────

  async sendLowCreditsEmail(
    to: string,
    name: string,
    remainingCredits: number,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      lowCreditsTemplate(name, remainingCredits, this.frontendUrl),
    );
  }

  async sendContactInquiryEmail(inquiry: ContactInquiry) {
    await this.sendTemplated(
      this.contactEmail,
      contactInquiryTemplate(inquiry),
    );
  }

  async sendFeedbackEmail(feedback: FeedbackPayload) {
    await this.sendTemplated(this.contactEmail, feedbackTemplate(feedback));
  }

  async sendNewUserNotificationEmail(user: NewUserPayload) {
    await this.sendTemplated(
      this.contactEmail,
      newUserNotificationTemplate(user, this.frontendUrl),
    );
  }

  /**
   * Ops alert: the AI provider (Anthropic) is unavailable — almost always the
   * account running out of credit or a dead API key. Fired ONCE per outage
   * window from AiService's circuit-breaker so the balance can be topped up
   * before users are affected for long. Sent to CONTACT_EMAIL. Kept as a
   * self-contained email (no shared template) so an alert can never fail to
   * render because of a template change.
   */
  async sendAiOutageAlertEmail(reason: string): Promise<void> {
    const safeReason = (reason || 'Unknown error')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .slice(0, 1000);
    const html = `
      <div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#18181b">
        <h1 style="font-size:20px;margin:0 0 12px">🚨 AI provider unavailable</h1>
        <p style="margin:0 0 12px;line-height:1.5">Architecto's AI calls are failing. Users are now seeing the <em>"AI temporarily unavailable"</em> experience and the circuit-breaker has opened (calls fail fast until the provider recovers).</p>
        <p style="margin:0 0 12px;line-height:1.5"><strong>Most likely cause:</strong> the Anthropic account is out of credit, or <code>ANTHROPIC_API_KEY</code> is dead/expired.</p>
        <p style="margin:0 0 6px;line-height:1.5"><strong>Provider error:</strong></p>
        <pre style="background:#f4f4f5;border:1px solid #e4e4e7;border-radius:8px;padding:12px;white-space:pre-wrap;word-break:break-word;font-size:13px">${safeReason}</pre>
        <p style="margin:12px 0 0;line-height:1.5"><strong>What to do:</strong> top up the balance at <a href="https://console.anthropic.com/settings/billing">console.anthropic.com → Billing</a>, or fix <code>ANTHROPIC_API_KEY</code> in AWS Secrets Manager (<code>architecto/prod</code>) and redeploy. The breaker auto-recovers within ~1 minute of the provider working again.</p>
        <p style="margin:16px 0 0;font-size:12px;color:#71717a">Architecto ops alert — you receive at most one of these per hour while an outage persists.</p>
      </div>`;
    await this.send({
      to: this.contactEmail,
      subject: '🚨 Architecto: AI provider unavailable (out of credit?)',
      html,
      text:
        `AI provider unavailable. Likely the Anthropic account is out of credit or the API key is dead. ` +
        `Provider error: ${(reason || 'Unknown error').slice(0, 1000)}. ` +
        `Top up at console.anthropic.com/settings/billing or fix ANTHROPIC_API_KEY in Secrets Manager; the breaker auto-recovers within ~1 minute.`,
    });
  }

  // ─── Password Changed ──────────────────────────────────────────

  async sendPasswordChangedEmail(to: string, name: string): Promise<void> {
    await this.sendTemplated(
      to,
      passwordChangedTemplate(name, this.frontendUrl),
    );
  }

  // ─── Account Locked ──────────────────────────────────────────

  async sendAccountLockedEmail(to: string, name: string): Promise<void> {
    await this.sendTemplated(to, accountLockedTemplate(name, this.frontendUrl));
  }

  // ─── Two-Factor Enabled ──────────────────────────────────────────

  async sendTwoFactorEnabledEmail(to: string, name: string): Promise<void> {
    await this.sendTemplated(to, twoFactorEnabledTemplate(name));
  }

  // ─── Payment Failed ──────────────────────────────────────────

  async sendPaymentFailedEmail(
    to: string,
    name: string,
    planName: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      paymentFailedTemplate(name, planName, this.frontendUrl),
    );
  }

  // ─── Cancellation Confirmation ──────────────────────────────────────────

  async sendCancellationConfirmEmail(
    to: string,
    name: string,
    planName: string,
    periodEnd: Date,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      cancellationConfirmTemplate(name, planName, periodEnd, this.frontendUrl),
    );
  }

  // ─── Top-Up Confirmation ──────────────────────────────────────────

  async sendTopUpConfirmEmail(
    to: string,
    name: string,
    days: number,
    topUpName: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      topUpConfirmTemplate(name, days, topUpName, this.frontendUrl),
    );
  }

  // ─── Certificate Earned ──────────────────────────────────────────

  async sendCertificateEarnedEmail(
    to: string,
    name: string,
    topicTitle: string,
    category: string,
    certUrl: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      certificateEarnedTemplate(
        name,
        topicTitle,
        category,
        certUrl,
        this.frontendUrl,
      ),
    );
  }

  // ─── Achievement Unlocked ──────────────────────────────────────────

  async sendAchievementUnlockedEmail(
    to: string,
    name: string,
    achievementName: string,
    achievementDescription: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      achievementUnlockedTemplate(
        name,
        achievementName,
        achievementDescription,
        this.frontendUrl,
      ),
    );
  }

  // ─── Member Removed from Team ──────────────────────────────────────────

  async sendMemberRemovedEmail(
    to: string,
    name: string,
    teamName: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      memberRemovedTemplate(name, teamName, this.frontendUrl),
    );
  }

  // ─── Design Published ──────────────────────────────────────────

  async sendDesignPublishedEmail(
    to: string,
    name: string,
    designTitle: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      designPublishedTemplate(name, designTitle, this.frontendUrl),
    );
  }

  // ─── Design Liked ──────────────────────────────────────────

  async sendDesignLikedEmail(
    to: string,
    authorName: string,
    designTitle: string,
    likerName: string,
    likeCount: number,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      designLikedTemplate(
        authorName,
        designTitle,
        likerName,
        likeCount,
        this.frontendUrl,
      ),
    );
  }

  // ─── Account Deleted ──────────────────────────────────────────

  async sendAccountDeletedEmail(to: string, name: string): Promise<void> {
    await this.sendTemplated(
      to,
      accountDeletedTemplate(name, this.frontendUrl),
    );
  }

  // ─── Credits Depleted ──────────────────────────────────────────

  async sendCreditsDepletedEmail(to: string, name: string): Promise<void> {
    await this.sendTemplated(
      to,
      creditsDepletedTemplate(name, this.frontendUrl),
    );
  }

  // ─── Contact Auto-Reply ──────────────────────────────────────────

  async sendContactAutoReplyEmail(to: string, name: string): Promise<void> {
    await this.sendTemplated(
      to,
      contactAutoReplyTemplate(name, this.frontendUrl),
    );
  }

  // ─── Admin: New Subscription ──────────────────────────────────────────

  async sendAdminNewSubscriptionEmail(
    user: AdminNewSubscriptionUser,
    planName: string,
    credits: number,
  ): Promise<void> {
    await this.sendTemplated(
      this.contactEmail,
      adminNewSubscriptionTemplate(user, planName, credits, this.frontendUrl),
    );
  }

  // ─── Admin: Account Deleted ──────────────────────────────────────────

  async sendAdminAccountDeletedEmail(
    user: AdminAccountDeletedUser,
  ): Promise<void> {
    await this.sendTemplated(
      this.contactEmail,
      adminAccountDeletedTemplate(user),
    );
  }

  // ─── Admin: Payment Failed ──────────────────────────────────────────

  async sendAdminPaymentFailedEmail(
    user: AdminPaymentFailedUser,
    planName: string,
  ): Promise<void> {
    await this.sendTemplated(
      this.contactEmail,
      adminPaymentFailedTemplate(user, planName, this.frontendUrl),
    );
  }

  // ─── Referral Success ──────────────────────────────────────────────

  async sendReferralSuccessEmail(
    to: string,
    referrerName: string,
    newUserName: string,
    proDays: number,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      referralSuccessTemplate(
        referrerName,
        newUserName,
        proDays,
        this.frontendUrl,
      ),
    );
  }

  // ─── Newsletter Welcome ────────────────────────────────────────────

  async sendNewsletterWelcomeEmail(
    to: string,
    name: string | null,
    unsubscribeToken: string,
  ): Promise<void> {
    await this.sendTemplated(
      to,
      newsletterWelcomeTemplate(name, unsubscribeToken, this.frontendUrl),
    );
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
    return renderCompanyHeader(companyName, logoUrl);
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
    await this.sendTemplated(
      to,
      screeningInviteTemplate(
        candidateName,
        role,
        interviewLink,
        companyName,
        logoUrl,
        jobDescription,
      ),
    );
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
    await this.sendTemplated(
      to,
      screeningPassedTemplate(
        candidateName,
        role,
        companyName,
        logoUrl,
        customMessage,
      ),
    );
  }

  // ─── 21b. Screening Completed Notification (Team) ──────────────────

  async sendScreeningCompletedNotification(
    to: string | string[],
    data: ScreeningCompletedData,
  ): Promise<void> {
    const recipients = Array.isArray(to) ? to : [to];
    const template = screeningCompletedNotificationTemplate(data);
    for (const recipient of recipients) {
      await this.sendTemplated(recipient, template);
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
    await this.sendTemplated(
      to,
      screeningRejectedTemplate(
        candidateName,
        role,
        companyName,
        logoUrl,
        customMessage,
      ),
    );
  }

  // ─── Daily Learning Reminder ────────────────────────────────────────

  async sendLearningReminderEmail(params: {
    to: string;
    name: string;
    unsubscribeToken: string;
    payload: LearningReminderPayload;
  }): Promise<void> {
    const { to, name, unsubscribeToken, payload } = params;
    await this.sendTemplated(
      to,
      learningReminderTemplate(
        name,
        unsubscribeToken,
        payload,
        this.frontendUrl,
      ),
    );
  }

  // ─── One-time Challenge Nudge (Learn → Design funnel) ───────────────

  async sendChallengeNudgeEmail(params: {
    to: string;
    name: string;
    unsubscribeToken: string;
    payload: ChallengeNudgePayload;
  }): Promise<void> {
    const { to, name, unsubscribeToken, payload } = params;
    await this.sendTemplated(
      to,
      challengeNudgeTemplate(name, unsubscribeToken, payload, this.frontendUrl),
    );
  }

  // ─── Founder check-ins (lifecycle: never started / went quiet) ──────
  // Plain, personal, reply-able — no branded header on purpose. Dispatched by
  // LifecycleService (once per user per cohort, ever); replies land at
  // FOUNDER_REPLY_TO. Both templates live in templates/founder-checkin.template.ts.

  async sendActivationCheckinEmail(params: {
    to: string;
    name: string;
    unsubscribeToken: string;
    daysSinceSignup: number;
  }): Promise<boolean> {
    return this.sendPlain(
      params.to,
      activationCheckinTemplate({
        name: params.name,
        daysSinceSignup: params.daysSinceSignup,
        founderName: this.founderName,
        frontendUrl: this.frontendUrl,
      }),
      params.unsubscribeToken,
    );
  }

  async sendWinbackCheckinEmail(params: {
    to: string;
    name: string;
    unsubscribeToken: string;
    daysQuiet: number;
    sessionCount: number;
  }): Promise<boolean> {
    return this.sendPlain(
      params.to,
      winbackCheckinTemplate({
        name: params.name,
        daysQuiet: params.daysQuiet,
        sessionCount: params.sessionCount,
        founderName: this.founderName,
        frontendUrl: this.frontendUrl,
      }),
      params.unsubscribeToken,
    );
  }

  /** Person-to-person send: plain layout, founder From/Reply-To, List-Unsubscribe. */
  private async sendPlain(
    to: string,
    template: PlainTemplate,
    unsubscribeToken: string,
  ): Promise<boolean> {
    const unsubscribeUrl = `${this.frontendUrl}/unsubscribe?token=${unsubscribeToken}`;
    return this.send({
      to,
      subject: template.subject,
      html: renderPlainLayout(
        { year: this.year, frontendUrl: this.frontendUrl },
        template.bodyHtml,
        unsubscribeUrl,
      ),
      text: `${template.text}\n\nDon't want these emails? Unsubscribe: ${unsubscribeUrl}`,
      from: this.founderEmail
        ? `"${this.founderName}" <${this.founderEmail}>`
        : undefined,
      replyTo: this.founderReplyTo,
      headers: { 'List-Unsubscribe': `<${unsubscribeUrl}>` },
    });
  }
}
