import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function subscriptionRenewedTemplate(
  name: string,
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
      gradient: 'linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)',
      emoji: '\u{26A1}',
      title: 'Credits Refreshed!',
      btnColor: '#059669',
      btnHover: '#047857',
      accentColor: '#059669',
    },
    subject: `\u{26A1} ${formatted} credits loaded -- you're fully charged!`,
    preheader: `${name}, your ${planName} credits have been refreshed! ${formatted} credits ready to go.`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Fully charged! \u{1F50B}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Your <strong>${planName}</strong> credits just got a monthly top-up. Time to build something incredible!
        </p>

        <div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:14px;color:#065f46;font-weight:600">\u{26A1} Credits Available</p>
          <p style="margin:8px 0 0;font-size:42px;font-weight:800;color:#059669;letter-spacing:-2px">${formatted}</p>
          <div style="width:100%;height:8px;background:#bbf7d0;border-radius:4px;margin:12px 0 0;overflow:hidden">
            <div style="width:100%;height:100%;background:linear-gradient(90deg,#059669,#34d399);border-radius:4px;background-size:200% 100%;animation:shimmer 2s linear infinite"></div>
          </div>
        </div>

        ${btn(`${frontendUrl}/dashboard`, '\u{1F3AF} Continue Designing', '#059669', '#047857')}
      `,
    text: `Hi ${name}, your ${planName} credits refreshed: ${formatted} credits available. Go: ${frontendUrl}/dashboard`,
  };
}
