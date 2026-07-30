import { otpTemplate } from './otp.template';
import { verificationTemplate } from './verification.template';
import { passwordResetTemplate } from './password-reset.template';
import { welcomeTemplate } from './welcome.template';
import { passwordChangedTemplate } from './password-changed.template';
import { interviewCompleteTemplate } from './interview-complete.template';
import { analysisCompleteTemplate } from './analysis-complete.template';
import { teamInviteTemplate } from './team-invite.template';
import { teamMemberJoinedTemplate } from './team-member-joined.template';
import { designSharedTemplate } from './design-shared.template';
import { reviewStatusTemplate } from './review-status.template';
import { commentNotificationTemplate } from './comment-notification.template';
import { subscriptionActivatedTemplate } from './subscription-activated.template';
import { subscriptionRenewedTemplate } from './subscription-renewed.template';
import { subscriptionCancelledTemplate } from './subscription-cancelled.template';
import { creditsGrantedTemplate } from './credits-granted.template';
import { lowCreditsTemplate } from './low-credits.template';
import { contactInquiryTemplate } from './contact-inquiry.template';
import { feedbackTemplate } from './feedback.template';
import { newUserNotificationTemplate } from './new-user-notification.template';
import { accountLockedTemplate } from './account-locked.template';
import { twoFactorEnabledTemplate } from './two-factor-enabled.template';
import { paymentFailedTemplate } from './payment-failed.template';
import { cancellationConfirmTemplate } from './cancellation-confirm.template';
import { topUpConfirmTemplate } from './top-up-confirm.template';
import { certificateEarnedTemplate } from './certificate-earned.template';
import { achievementUnlockedTemplate } from './achievement-unlocked.template';
import { memberRemovedTemplate } from './member-removed.template';
import { designPublishedTemplate } from './design-published.template';
import { designLikedTemplate } from './design-liked.template';
import { accountDeletedTemplate } from './account-deleted.template';
import { creditsDepletedTemplate } from './credits-depleted.template';
import { contactAutoReplyTemplate } from './contact-auto-reply.template';
import { adminNewSubscriptionTemplate } from './admin-new-subscription.template';
import { adminAccountDeletedTemplate } from './admin-account-deleted.template';
import { adminPaymentFailedTemplate } from './admin-payment-failed.template';
import { referralSuccessTemplate } from './referral-success.template';
import { newsletterWelcomeTemplate } from './newsletter-welcome.template';
import { screeningInviteTemplate } from './screening-invite.template';
import { screeningPassedTemplate } from './screening-passed.template';
import { screeningCompletedNotificationTemplate } from './screening-completed-notification.template';
import { screeningRejectedTemplate } from './screening-rejected.template';
import { learningReminderTemplate } from './learning-reminder.template';
import type { BuiltTemplate } from './types';

describe('Email templates', () => {
  describe('otpTemplate', () => {
    it('embeds the otp code and recipient name', () => {
      const t = otpTemplate('Alice', '123456');
      expect(t.body).toContain('123456');
      expect(t.body).toContain('Alice');
      expect(t.text).toContain('123456');
    });
  });

  describe('verificationTemplate', () => {
    it('embeds the verification link', () => {
      const t = verificationTemplate('Bob', 'https://x/verify?token=abc');
      expect(t.body).toContain('https://x/verify?token=abc');
      expect(t.text).toContain('https://x/verify?token=abc');
      expect(t.body).toContain('Bob');
    });
  });

  describe('passwordResetTemplate', () => {
    it('embeds the reset link and warns about expiry', () => {
      const t = passwordResetTemplate('Carol', 'https://x/reset?token=xyz');
      expect(t.body).toContain('https://x/reset?token=xyz');
      expect(t.body).toContain('1 hour');
      expect(t.text).toContain('Carol');
    });
  });

  describe('welcomeTemplate', () => {
    it('routes the CTA to the dashboard on the configured frontend', () => {
      const t = welcomeTemplate('Dave', 'https://app.example.com');
      expect(t.body).toContain('https://app.example.com/dashboard');
      expect(t.text).toContain('https://app.example.com/dashboard');
      expect(t.body).toContain('Free to start');
    });
  });

  describe('passwordChangedTemplate', () => {
    it('points the CTA at /forgot-password for self-rescue', () => {
      const t = passwordChangedTemplate('Eve', 'https://app.example.com');
      expect(t.body).toContain('https://app.example.com/forgot-password');
      expect(t.text).toContain('Eve');
    });
  });

  describe('interviewCompleteTemplate', () => {
    it('shows trophy and 7.5+ score message for great performance', () => {
      const t = interviewCompleteTemplate('Alice', 'https://x', {
        questionTitle: 'Design Twitter',
        overallScore: 8.5,
        strengths: ['great DB design'],
        improvements: ['scaling'],
        sessionId: 'sess-1',
      });
      expect(t.subject).toContain('8.5/10');
      expect(t.body).toContain('Crushed it');
      expect(t.body).toContain('great DB design');
      expect(t.body).toContain('https://x/interview/results/sess-1');
    });

    it('shows different message for sub-5 score', () => {
      const t = interviewCompleteTemplate('Alice', 'https://x', {
        questionTitle: 'Design X',
        overallScore: 3,
        strengths: [],
        improvements: [],
        sessionId: 'sess-1',
      });
      expect(t.body).toContain('Great learning experience');
    });
  });

  describe('analysisCompleteTemplate', () => {
    it('handles null overallScore', () => {
      const t = analysisCompleteTemplate('Alice', 'https://x', {
        projectName: 'My App',
        overallScore: null,
        reportId: 'rep-1',
      });
      expect(t.body).toContain('N/A');
      expect(t.body).toContain('https://x/analyze/rep-1');
    });
  });

  describe('teamInviteTemplate', () => {
    it('uses the provided invite link verbatim', () => {
      const t = teamInviteTemplate('Bob', 'Cool Team', 'https://x/invite/abc');
      expect(t.body).toContain('https://x/invite/abc');
      expect(t.body).toContain('Cool Team');
    });
  });

  describe('teamMemberJoinedTemplate', () => {
    it('renders avatar initial', () => {
      const t = teamMemberJoinedTemplate('alice', 'My Team', 'https://x');
      expect(t.body).toContain('A'); // uppercased initial
      expect(t.body).toContain('My Team');
    });
  });

  describe('designSharedTemplate', () => {
    it('includes sharer, design title and team in body', () => {
      const t = designSharedTemplate('Bob', 'My Design', 'Team', 'https://x');
      expect(t.body).toContain('Bob');
      expect(t.body).toContain('My Design');
      expect(t.body).toContain('Team');
    });
  });

  describe('reviewStatusTemplate', () => {
    it('uses approved emoji for APPROVED status', () => {
      const t = reviewStatusTemplate('R', 'D', 'APPROVED', 'T', 'https://x');
      expect(t.subject).toContain('approved');
      expect(t.body).toContain('\u{2705}');
    });

    it('uses pencil emoji for CHANGES_REQUESTED', () => {
      const t = reviewStatusTemplate(
        'R',
        'D',
        'CHANGES_REQUESTED',
        'T',
        'https://x',
      );
      expect(t.body).toContain('\u{1F4DD}');
    });
  });

  describe('commentNotificationTemplate', () => {
    it('truncates comment preview at 200 chars', () => {
      const long = 'x'.repeat(250);
      const t = commentNotificationTemplate(
        'Alice',
        'Design',
        long,
        'https://x',
      );
      expect(t.body).toContain('...');
      expect(t.body).toContain('xxxxxxxxxx'.repeat(20)); // 200 x's are present
    });
  });

  describe('subscriptionActivatedTemplate', () => {
    it('embeds plan name in subject + body', () => {
      const t = subscriptionActivatedTemplate('Alice', 'PRO', 'https://x');
      expect(t.subject).toContain('PRO');
      expect(t.body).toContain('PRO');
    });
  });

  describe('subscriptionRenewedTemplate', () => {
    it('confirms renewal with unlimited framing and no credit numbers', () => {
      const t = subscriptionRenewedTemplate('A', 'PRO+', 'https://x');
      expect(t.subject).toContain('PRO+');
      expect(t.subject.toLowerCase()).toContain('unlimited');
      expect(t.body).toContain('PRO+');
      expect(t.body.toLowerCase()).toContain('unlimited');
      // No leftover old credit-refresh framing.
      expect(t.body.toLowerCase()).not.toContain('credit');
      expect(t.subject.toLowerCase()).not.toContain('credit');
    });
  });

  describe('subscriptionCancelledTemplate', () => {
    it('reassures the user can resubscribe', () => {
      const t = subscriptionCancelledTemplate('A', 'PRO', 'https://x');
      expect(t.body).toContain('https://x/pricing');
      expect(t.body).toContain('resubscribe');
    });
  });

  describe('creditsGrantedTemplate', () => {
    it('shows formatted amount with + prefix', () => {
      const t = creditsGrantedTemplate('A', 50_000, 'birthday', 'https://x');
      expect(t.body).toContain('+50K');
      expect(t.body).toContain('birthday');
    });
  });

  describe('lowCreditsTemplate', () => {
    it('uses red theme for very-low (<2k) and orange for low', () => {
      const veryLow = lowCreditsTemplate('A', 1000, 'https://x');
      const low = lowCreditsTemplate('A', 5000, 'https://x');
      expect(veryLow.theme.btnColor).toBe('#dc2626');
      expect(low.theme.btnColor).toBe('#d97706');
    });
  });

  describe('contactInquiryTemplate', () => {
    it('embeds inquiry id in body', () => {
      const t = contactInquiryTemplate({
        id: 'inq-1',
        name: 'Bob',
        email: 'b@x.com',
        message: 'hi',
        createdAt: new Date('2026-01-01'),
      });
      expect(t.body).toContain('inq-1');
      expect(t.body).toContain('b@x.com');
    });
  });

  describe('feedbackTemplate', () => {
    it('uses bug emoji and color for bug_report', () => {
      const t = feedbackTemplate({
        id: 'fb-1',
        name: 'B',
        email: 'b@x.com',
        type: 'bug_report',
        message: 'broken',
        createdAt: new Date(),
      });
      expect(t.theme.emoji).toBe('🐛');
      expect(t.body).toContain('Bug Report');
    });

    it('falls back to "other" for unknown types', () => {
      const t = feedbackTemplate({
        id: 'fb-1',
        name: 'B',
        email: 'b@x.com',
        type: 'mystery',
        message: 'hmm',
        createdAt: new Date(),
      });
      expect(t.body).toContain('Other');
    });
  });

  describe('newUserNotificationTemplate', () => {
    it('shows google badge for google method', () => {
      const t = newUserNotificationTemplate(
        { name: 'B', email: 'b@x', method: 'google' },
        'https://x',
      );
      expect(t.body).toContain('Google OAuth');
    });

    it('shows email badge for non-google method', () => {
      const t = newUserNotificationTemplate(
        { name: 'B', email: 'b@x', method: 'email' },
        'https://x',
      );
      expect(t.body).toContain('Email');
    });
  });

  describe('accountLockedTemplate', () => {
    it('points to forgot-password and mentions 15 min', () => {
      const t = accountLockedTemplate('A', 'https://x');
      expect(t.body).toContain('15 minutes');
      expect(t.body).toContain('https://x/forgot-password');
    });
  });

  describe('twoFactorEnabledTemplate', () => {
    it('confirms 2FA is active', () => {
      const t = twoFactorEnabledTemplate('A');
      expect(t.body).toContain('2FA');
    });
  });

  describe('paymentFailedTemplate', () => {
    it('routes user to subscription page', () => {
      const t = paymentFailedTemplate('A', 'PRO', 'https://x');
      expect(t.body).toContain('https://x/subscription');
    });
  });

  describe('cancellationConfirmTemplate', () => {
    it('formats period-end in human style', () => {
      const t = cancellationConfirmTemplate(
        'A',
        'PRO',
        new Date('2026-12-25'),
        'https://x',
      );
      expect(t.body).toContain('December');
      expect(t.body).toContain('2026');
    });
  });

  describe('topUpConfirmTemplate', () => {
    it('shows the day-pass duration with the pass name', () => {
      const t = topUpConfirmTemplate('A', 7, '7-Day Pass', 'https://x');
      expect(t.body).toContain('7 days');
      expect(t.body).toContain('7-Day Pass');
    });

    it('uses a singular day label for a 1-day pass', () => {
      const t = topUpConfirmTemplate('A', 1, '1-Day Pass', 'https://x');
      expect(t.body).toContain('1 day');
      expect(t.body).not.toContain('1 days');
    });
  });

  describe('certificateEarnedTemplate', () => {
    it('uses certUrl when provided', () => {
      const t = certificateEarnedTemplate(
        'A',
        'React',
        'FRONTEND',
        'https://cert/abc',
        'https://x',
      );
      expect(t.body).toContain('https://cert/abc');
    });

    it('falls back to /profile when certUrl empty', () => {
      const t = certificateEarnedTemplate(
        'A',
        'React',
        'FRONTEND',
        '',
        'https://x',
      );
      expect(t.body).toContain('https://x/profile');
    });
  });

  describe('achievementUnlockedTemplate', () => {
    it('shows the achievement name + description', () => {
      const t = achievementUnlockedTemplate(
        'A',
        'First Steps',
        'Solved 1 challenge',
        'https://x',
      );
      expect(t.body).toContain('First Steps');
      expect(t.body).toContain('Solved 1 challenge');
    });
  });

  describe('memberRemovedTemplate', () => {
    it('mentions team name', () => {
      const t = memberRemovedTemplate('A', 'Old Team', 'https://x');
      expect(t.body).toContain('Old Team');
    });
  });

  describe('designPublishedTemplate', () => {
    it('routes to gallery', () => {
      const t = designPublishedTemplate('A', 'D', 'https://x');
      expect(t.body).toContain('https://x/gallery');
    });
  });

  describe('designLikedTemplate', () => {
    it('uses singular "like" for one like', () => {
      const t = designLikedTemplate('A', 'D', 'L', 1, 'https://x');
      expect(t.body).toContain('1</strong> like');
      expect(t.body).not.toContain('1</strong> likes');
    });

    it('uses plural for >1', () => {
      const t = designLikedTemplate('A', 'D', 'L', 5, 'https://x');
      expect(t.body).toContain('5</strong> likes');
    });
  });

  describe('accountDeletedTemplate', () => {
    it('points to /register so they can come back', () => {
      const t = accountDeletedTemplate('A', 'https://x');
      expect(t.body).toContain('https://x/register');
    });
  });

  describe('creditsDepletedTemplate', () => {
    it('shows zero credits and pricing CTA', () => {
      const t = creditsDepletedTemplate('A', 'https://x');
      expect(t.body).toContain('https://x/pricing');
    });
  });

  describe('contactAutoReplyTemplate', () => {
    it('reassures within 24h response', () => {
      const t = contactAutoReplyTemplate('A', 'https://x');
      expect(t.body).toContain('24 hours');
    });
  });

  describe('adminNewSubscriptionTemplate', () => {
    it('shows formatted credits', () => {
      const t = adminNewSubscriptionTemplate(
        { name: 'A', email: 'a@x' },
        'PRO',
        500_000,
        'https://x',
      );
      expect(t.body).toContain('500K');
    });
  });

  describe('adminAccountDeletedTemplate', () => {
    it('embeds user email', () => {
      const t = adminAccountDeletedTemplate({ name: 'A', email: 'a@x' });
      expect(t.body).toContain('a@x');
    });
  });

  describe('adminPaymentFailedTemplate', () => {
    it('marks subscription PAST DUE', () => {
      const t = adminPaymentFailedTemplate(
        { name: 'A', email: 'a@x' },
        'PRO',
        'https://x',
      );
      expect(t.body).toContain('PAST DUE');
    });
  });

  describe('referralSuccessTemplate', () => {
    it('promises the granted days of Pro', () => {
      const t = referralSuccessTemplate('A', 'B', 7, 'https://x');
      expect(t.body).toContain('7 days of Pro');
      expect(t.subject).toContain('7 days of Pro');
    });

    it('pluralizes a single day', () => {
      const t = referralSuccessTemplate('A', 'B', 1, 'https://x');
      expect(t.body).toContain('1 day of Pro');
    });
  });

  describe('newsletterWelcomeTemplate', () => {
    it('handles null name with generic greeting', () => {
      const t = newsletterWelcomeTemplate(null, 'token-x', 'https://x');
      expect(t.body).toContain('Hey there!');
      expect(t.body).toContain('token-x');
    });

    it('greets by name when provided', () => {
      const t = newsletterWelcomeTemplate('Alice', 'tok', 'https://x');
      expect(t.body).toContain('Hey Alice!');
    });
  });

  describe('screeningInviteTemplate', () => {
    it('extracts About-the-role section as teaser', () => {
      const jd =
        '## About the role\n\nBuild great systems.\n\n## Requirements\nReact';
      const t = screeningInviteTemplate(
        'Alice',
        'Engineer',
        'https://i/abc',
        'Co',
        null,
        jd,
      );
      expect(t.body).toContain('Build great systems');
      expect(t.body).not.toContain('Requirements');
    });

    it('falls back to "our team" without companyName', () => {
      const t = screeningInviteTemplate('A', 'R', 'https://i', null);
      expect(t.subject).toContain('our team');
    });
  });

  describe('screeningPassedTemplate', () => {
    it('renders custom message when provided', () => {
      const t = screeningPassedTemplate('A', 'R', 'Co', null, 'See you Friday');
      expect(t.body).toContain('See you Friday');
    });
  });

  describe('screeningCompletedNotificationTemplate', () => {
    it('shows candidate details + dashboard link', () => {
      const t = screeningCompletedNotificationTemplate({
        candidateName: 'A',
        candidateEmail: 'a@x',
        role: 'Eng',
        industry: 'tech',
        dashboardUrl: 'https://x/dash',
      });
      expect(t.body).toContain('https://x/dash');
      expect(t.body).toContain('a@x');
    });
  });

  describe('screeningRejectedTemplate', () => {
    it('avoids harsh language and offers encouragement', () => {
      const t = screeningRejectedTemplate('A', 'R', 'Co');
      expect(t.body).toContain('apply again');
    });
  });

  describe('learningReminderTemplate', () => {
    it('shows streak block when streak > 0', () => {
      const t = learningReminderTemplate(
        'A',
        'tok',
        {
          reviews: [],
          scheduled: [],
          streak: 7,
        },
        'https://x',
      );
      expect(t.body).toContain('7-day streak');
    });

    it('omits streak block when streak is 0', () => {
      const t = learningReminderTemplate(
        'A',
        'tok',
        {
          reviews: [],
          scheduled: [],
          streak: 0,
        },
        'https://x',
      );
      expect(t.body).not.toContain('-day streak');
    });

    it('uses combined subject when both lessons + reviews exist', () => {
      const t = learningReminderTemplate(
        'A',
        'tok',
        {
          reviews: [{ topicSlug: 'x', title: 'X' }],
          scheduled: [{ topicSlug: 'y', title: 'Y', estimatedMinutes: 10 }],
          streak: 0,
        },
        'https://x',
      );
      expect(t.subject).toContain('lesson');
      expect(t.subject).toContain('review');
    });
  });

  it('every template defines all required fields', () => {
    const samples: BuiltTemplate[] = [
      otpTemplate('x', '111111'),
      verificationTemplate('x', 'https://y'),
      passwordResetTemplate('x', 'https://y'),
      welcomeTemplate('x', 'https://y'),
      passwordChangedTemplate('x', 'https://y'),
      interviewCompleteTemplate('x', 'https://y', {
        questionTitle: 'q',
        overallScore: 5,
        strengths: [],
        improvements: [],
        sessionId: 's',
      }),
      analysisCompleteTemplate('x', 'https://y', {
        projectName: 'p',
        overallScore: 5,
        reportId: 'r',
      }),
      teamInviteTemplate('x', 't', 'https://y'),
      teamMemberJoinedTemplate('x', 't', 'https://y'),
      designSharedTemplate('a', 'b', 'c', 'https://y'),
      reviewStatusTemplate('a', 'b', 'APPROVED', 'c', 'https://y'),
      commentNotificationTemplate('a', 'b', 'c', 'https://y'),
      subscriptionActivatedTemplate('a', 'PRO', 'https://y'),
      subscriptionRenewedTemplate('a', 'PRO', 'https://y'),
      subscriptionCancelledTemplate('a', 'PRO', 'https://y'),
      creditsGrantedTemplate('a', 1000, 'reason', 'https://y'),
      lowCreditsTemplate('a', 100, 'https://y'),
      contactInquiryTemplate({
        id: 'i',
        name: 'a',
        email: 'a@x',
        message: 'm',
        createdAt: new Date(),
      }),
      feedbackTemplate({
        id: 'f',
        name: 'a',
        email: 'a@x',
        type: 'feedback',
        message: 'm',
        createdAt: new Date(),
      }),
      newUserNotificationTemplate(
        { name: 'a', email: 'a@x', method: 'email' },
        'https://y',
      ),
      accountLockedTemplate('a', 'https://y'),
      twoFactorEnabledTemplate('a'),
      paymentFailedTemplate('a', 'PRO', 'https://y'),
      cancellationConfirmTemplate('a', 'PRO', new Date(), 'https://y'),
      topUpConfirmTemplate('a', 1000, 't', 'https://y'),
      certificateEarnedTemplate('a', 't', 'c', 'u', 'https://y'),
      achievementUnlockedTemplate('a', 'n', 'd', 'https://y'),
      memberRemovedTemplate('a', 't', 'https://y'),
      designPublishedTemplate('a', 'd', 'https://y'),
      designLikedTemplate('a', 'd', 'l', 1, 'https://y'),
      accountDeletedTemplate('a', 'https://y'),
      creditsDepletedTemplate('a', 'https://y'),
      contactAutoReplyTemplate('a', 'https://y'),
      adminNewSubscriptionTemplate(
        { name: 'a', email: 'a@x' },
        'PRO',
        100_000,
        'https://y',
      ),
      adminAccountDeletedTemplate({ name: 'a', email: 'a@x' }),
      adminPaymentFailedTemplate(
        { name: 'a', email: 'a@x' },
        'PRO',
        'https://y',
      ),
      referralSuccessTemplate('a', 'b', 7, 'https://y'),
      newsletterWelcomeTemplate('a', 'tok', 'https://y'),
      screeningInviteTemplate('a', 'r', 'https://y'),
      screeningPassedTemplate('a', 'r'),
      screeningCompletedNotificationTemplate({
        candidateName: 'a',
        candidateEmail: 'a@x',
        role: 'r',
        industry: 'i',
        dashboardUrl: 'https://y',
      }),
      screeningRejectedTemplate('a', 'r'),
      learningReminderTemplate(
        'a',
        'tok',
        { reviews: [], scheduled: [], streak: 0 },
        'https://y',
      ),
    ];
    expect(samples.length).toBe(43);
    for (const t of samples) {
      expect(t.theme).toBeDefined();
      expect(t.subject.length).toBeGreaterThan(0);
      expect(t.preheader.length).toBeGreaterThan(0);
      expect(t.body.length).toBeGreaterThan(0);
      expect(t.text.length).toBeGreaterThan(0);
    }
  });
});
