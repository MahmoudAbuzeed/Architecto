import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function subscriptionActivatedTemplate(
  name: string,
  planName: string,
  frontendUrl: string,
): BuiltTemplate {
  return {
    theme: {
      gradient:
        'linear-gradient(135deg,#b45309 0%,#d97706 30%,#f59e0b 60%,#fbbf24 100%)',
      emoji: '\u{1F451}',
      title: `${planName} Activated!`,
      btnColor: '#d97706',
      btnHover: '#b45309',
      accentColor: '#d97706',
    },
    subject: `\u{1F451} You're officially ${planName} royalty!`,
    preheader: `Congrats ${name}! Your ${planName} plan is now active on Architecto.`,
    body: `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800;text-align:center" class="text-main">Welcome to the VIP lounge! \u{2728}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          ${name}, you just unlocked the full power of Architecto. Your <strong>${planName}</strong> plan is live \u{2014} unlimited access, unlocked.
        </p>

        <div style="background:linear-gradient(135deg,#fffbeb,#fef3c7);border:2px solid #fde68a;border-radius:16px;padding:24px;text-align:center;margin:0 0 20px;animation:glow 3s ease-in-out infinite">
          <p style="margin:0;font-size:48px;line-height:1">\u{1F451}</p>
          <p style="margin:8px 0 0;font-size:20px;font-weight:800;color:#92400e">${planName}</p>
          <p style="margin:4px 0 0;font-size:12px;color:#b45309">All features unlocked \u{00B7} Unlimited access</p>
        </div>

        ${btn(`${frontendUrl}/dashboard`, '\u{1F680} Start Building', '#d97706', '#b45309')}
      `,
    text: `Congrats ${name}! Your ${planName} plan is active. Start: ${frontendUrl}/dashboard`,
  };
}
