import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export interface ScreeningCompletedData {
  candidateName: string;
  candidateEmail: string;
  role: string;
  industry: string;
  dashboardUrl: string;
}

export function screeningCompletedNotificationTemplate(
  data: ScreeningCompletedData,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#7c3aed 0%,#8b5cf6 50%,#a78bfa 100%)',
      emoji: '\u{1F514}',
      title: 'Interview Submitted',
      btnColor: '#7c3aed',
      btnHover: '#6d28d9',
      accentColor: '#7c3aed',
    },
    subject: `\u{1F514} ${data.candidateName} completed their interview for ${data.role}`,
    preheader: `${data.candidateName} has completed their screening interview for ${data.role}.`,
    body: `
          <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Interview Submitted \u{2705}</h2>
          <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
            A candidate has completed their screening interview and is ready for review.
          </p>

          <div style="background:linear-gradient(135deg,#f5f3ff,#ede9fe);border:2px solid #c4b5fd;border-radius:14px;padding:20px;margin:0 0 20px">
            <table role="presentation" style="border-collapse:collapse;width:100%">
              <tr>
                <td style="padding:6px 0;font-size:13px;color:#6b7280;width:100px">Candidate</td>
                <td style="padding:6px 0;font-size:15px;color:#18181b;font-weight:600">${data.candidateName}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;font-size:13px;color:#6b7280">Email</td>
                <td style="padding:6px 0;font-size:15px;color:#18181b">${data.candidateEmail}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;font-size:13px;color:#6b7280">Position</td>
                <td style="padding:6px 0;font-size:15px;color:#7c3aed;font-weight:600">${data.role}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;font-size:13px;color:#6b7280">Industry</td>
                <td style="padding:6px 0;font-size:15px;color:#18181b">${data.industry}</td>
              </tr>
            </table>
          </div>

          <p style="margin:0 0 16px;color:#52525b;font-size:14px;text-align:center;line-height:1.7" class="text-sub">
            Review their responses and score the interview from your screening dashboard.
          </p>

          ${btn(data.dashboardUrl, '\u{1F4CA} Review Candidate', '#7c3aed', '#6d28d9')}
        `,
    text: `${data.candidateName} (${data.candidateEmail}) has completed their screening interview for ${data.role} (${data.industry}). Review at: ${data.dashboardUrl}`,
  };
}
