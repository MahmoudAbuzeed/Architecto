import { companyHeader } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function screeningRejectedTemplate(
  candidateName: string,
  role: string,
  companyName?: string,
  logoUrl?: string | null,
  customMessage?: string | null,
): BuiltTemplate {
  const company = companyName || 'our company';

  return {
    theme: {
      gradient: 'linear-gradient(135deg,#64748b 0%,#94a3b8 50%,#cbd5e1 100%)',
      emoji: '\u{1F4E8}',
      title: 'Application Update',
      btnColor: '#64748b',
      btnHover: '#475569',
      accentColor: '#64748b',
    },
    subject: `Update on your application at ${company} for ${role}`,
    preheader: `${candidateName}, an update on your application for the ${role} position at ${company}.`,
    body: `
        ${companyHeader(companyName, logoUrl)}
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Application Update</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${candidateName}, thank you for taking the time to apply for the <strong>${role}</strong> position at <strong>${company}</strong> and for the effort you put into the process.
        </p>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0 0 12px;color:#475569;font-size:14px;line-height:1.7">
            After careful consideration, we've decided to move forward with other candidates whose experience more closely aligns with our current needs.
          </p>
          <p style="margin:0;color:#64748b;font-size:14px;line-height:1.7">
            This doesn't reflect on your skills or potential \u{2014} hiring decisions involve many factors, and we encourage you to keep pursuing opportunities that match your strengths.
          </p>
        </div>

        ${customMessage ? `<div style="background:#f1f5f9;border:1px solid #cbd5e1;border-radius:10px;padding:14px;margin:0 0 20px"><p style="margin:0 0 6px;font-size:13px;color:#475569;font-weight:600">A note from ${company}</p><p style="margin:0;font-size:14px;color:#334155;line-height:1.7;white-space:pre-wrap">${customMessage}</p></div>` : ''}

        <p style="margin:0;font-size:14px;color:#52525b;text-align:center;line-height:1.7" class="text-sub">
          We wish you the very best in your career. Don't hesitate to apply again in the future \u{2014} our needs are always evolving!
        </p>
      `,
    text: `Hi ${candidateName}, thank you for applying for the ${role} position at ${company}. After careful review, we've decided to move forward with other candidates. We wish you the best and encourage you to apply again in the future.${customMessage ? `\n\nNote from ${company}: ${customMessage}` : ''}`,
  };
}
