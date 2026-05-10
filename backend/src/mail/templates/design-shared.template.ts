import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function designSharedTemplate(
  sharerName: string,
  designTitle: string,
  teamName: string,
  frontendUrl: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#7c3aed 0%,#a855f7 50%,#c084fc 100%)',
      emoji: '\u{1F3A8}',
      title: 'Design Shared',
      btnColor: '#7c3aed',
      btnHover: '#6d28d9',
      accentColor: '#7c3aed',
    },
    subject: `\u{1F3A8} Fresh architecture dropped: "${designTitle}"`,
    preheader: `${sharerName} shared "${designTitle}" in ${teamName}.`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700" class="text-main">Fresh architecture just dropped! \u{1F525}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px" class="text-sub">
          <strong>${sharerName}</strong> shared a new design in <strong>${teamName}</strong>.
        </p>

        <div style="background:linear-gradient(135deg,#faf5ff,#f3e8ff);border:2px solid #e9d5ff;border-radius:14px;padding:20px;margin:0 0 20px">
          <p style="margin:0 0 4px;font-size:11px;color:#7c3aed;text-transform:uppercase;letter-spacing:1px;font-weight:600">\u{1F4D0} Blueprint</p>
          <p style="margin:0;font-size:18px;font-weight:700;color:#4c1d95">${designTitle}</p>
          <p style="margin:8px 0 0;font-size:12px;color:#7c3aed">by ${sharerName} \u{00B7} in ${teamName}</p>
        </div>

        ${btn(`${frontendUrl}/teams`, '\u{1F440} Review Design', '#7c3aed', '#6d28d9')}
      `,
    text: `${sharerName} shared "${designTitle}" in ${teamName}. View: ${frontendUrl}/teams`,
  };
}
