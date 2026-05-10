import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export interface LearningReminderPayload {
  reviews: { topicSlug: string; title: string }[];
  scheduled: {
    topicSlug: string;
    title: string;
    estimatedMinutes: number;
  }[];
  streak: number;
}

export function learningReminderTemplate(
  name: string,
  unsubscribeToken: string,
  payload: LearningReminderPayload,
  frontendUrl: string,
): BuiltTemplate {
  const reviewCount = payload.reviews.length;
  const scheduledCount = payload.scheduled.length;
  const unsubscribeUrl = `${frontendUrl}/unsubscribe?token=${unsubscribeToken}`;
  const deepLink = `${frontendUrl}/learn/calendar?date=today`;

  const subject =
    scheduledCount > 0 && reviewCount > 0
      ? `\u{1F4DA} ${scheduledCount} lesson${scheduledCount > 1 ? 's' : ''} + ${reviewCount} review${reviewCount > 1 ? 's' : ''} waiting`
      : scheduledCount > 0
        ? `\u{1F4DA} ${scheduledCount} lesson${scheduledCount > 1 ? 's' : ''} planned for today`
        : `\u{1F504} ${reviewCount} review${reviewCount > 1 ? 's' : ''} due today`;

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

  return {
    theme: {
      gradient: 'linear-gradient(135deg,#f97316 0%,#ef4444 50%,#ec4899 100%)',
      emoji: '\u{1F525}',
      title: 'Ready for today’s session?',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#f97316',
    },
    subject,
    preheader: `Hey ${name} — here’s what’s waiting for you in Architecto today.`,
    body: `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800;text-align:center" class="text-main">Ready for today’s session? \u{1F525}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hey ${name}, a quick look at your learning plan for today.
        </p>
        ${streakBlock}
        ${scheduledBlock}
        ${reviewsBlock}
        ${btn(deepLink, '\u{1F4DA} Open today’s plan', '#6366f1', '#4f46e5')}
        <p style="margin:24px 0 0;font-size:11px;color:#a1a1aa;text-align:center;line-height:1.6" class="text-sub">
          Don’t want these reminders? <a href="${unsubscribeUrl}" style="color:#6366f1;text-decoration:none">Unsubscribe</a> with one click.
        </p>
      `,
    text: `Hey ${name}! You have ${scheduledCount} scheduled topic${scheduledCount !== 1 ? 's' : ''} and ${reviewCount} review${reviewCount !== 1 ? 's' : ''} waiting. Open: ${deepLink}\n\nUnsubscribe: ${unsubscribeUrl}`,
  };
}
