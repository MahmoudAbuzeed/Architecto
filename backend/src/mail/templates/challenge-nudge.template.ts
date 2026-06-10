import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export interface ChallengeNudgePayload {
  topicTitle: string;
  challengeTitle: string;
  rubricCount: number;
}

/**
 * One-time nudge for users who completed a learn topic but never built its
 * matched design challenge — the moment the product's differentiator
 * (build + get graded) would otherwise go unfelt.
 */
export function challengeNudgeTemplate(
  name: string,
  unsubscribeToken: string,
  payload: ChallengeNudgePayload,
  frontendUrl: string,
): BuiltTemplate {
  const unsubscribeUrl = `${frontendUrl}/unsubscribe?token=${unsubscribeToken}`;
  // /design hosts the challenge browser
  const deepLink = `${frontendUrl}/design`;

  return {
    theme: {
      gradient: 'linear-gradient(135deg,#3b82f6 0%,#8b5cf6 50%,#6366f1 100%)',
      emoji: '\u{1F3D7}\u{FE0F}',
      title: 'Your challenge is waiting',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#3b82f6',
    },
    subject: `\u{1F3D7}\u{FE0F} You learned ${payload.topicTitle} — now build it`,
    preheader: `Hey ${name} — the "${payload.challengeTitle}" challenge unlocked when you finished ${payload.topicTitle}.`,
    body: `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800;text-align:center" class="text-main">Knowing it isn't building it \u{1F3D7}\u{FE0F}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hey ${name}, you finished <strong>${payload.topicTitle}</strong> — nice.
          But the part that makes it stick (and the part nowhere else has) is still waiting:
        </p>
        <div style="background:linear-gradient(135deg,#eff6ff,#e0e7ff);border:1px solid #c7d2fe;border-radius:14px;padding:18px 20px;margin:0 0 20px">
          <p style="margin:0 0 6px;font-size:11px;font-weight:800;color:#4338ca;text-transform:uppercase;letter-spacing:1px">\u{1F3AF} Your matched challenge</p>
          <p style="margin:0;font-size:16px;font-weight:700;color:#312e81">${payload.challengeTitle}</p>
          <p style="margin:6px 0 0;font-size:13px;color:#4f46e5">
            Design it with an AI partner, get graded on ${payload.rubricCount} concrete requirements,
            then compare your design with how the best do it.
          </p>
        </div>
        ${btn(deepLink, '\u{1F680} Build it now', '#6366f1', '#4f46e5')}
        <p style="margin:24px 0 0;font-size:11px;color:#a1a1aa;text-align:center;line-height:1.6" class="text-sub">
          This is a one-time nudge — we won't email you about this again.
          <a href="${unsubscribeUrl}" style="color:#6366f1;text-decoration:none">Unsubscribe</a> from all reminders.
        </p>
      `,
    text: `Hey ${name}! You finished "${payload.topicTitle}" but haven't built its matched challenge yet: "${payload.challengeTitle}". Design it, get graded on ${payload.rubricCount} requirements, and compare with the reference architecture: ${deepLink}\n\nThis is a one-time nudge. Unsubscribe: ${unsubscribeUrl}`,
  };
}
