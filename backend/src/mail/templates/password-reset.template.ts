import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function passwordResetTemplate(
  name: string,
  link: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#334155 0%,#475569 50%,#64748b 100%)',
      emoji: '\u{1F512}',
      title: 'Password Reset',
      btnColor: '#475569',
      btnHover: '#334155',
      accentColor: '#475569',
    },
    subject: '\u{1F512} Reset your password - Architecto',
    preheader: `Hi ${name}, here's your password reset link.`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700" class="text-main">No worries, ${name}! \u{1F60C}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px" class="text-sub">
          Happens to the best of us. Click below to set a new password and get back to building amazing things.
        </p>

        <div style="background:#f1f5f9;border:2px dashed #cbd5e1;border-radius:12px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0 0 4px;font-size:28px;line-height:1">\u{1F6E1}\u{FE0F}</p>
          <p style="margin:0 0 16px;font-size:14px;color:#475569;font-weight:500">Secure password reset</p>
          ${btn(link, '\u{1F510} Set New Password', '#475569', '#334155')}
        </div>

        <div style="background:#fef3c7;border-radius:8px;padding:12px 16px;margin:0 0 8px">
          <p style="margin:0;font-size:13px;color:#92400e">\u{23F0} This link expires in <strong>1 hour</strong> for your security.</p>
        </div>
        <p style="margin:0;font-size:12px;color:#a1a1aa;text-align:center" class="text-sub">
          Didn't request this? No action needed -- your account is safe.
        </p>
      `,
    text: `Hi ${name}, reset your password here: ${link} (expires in 1 hour)`,
  };
}
