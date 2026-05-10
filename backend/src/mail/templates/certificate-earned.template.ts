import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function certificateEarnedTemplate(
  name: string,
  topicTitle: string,
  category: string,
  certUrl: string,
  frontendUrl: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#d97706 0%,#f59e0b 50%,#fbbf24 100%)',
      emoji: '\u{1F3C6}',
      title: 'Certificate Earned!',
      btnColor: '#d97706',
      btnHover: '#b45309',
      accentColor: '#d97706',
    },
    subject: `\u{1F3C6} Certificate earned: ${topicTitle}`,
    preheader: `Congrats ${name}! You earned a certificate for "${topicTitle}".`,
    body: `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800;text-align:center" class="text-main">Certificate Earned! \u{1F389}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          ${name}, you've mastered <strong>${topicTitle}</strong> in ${category}. Your certificate is ready!
        </p>
        <div style="background:linear-gradient(135deg,#fffbeb,#fef3c7);border:2px solid #fde68a;border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:48px;line-height:1">\u{1F3C6}</p>
          <p style="margin:12px 0 4px;font-size:18px;font-weight:800;color:#92400e">${topicTitle}</p>
          <p style="margin:0;font-size:12px;color:#b45309;text-transform:uppercase;letter-spacing:1px">${category}</p>
        </div>
        ${btn(certUrl || `${frontendUrl}/profile`, '\u{1F4DC} View Certificate', '#d97706', '#b45309')}
      `,
    text: `Congrats ${name}! Certificate earned for "${topicTitle}" in ${category}. View: ${certUrl || `${frontendUrl}/profile`}`,
  };
}
