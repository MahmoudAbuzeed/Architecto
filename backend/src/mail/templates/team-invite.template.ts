import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function teamInviteTemplate(
  name: string,
  teamName: string,
  inviteLink: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#ea580c 0%,#f97316 50%,#fb923c 100%)',
      emoji: '\u{1F91D}',
      title: 'Team Invite',
      btnColor: '#ea580c',
      btnHover: '#c2410c',
      accentColor: '#ea580c',
    },
    subject: `\u{1F91D} ${name}, you're invited to join "${teamName}"!`,
    preheader: `${name}, join ${teamName} on Architecto and collaborate on system designs!`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700" class="text-main">The crew is calling! \u{1F4E3}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px" class="text-sub">
          Hey ${name}, you've been invited to collaborate on system architectures with the best.
        </p>

        <div style="background:linear-gradient(135deg,#fff7ed,#ffedd5);border:2px solid #fed7aa;border-radius:14px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0 0 4px;font-size:13px;color:#9a3412;text-transform:uppercase;letter-spacing:1px;font-weight:600">You're invited to</p>
          <p style="margin:0;font-size:24px;font-weight:800;color:#c2410c">${teamName}</p>
        </div>

        ${btn(inviteLink, '\u{1F680} Join the Squad', '#ea580c', '#c2410c')}

        <p style="margin:16px 0 0;font-size:13px;color:#a1a1aa;text-align:center" class="text-sub">
          You'll be able to share designs, leave comments, and review architectures together.
        </p>
      `,
    text: `Hi ${name}, join ${teamName} on Architecto: ${inviteLink}`,
  };
}
