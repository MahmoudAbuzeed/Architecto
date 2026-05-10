import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function creditsDepletedTemplate(
  name: string,
  frontendUrl: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#dc2626 0%,#ef4444 50%,#f87171 100%)',
      emoji: '\u{1FAB6}',
      title: 'Credits Depleted',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#dc2626',
    },
    subject: "\u{1FAB6} You've used all your credits",
    preheader: `${name}, your Architecto credits are fully used.`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Credits Used Up \u{1FAB6}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${name}, you've used all your credits. Subscribe or top up to keep building!
        </p>
        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:16px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:36px;font-weight:800;color:#dc2626">0</p>
          <p style="margin:4px 0 0;font-size:13px;color:#991b1b;font-weight:600">credits remaining</p>
        </div>
        ${btn(`${frontendUrl}/pricing`, '\u{26A1} Get More Credits', '#6366f1', '#4f46e5')}
      `,
    text: `Hi ${name}, you've used all your credits. Get more: ${frontendUrl}/pricing`,
  };
}
