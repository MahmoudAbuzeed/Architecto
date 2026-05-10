import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function verificationTemplate(
  name: string,
  link: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#6366f1 0%,#8b5cf6 50%,#a78bfa 100%)',
      emoji: '\u{2709}\u{FE0F}',
      title: "You're Almost There!",
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#6366f1',
    },
    subject: '\u{2728} One click to unlock Architecto',
    preheader: `Hey ${name}! Verify your email to start designing amazing architectures.`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700" class="text-main">Hey ${name}! \u{1F44B}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px" class="text-sub">
          You're <strong>one click away</strong> from designing world-class architectures. We're genuinely excited to have you here!
        </p>

        <div style="background:linear-gradient(135deg,#ede9fe,#e0e7ff);border-radius:12px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0 0 4px;font-size:13px;color:#6366f1;font-weight:600;text-transform:uppercase;letter-spacing:1px">Verify & Unlock</p>
          <p style="margin:0 0 16px;font-size:14px;color:#4c1d95">\u{1F680} Your AI-powered design studio awaits</p>
          ${btn(link, '\u{2705} Verify My Email', '#6366f1', '#4f46e5')}
        </div>

        <p style="margin:0;font-size:12px;color:#a1a1aa;text-align:center" class="text-sub">
          This link expires in 24 hours. Didn't sign up? Just ignore this email.
        </p>
      `,
    text: `Hey ${name}! Verify your email to start using Architecto: ${link}`,
  };
}
