import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function teamMemberJoinedTemplate(
  memberName: string,
  teamName: string,
  frontendUrl: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)',
      emoji: '\u{1F389}',
      title: 'New Team Member!',
      btnColor: '#059669',
      btnHover: '#047857',
      accentColor: '#059669',
    },
    subject: `\u{1F389} ${memberName} just joined ${teamName}!`,
    preheader: `${memberName} has joined your team ${teamName}. Say hello!`,
    body: `
        <div style="text-align:center;margin-bottom:20px">
          <div style="display:inline-block;width:64px;height:64px;background:linear-gradient(135deg,#d1fae5,#a7f3d0);border-radius:50%;line-height:64px;font-size:28px;font-weight:800;color:#059669;border:3px solid #6ee7b7">
            ${memberName.charAt(0).toUpperCase()}
          </div>
        </div>

        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">${memberName} just landed! \u{1F6EC}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Your team <strong>${teamName}</strong> just got stronger. Time to build something amazing together!
        </p>

        <div style="background:#ecfdf5;border-radius:10px;padding:14px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:24px">\u{1F44B}\u{1F389}\u{1F680}</p>
          <p style="margin:6px 0 0;font-size:13px;color:#065f46;font-weight:500">Welcome aboard, ${memberName}!</p>
        </div>

        ${btn(`${frontendUrl}/teams`, '\u{1F465} View Team', '#059669', '#047857')}
      `,
    text: `${memberName} joined ${teamName}! View team: ${frontendUrl}/teams`,
  };
}
