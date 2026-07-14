import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function topUpConfirmTemplate(
  name: string,
  days: number,
  topUpName: string,
  frontendUrl: string,
): BuiltTemplate {
  const dayLabel = `${days} day${days === 1 ? '' : 's'}`;

  return {
    theme: {
      gradient: 'linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)',
      emoji: '\u{26A1}',
      title: 'Day Pass Active!',
      btnColor: '#059669',
      btnHover: '#047857',
      accentColor: '#059669',
    },
    subject: `\u{26A1} ${dayLabel} of full Pro access \u{2014} ${topUpName} confirmed!`,
    preheader: `${name}, your ${topUpName} is active \u{2014} full Pro access for ${dayLabel}!`,
    body: `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800;text-align:center" class="text-main">Day Pass Active! \u{1F389}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Your <strong>${topUpName}</strong> is confirmed \u{2014} you have full Pro access for the next <strong>${dayLabel}</strong>. No subscription, no recurring bill.
        </p>
        <div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:42px;font-weight:800;color:#059669;letter-spacing:-2px">${dayLabel}</p>
          <p style="margin:8px 0 0;font-size:13px;color:#065f46;font-weight:600">of full Pro access</p>
        </div>
        ${btn(`${frontendUrl}/dashboard`, '\u{1F680} Start Building', '#059669', '#047857')}
      `,
    text: `Hi ${name}, your ${topUpName} is confirmed! You have full Pro access for ${dayLabel}. Go: ${frontendUrl}/dashboard`,
  };
}
