import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export interface AdminNewSubscriptionUser {
  name: string;
  email: string;
}

export function adminNewSubscriptionTemplate(
  user: AdminNewSubscriptionUser,
  planName: string,
  credits: number,
  frontendUrl: string,
): BuiltTemplate {
  const formatted =
    credits >= 1_000_000
      ? `${(credits / 1_000_000).toFixed(1)}M`
      : `${(credits / 1_000).toFixed(0)}K`;

  return {
    theme: {
      gradient: 'linear-gradient(135deg,#d97706 0%,#f59e0b 50%,#fbbf24 100%)',
      emoji: '\u{1F4B0}',
      title: 'New Subscriber!',
      btnColor: '#d97706',
      btnHover: '#b45309',
      accentColor: '#d97706',
    },
    subject: `\u{1F4B0} New subscriber: ${user.name} \u{2192} ${planName}`,
    preheader: `${user.name} just subscribed to the ${planName} plan!`,
    body: `
        <h2 style="margin:0 0 16px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">New Paying Customer! \u{1F389}</h2>
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:20px;text-align:center;margin:0 0 24px">
          <p style="margin:0 0 4px;font-size:16px;font-weight:700;color:#18181b">${user.name}</p>
          <p style="margin:0 0 8px;font-size:14px;color:#52525b"><a href="mailto:${user.email}" style="color:#d97706;text-decoration:none">${user.email}</a></p>
          <div style="display:inline-block;padding:4px 12px;border-radius:12px;font-size:12px;font-weight:700;color:#92400e;background:#fde68a">${planName} \u{00B7} ${formatted} credits</div>
        </div>
        ${btn(`${frontendUrl}/admin/subscriptions`, '\u{1F4CA} View Subscriptions', '#d97706', '#b45309')}
      `,
    text: `New subscriber: ${user.name} (${user.email}) - ${planName} plan (${formatted} credits)`,
  };
}
