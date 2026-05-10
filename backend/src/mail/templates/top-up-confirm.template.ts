import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function topUpConfirmTemplate(
  name: string,
  credits: number,
  topUpName: string,
  frontendUrl: string,
): BuiltTemplate {
  const formatted =
    credits >= 1_000_000
      ? `${(credits / 1_000_000).toFixed(1)}M`
      : `${(credits / 1_000).toFixed(0)}K`;

  return {
    theme: {
      gradient: 'linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)',
      emoji: '\u{26A1}',
      title: 'Credits Added!',
      btnColor: '#059669',
      btnHover: '#047857',
      accentColor: '#059669',
    },
    subject: `\u{26A1} ${formatted} credits added \u{2014} ${topUpName} top-up confirmed!`,
    preheader: `${name}, your ${topUpName} top-up has been applied!`,
    body: `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800;text-align:center" class="text-main">Top-Up Confirmed! \u{1F389}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Your <strong>${topUpName}</strong> purchase is complete and credits are ready.
        </p>
        <div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:42px;font-weight:800;color:#059669;letter-spacing:-2px">+${formatted}</p>
          <p style="margin:8px 0 0;font-size:13px;color:#065f46;font-weight:600">${topUpName}</p>
        </div>
        ${btn(`${frontendUrl}/dashboard`, '\u{1F680} Start Building', '#059669', '#047857')}
      `,
    text: `Hi ${name}, your ${topUpName} top-up is confirmed! +${formatted} credits. Go: ${frontendUrl}/dashboard`,
  };
}
