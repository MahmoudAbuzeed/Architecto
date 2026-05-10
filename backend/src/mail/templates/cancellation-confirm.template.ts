import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function cancellationConfirmTemplate(
  name: string,
  planName: string,
  periodEnd: Date,
  frontendUrl: string,
): BuiltTemplate {
  const endDate = periodEnd.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return {
    theme: {
      gradient: 'linear-gradient(135deg,#71717a 0%,#a1a1aa 100%)',
      emoji: '\u{1F44B}',
      title: 'Subscription Cancelled',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#71717a',
    },
    subject: `\u{1F44B} Your ${planName} subscription has been cancelled`,
    preheader: `${name}, your ${planName} subscription has been cancelled.`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Subscription Cancelled</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${name}, your <strong>${planName}</strong> subscription has been cancelled. You'll still have access until <strong>${endDate}</strong>.
        </p>
        <div style="background:#fafafa;border:1px solid #e4e4e7;border-radius:12px;padding:16px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:13px;color:#71717a;font-weight:600">Access until</p>
          <p style="margin:4px 0 0;font-size:24px;font-weight:800;color:#18181b">${endDate}</p>
        </div>
        ${btn(`${frontendUrl}/pricing`, '\u{1F504} View Plans', '#6366f1', '#4f46e5')}
      `,
    text: `Hi ${name}, your ${planName} subscription is cancelled. Access until ${endDate}. Resubscribe: ${frontendUrl}/pricing`,
  };
}
