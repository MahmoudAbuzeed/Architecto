import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function lowCreditsTemplate(
  name: string,
  remainingCredits: number,
  frontendUrl: string,
): BuiltTemplate {
  const formatted =
    remainingCredits >= 1_000
      ? `${(remainingCredits / 1_000).toFixed(0)}K`
      : String(remainingCredits);
  const fuelPercent = Math.max(
    5,
    Math.min(100, (remainingCredits / 100_000) * 100),
  );
  const isVeryLow = remainingCredits < 2_000;

  const theme = {
    gradient: isVeryLow
      ? 'linear-gradient(135deg,#dc2626 0%,#ef4444 50%,#f87171 100%)'
      : 'linear-gradient(135deg,#d97706 0%,#f59e0b 50%,#fbbf24 100%)',
    emoji: '\u{26FD}',
    title: 'Low Credits',
    btnColor: isVeryLow ? '#dc2626' : '#d97706',
    btnHover: isVeryLow ? '#b91c1c' : '#b45309',
    accentColor: isVeryLow ? '#dc2626' : '#d97706',
  };
  const barColor = isVeryLow ? '#dc2626' : '#f59e0b';
  const barBg = isVeryLow ? '#fee2e2' : '#fef9c3';

  return {
    theme,
    subject: `\u{26FD} Running on fumes! ${formatted} credits left`,
    preheader: `${name}, you have ${formatted} credits remaining on Architecto.`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Running on fumes! \u{1F4A8}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          ${name}, your credits are getting low. Top up to keep the designs flowing!
        </p>

        <div style="background:${barBg};border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0 0 4px;font-size:14px;color:${isVeryLow ? '#991b1b' : '#92400e'};font-weight:600">\u{26FD} Credits Remaining</p>
          <p style="margin:0 0 16px;font-size:36px;font-weight:800;color:${barColor};letter-spacing:-1px">${formatted}</p>
          <div style="width:100%;height:12px;background:#e5e7eb;border-radius:6px;overflow:hidden">
            <div style="width:${fuelPercent}%;height:100%;background:linear-gradient(90deg,${barColor},${isVeryLow ? '#f87171' : '#fbbf24'});border-radius:6px;transition:width 1s"></div>
          </div>
          <p style="margin:8px 0 0;font-size:11px;color:#71717a">${isVeryLow ? '\u{1F6A8} Critically low -- top up now!' : '\u{26A0}\u{FE0F} Running low'}</p>
        </div>

        ${btn(`${frontendUrl}/pricing`, '\u{26A1} Top Up Credits', theme.btnColor, theme.btnHover)}

        <p style="margin:16px 0 0;font-size:12px;color:#a1a1aa;text-align:center" class="text-sub">
          Tip: Upgrade your plan for more monthly credits and premium features!
        </p>
      `,
    text: `Hi ${name}, you have ${formatted} credits remaining. Top up: ${frontendUrl}/pricing`,
  };
}
