import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function contactAutoReplyTemplate(
  name: string,
  frontendUrl: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#6366f1 0%,#818cf8 50%,#a5b4fc 100%)',
      emoji: '\u{2709}\u{FE0F}',
      title: 'Message Received',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#6366f1',
    },
    subject: '\u{2709}\u{FE0F} We received your message!',
    preheader: `Thanks for reaching out, ${name}!`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Message Received! \u{2705}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${name}, we've received your message and will get back to you within 1-2 business days.
        </p>
        <div style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:12px;padding:16px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:13px;color:#4338ca;font-weight:600">\u{1F4E8} Our team is on it</p>
          <p style="margin:4px 0 0;font-size:13px;color:#6366f1">We typically respond within 24 hours</p>
        </div>
        ${btn(`${frontendUrl}`, '\u{1F3E0} Back to Architecto', '#6366f1', '#4f46e5')}
      `,
    text: `Hi ${name}, we received your message and will get back to you within 1-2 business days.`,
  };
}
