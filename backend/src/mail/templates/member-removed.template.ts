import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function memberRemovedTemplate(
  name: string,
  teamName: string,
  frontendUrl: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#71717a 0%,#a1a1aa 100%)',
      emoji: '\u{1F465}',
      title: 'Team Update',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#71717a',
    },
    subject: `\u{1F465} You've been removed from ${teamName}`,
    preheader: `${name}, you've been removed from "${teamName}".`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Team Membership Update</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${name}, you've been removed from <strong>${teamName}</strong>.
        </p>
        ${btn(`${frontendUrl}/dashboard`, '\u{1F3AF} Go to Dashboard', '#6366f1', '#4f46e5')}
      `,
    text: `Hi ${name}, you've been removed from the team "${teamName}".`,
  };
}
