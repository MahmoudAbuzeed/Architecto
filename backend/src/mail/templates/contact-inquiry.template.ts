import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  company?: string;
  teamSize?: string;
  message: string;
  createdAt: Date;
}

export function contactInquiryTemplate(inquiry: ContactInquiry): BuiltTemplate {
  const theme = {
    gradient: 'linear-gradient(135deg,#6366f1 0%,#8b5cf6 50%,#a855f7 100%)',
    emoji: '🏢',
    title: 'New Enterprise Inquiry',
    btnColor: '#6366f1',
    btnHover: '#4f46e5',
    accentColor: '#6366f1',
  };

  const row = (label: string, value: string) =>
    `<tr>
        <td style="padding:8px 12px;font-size:13px;color:#71717a;font-weight:600;white-space:nowrap;vertical-align:top">${label}</td>
        <td style="padding:8px 12px;font-size:14px;color:#18181b;word-break:break-word" class="text-main">${value}</td>
      </tr>`;

  return {
    theme,
    subject: `🏢 New Enterprise Inquiry from ${inquiry.name}${inquiry.company ? ` (${inquiry.company})` : ''}`,
    preheader: `New enterprise contact from ${inquiry.name}${inquiry.company ? ` at ${inquiry.company}` : ''}`,
    body: `
      <h2 style="margin:0 0 16px;font-size:20px;color:#18181b;font-weight:700" class="text-main">New Enterprise Contact Request</h2>
      <p style="margin:0 0 24px;color:#52525b;line-height:1.6;font-size:15px" class="text-sub">
        Someone just submitted the Enterprise contact form on Architecto. Here are the details:
      </p>

      <div style="background:#f8f8ff;border:1px solid #e0e7ff;border-radius:12px;overflow:hidden;margin:0 0 24px">
        <table role="presentation" width="100%" style="border-collapse:collapse">
          ${row('Name', inquiry.name)}
          <tr><td colspan="2" style="padding:0"><div style="height:1px;background:#e0e7ff"></div></td></tr>
          ${row('Email', `<a href="mailto:${inquiry.email}" style="color:#6366f1;text-decoration:none">${inquiry.email}</a>`)}
          <tr><td colspan="2" style="padding:0"><div style="height:1px;background:#e0e7ff"></div></td></tr>
          ${row('Company', inquiry.company || '—')}
          <tr><td colspan="2" style="padding:0"><div style="height:1px;background:#e0e7ff"></div></td></tr>
          ${row('Team Size', inquiry.teamSize || '—')}
          <tr><td colspan="2" style="padding:0"><div style="height:1px;background:#e0e7ff"></div></td></tr>
          ${row('Submitted', inquiry.createdAt.toUTCString())}
        </table>
      </div>

      <div style="background:#faf5ff;border:1px solid #e9d5ff;border-radius:12px;padding:16px;margin:0 0 24px">
        <p style="margin:0 0 8px;font-size:13px;color:#7c3aed;font-weight:600">💬 Message</p>
        <p style="margin:0;font-size:14px;color:#18181b;line-height:1.7;white-space:pre-wrap" class="text-main">${inquiry.message}</p>
      </div>

      ${btn(`mailto:${inquiry.email}`, `↩ Reply to ${inquiry.name}`, theme.btnColor, theme.btnHover)}

      <p style="margin:16px 0 0;font-size:12px;color:#a1a1aa;text-align:center" class="text-sub">
        Inquiry ID: ${inquiry.id}
      </p>
    `,
    text: `New enterprise inquiry\nFrom: ${inquiry.name} <${inquiry.email}>\nCompany: ${inquiry.company || 'N/A'}\nTeam Size: ${inquiry.teamSize || 'N/A'}\n\n${inquiry.message}`,
  };
}
