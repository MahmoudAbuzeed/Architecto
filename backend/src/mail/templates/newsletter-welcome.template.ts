import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function newsletterWelcomeTemplate(
  name: string | null,
  unsubscribeToken: string,
  frontendUrl: string,
): BuiltTemplate {
  const greeting = name ? `Hey ${name}!` : 'Hey there!';

  return {
    theme: {
      gradient: 'linear-gradient(135deg,#2563eb 0%,#3b82f6 50%,#60a5fa 100%)',
      emoji: '\u{1F4E8}',
      title: 'Welcome to Architecto!',
      btnColor: '#2563eb',
      btnHover: '#1d4ed8',
      accentColor: '#2563eb',
    },
    subject: '\u{1F4E8} Welcome to the Architecto newsletter!',
    preheader: `You're now subscribed to the Architecto newsletter.`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">${greeting} \u{1F44B}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Thanks for subscribing! You'll get updates on new features, system design tips, and architecture best practices.
        </p>

        <div style="background:#eff6ff;border-radius:10px;padding:16px;margin:0 0 20px">
          <p style="margin:0 0 8px;font-size:14px;color:#1e40af;font-weight:600">What to expect:</p>
          <ul style="margin:0;padding-left:18px;color:#3b82f6;font-size:13px;line-height:2">
            <li>New architecture templates & patterns</li>
            <li>System design tips & best practices</li>
            <li>Product updates & new features</li>
          </ul>
        </div>

        ${btn(`${frontendUrl}`, '\u{1F680} Explore Architecto', '#2563eb', '#1d4ed8')}

        <p style="margin:20px 0 0;text-align:center;font-size:11px;color:#a1a1aa" class="text-sub">
          <a href="${frontendUrl}/api/newsletter/unsubscribe/${unsubscribeToken}" style="color:#a1a1aa;text-decoration:underline">Unsubscribe</a>
        </p>
      `,
    text: `Welcome to the Architecto newsletter! Unsubscribe: ${frontendUrl}/api/newsletter/unsubscribe/${unsubscribeToken}`,
  };
}
