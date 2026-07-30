import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function subscriptionRenewedTemplate(
  name: string,
  planName: string,
  frontendUrl: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)',
      emoji: '\u{267B}\u{FE0F}',
      title: `${planName} Renewed`,
      btnColor: '#059669',
      btnHover: '#047857',
      accentColor: '#059669',
    },
    subject: `\u{267B}\u{FE0F} Your ${planName} plan renewed \u{2014} unlimited access continues`,
    preheader: `${name}, your ${planName} plan just renewed. Full access continues, no interruptions.`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">You're all set \u{2728}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Your <strong>${planName}</strong> plan just renewed \u{2014} nothing to do on your end. Full, unlimited access rolls right on. Keep building!
        </p>

        <div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:42px;line-height:1;font-weight:800;color:#059669">\u{221E}</p>
          <p style="margin:8px 0 0;font-size:18px;font-weight:800;color:#065f46">${planName}</p>
          <p style="margin:4px 0 0;font-size:12px;color:#047857;font-weight:600">Unlimited access \u{00B7} active</p>
        </div>

        ${btn(`${frontendUrl}/dashboard`, '\u{1F680} Keep Building', '#059669', '#047857')}
      `,
    text: `Hi ${name}, your ${planName} plan just renewed \u{2014} full, unlimited access continues, no interruptions. Go: ${frontendUrl}/dashboard`,
  };
}
