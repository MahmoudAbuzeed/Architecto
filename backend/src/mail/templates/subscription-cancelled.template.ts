import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function subscriptionCancelledTemplate(
  name: string,
  planName: string,
  frontendUrl: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#71717a 0%,#a1a1aa 100%)',
      emoji: '\u{1F44B}',
      title: 'Until Next Time',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#71717a',
    },
    subject: `\u{1F44B} We'll keep the lights on for you, ${name}`,
    preheader: `${name}, your ${planName} subscription has ended. You're always welcome back!`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">We'll miss you! \u{1F49C}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${name}, your <strong>${planName}</strong> plan has ended. No hard feelings -- we're grateful you gave us a shot.
        </p>

        <div style="background:#fafafa;border:1px solid #e4e4e7;border-radius:12px;padding:16px;margin:0 0 20px">
          <p style="margin:0 0 8px;font-size:13px;color:#71717a;font-weight:600">\u{2728} You'll still have access to:</p>
          <table role="presentation" style="border-collapse:collapse;width:100%">
            <tr><td style="padding:3px 0;font-size:14px;color:#52525b" class="text-sub">\u{2705} Free learning across all 111 tracks</td></tr>
            <tr><td style="padding:3px 0;font-size:14px;color:#52525b" class="text-sub">\u{2705} Public gallery browsing</td></tr>
            <tr><td style="padding:3px 0;font-size:14px;color:#52525b" class="text-sub">\u{2705} Your saved designs &amp; progress</td></tr>
          </table>
        </div>

        <p style="margin:0 0 20px;color:#71717a;font-size:14px;text-align:center" class="text-sub">
          Changed your mind? You can resubscribe anytime -- your data is safe with us \u{1F512}
        </p>

        ${btn(`${frontendUrl}/pricing`, '\u{1F504} View Plans', '#6366f1', '#4f46e5')}
      `,
    text: `Hi ${name}, your ${planName} plan has ended. You can resubscribe anytime: ${frontendUrl}/pricing`,
  };
}
