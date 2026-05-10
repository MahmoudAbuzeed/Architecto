import { btn, companyHeader } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function screeningInviteTemplate(
  candidateName: string,
  role: string,
  interviewLink: string,
  companyName?: string | null,
  logoUrl?: string | null,
  jobDescription?: string | null,
): BuiltTemplate {
  const company = companyName || 'our team';
  const jdTeaser = (() => {
    if (!jobDescription) return null;
    const aboutMatch = jobDescription.match(
      /##\s*About the role[^\n]*\n+([\s\S]+?)(?=\n##|$)/i,
    );
    const raw = (aboutMatch ? aboutMatch[1] : jobDescription).trim();
    const firstPara = raw
      .split(/\n\n+/)[0]
      .replace(/^#+\s.*$/gm, '')
      .replace(/[*_`>]/g, '')
      .trim();
    if (!firstPara) return null;
    return firstPara.length > 280
      ? firstPara.slice(0, 277).trimEnd() + '…'
      : firstPara;
  })();

  return {
    theme: {
      gradient: 'linear-gradient(135deg,#0891b2 0%,#06b6d4 50%,#22d3ee 100%)',
      emoji: '\u{1F4CB}',
      title: 'Interview Invitation',
      btnColor: '#0891b2',
      btnHover: '#0e7490',
      accentColor: '#0891b2',
    },
    subject: `\u{1F4CB} ${candidateName}, ${company} invited you to interview for ${role}`,
    preheader: `${candidateName}, you've been invited by ${company} to complete a technical interview for the ${role} position.`,
    body: `
        ${companyHeader(companyName, logoUrl)}
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">You're Invited!</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${candidateName}, the team at <strong>${company}</strong> has reviewed your profile and would like to invite you to the next step in the interview process.
        </p>

        <div style="background:linear-gradient(135deg,#ecfeff,#cffafe);border:2px solid #a5f3fc;border-radius:14px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0 0 4px;font-size:13px;color:#155e75;text-transform:uppercase;letter-spacing:1px;font-weight:600">Position</p>
          <p style="margin:0;font-size:22px;font-weight:800;color:#0e7490">${role}</p>
          ${companyName ? `<p style="margin:4px 0 0;font-size:14px;color:#155e75">${companyName}</p>` : ''}
        </div>

        ${jdTeaser ? `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px;margin:0 0 20px"><p style="margin:0 0 6px;font-size:13px;color:#475569;font-weight:600">\u{1F4C4} About the role</p><p style="margin:0;font-size:14px;color:#334155;line-height:1.6">${jdTeaser}</p><p style="margin:8px 0 0;font-size:12px;color:#64748b;font-style:italic">Full job description on the next page.</p></div>` : ''}

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px;margin:0 0 20px">
          <p style="margin:0 0 8px;font-size:13px;color:#475569;font-weight:600">\u{2139}\u{FE0F} What to expect:</p>
          <table role="presentation" style="border-collapse:collapse;width:100%">
            <tr><td style="padding:3px 0;font-size:14px;color:#334155">\u{2705} Multiple interview phases with targeted questions</td></tr>
            <tr><td style="padding:3px 0;font-size:14px;color:#334155">\u{2705} Navigate freely between questions</td></tr>
            <tr><td style="padding:3px 0;font-size:14px;color:#334155">\u{2705} Take your time \u{2014} answer thoroughly</td></tr>
            <tr><td style="padding:3px 0;font-size:14px;color:#334155">\u{23F0} Link expires in 7 days</td></tr>
          </table>
        </div>

        ${btn(interviewLink, '\u{1F680} Start Interview', '#0891b2', '#0e7490')}

        <p style="margin:16px 0 0;font-size:13px;color:#a1a1aa;text-align:center" class="text-sub">
          If you have any questions, please reply to this email.
        </p>
      `,
    text: `Hi ${candidateName}, you've been invited by ${company} to interview for ${role}. Start here: ${interviewLink}`,
  };
}
