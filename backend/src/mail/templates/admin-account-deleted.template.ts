import type { BuiltTemplate } from './types';

export interface AdminAccountDeletedUser {
  name: string;
  email: string;
}

export function adminAccountDeletedTemplate(
  user: AdminAccountDeletedUser,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#71717a 0%,#a1a1aa 100%)',
      emoji: '\u{1F6AE}',
      title: 'Account Deleted',
      btnColor: '#71717a',
      btnHover: '#52525b',
      accentColor: '#71717a',
    },
    subject: `\u{1F6AE} Account deleted: ${user.name} (${user.email})`,
    preheader: `${user.name} deleted their Architecto account.`,
    body: `
        <h2 style="margin:0 0 16px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">User Account Deleted</h2>
        <div style="background:#fafafa;border:1px solid #e4e4e7;border-radius:12px;padding:20px;text-align:center;margin:0 0 24px">
          <p style="margin:0 0 4px;font-size:16px;font-weight:700;color:#18181b">${user.name}</p>
          <p style="margin:0;font-size:14px;color:#52525b">${user.email}</p>
          <p style="margin:8px 0 0;font-size:12px;color:#a1a1aa">Deleted at ${new Date().toUTCString()}</p>
        </div>
      `,
    text: `Account deleted: ${user.name} (${user.email}) at ${new Date().toUTCString()}`,
  };
}
