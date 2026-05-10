import type { BuiltTemplate } from './types';

export function twoFactorEnabledTemplate(name: string): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)',
      emoji: '\u{1F6E1}\u{FE0F}',
      title: '2FA Enabled',
      btnColor: '#059669',
      btnHover: '#047857',
      accentColor: '#059669',
    },
    subject: '\u{1F6E1}\u{FE0F} Two-factor authentication is now active',
    preheader: `${name}, 2FA has been enabled on your Architecto account.`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">2FA Activated \u{2705}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Great move, ${name}! Your account is now protected with two-factor authentication.
        </p>
        <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:16px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:36px;line-height:1">\u{1F6E1}\u{FE0F}</p>
          <p style="margin:8px 0 0;font-size:14px;font-weight:700;color:#065f46">Your account is more secure now</p>
        </div>
      `,
    text: `Hi ${name}, two-factor authentication has been enabled on your Architecto account.`,
  };
}
