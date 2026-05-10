import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function paymentFailedTemplate(
  name: string,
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
    subject: `\u{26A0}\u{FE0F} Payment failed for your ${planName} subscription`,
    preheader: `${name}, we couldn't process your payment for the ${planName} plan.`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Payment Issue \u{1F4B3}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${name}, we tried to charge your payment method for your <strong>${planName}</strong> subscription but it failed. Please update your payment details to avoid losing access.
        </p>
        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:16px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:14px;color:#991b1b;font-weight:700">\u{23F0} Action Required</p>
          <p style="margin:4px 0 0;font-size:13px;color:#b91c1c">Update your payment method to keep your ${planName} plan active.</p>
        </div>
        ${btn(`${frontendUrl}/subscription`, '\u{1F4B3} Update Payment', '#dc2626', '#b91c1c')}
      `,
    text: `Hi ${name}, payment failed for your ${planName} subscription. Update payment: ${frontendUrl}/subscription`,
  };
}
