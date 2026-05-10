import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export interface AdminPaymentFailedUser {
  name: string;
  email: string;
}

export function adminPaymentFailedTemplate(
  user: AdminPaymentFailedUser,
  planName: string,
  frontendUrl: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#dc2626 0%,#ef4444 50%,#f87171 100%)',
      emoji: '\u{26A0}\u{FE0F}',
      title: 'Payment Failed',
      btnColor: '#dc2626',
      btnHover: '#b91c1c',
      accentColor: '#dc2626',
    },
    subject: `\u{26A0}\u{FE0F} Payment failed: ${user.name} (${planName})`,
    preheader: `Payment failed for ${user.name}'s ${planName} subscription.`,
    body: `
        <h2 style="margin:0 0 16px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Subscription Payment Failed</h2>
        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:20px;text-align:center;margin:0 0 24px">
          <p style="margin:0 0 4px;font-size:16px;font-weight:700;color:#18181b">${user.name}</p>
          <p style="margin:0 0 8px;font-size:14px;color:#52525b">${user.email}</p>
          <div style="display:inline-block;padding:4px 12px;border-radius:12px;font-size:12px;font-weight:700;color:#991b1b;background:#fecaca">${planName} \u{00B7} PAST DUE</div>
        </div>
        ${btn(`${frontendUrl}/admin/subscriptions`, '\u{1F4CA} View Subscriptions', '#dc2626', '#b91c1c')}
      `,
    text: `Payment failed: ${user.name} (${user.email}) - ${planName} plan marked PAST_DUE`,
  };
}
