import { companyHeader } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function screeningPassedTemplate(
  candidateName: string,
  role: string,
  companyName?: string,
  logoUrl?: string | null,
  customMessage?: string | null,
): BuiltTemplate {
  const company = companyName || 'our company';

  return {
    theme: {
      gradient: 'linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)',
      emoji: '\u{1F389}',
      title: 'Congratulations!',
      btnColor: '#059669',
      btnHover: '#047857',
      accentColor: '#059669',
    },
    subject: `\u{1F389} Great news, ${candidateName}! You've advanced to the next round at ${company}`,
    preheader: `${candidateName}, congratulations! You've passed the initial screening for the ${role} position at ${company}.`,
    body: `
        ${companyHeader(companyName, logoUrl)}
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Congratulations! \u{1F38A}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Hi ${candidateName}, the team at <strong>${company}</strong> is impressed with your interview responses and pleased to invite you to the next stage of the hiring process.
        </p>

        <div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:2px solid #6ee7b7;border-radius:14px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0 0 4px;font-size:13px;color:#065f46;text-transform:uppercase;letter-spacing:1px;font-weight:600">\u{2705} Advanced</p>
          <p style="margin:0;font-size:22px;font-weight:800;color:#047857">${role}</p>
          <p style="margin:4px 0 0;font-size:14px;color:#065f46">${company}</p>
        </div>

        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:14px;margin:0 0 20px">
          <p style="margin:0 0 8px;font-size:13px;color:#166534;font-weight:600">\u{1F4AC} What happens next:</p>
          <table role="presentation" style="border-collapse:collapse;width:100%">
            <tr><td style="padding:3px 0;font-size:14px;color:#14532d">\u{1F4C5} A member of the ${company} team will reach out to schedule the next round</td></tr>
            <tr><td style="padding:3px 0;font-size:14px;color:#14532d">\u{1F91D} You'll meet with the hiring team for a deeper conversation</td></tr>
            <tr><td style="padding:3px 0;font-size:14px;color:#14532d">\u{2728} Keep an eye on your inbox for scheduling details</td></tr>
          </table>
        </div>

        ${customMessage ? `<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:14px;margin:0 0 20px"><p style="margin:0 0 6px;font-size:13px;color:#92400e;font-weight:600">A note from ${company}</p><p style="margin:0;font-size:14px;color:#78350f;line-height:1.7;white-space:pre-wrap">${customMessage}</p></div>` : ''}

        <p style="margin:0;font-size:14px;color:#52525b;text-align:center;line-height:1.7" class="text-sub">
          Thank you for your time and effort. We look forward to speaking with you!
        </p>
      `,
    text: `Hi ${candidateName}, congratulations! You've advanced to the next round for the ${role} position at ${company}. The team will reach out soon to schedule the next step.${customMessage ? `\n\nNote from ${company}: ${customMessage}` : ''}`,
  };
}
