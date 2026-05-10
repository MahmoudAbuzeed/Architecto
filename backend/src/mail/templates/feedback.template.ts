import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export interface FeedbackPayload {
  id: string;
  name: string;
  email: string;
  type: string;
  message: string;
  page?: string;
  createdAt: Date;
}

export function feedbackTemplate(feedback: FeedbackPayload): BuiltTemplate {
  const typeLabels: Record<
    string,
    { label: string; color: string; emoji: string }
  > = {
    feature_request: {
      label: 'Feature Request',
      color: '#8b5cf6',
      emoji: '💡',
    },
    bug_report: { label: 'Bug Report', color: '#ef4444', emoji: '🐛' },
    feedback: { label: 'General Feedback', color: '#3b82f6', emoji: '💬' },
    other: { label: 'Other', color: '#6b7280', emoji: '📝' },
  };
  const typeInfo = typeLabels[feedback.type] || typeLabels.other;

  const theme = {
    gradient: 'linear-gradient(135deg,#3b82f6 0%,#6366f1 50%,#8b5cf6 100%)',
    emoji: typeInfo.emoji,
    title: `User Feedback: ${typeInfo.label}`,
    btnColor: '#3b82f6',
    btnHover: '#2563eb',
    accentColor: '#3b82f6',
  };

  const row = (label: string, value: string) =>
    `<tr>
        <td style="padding:8px 12px;font-size:13px;color:#71717a;font-weight:600;white-space:nowrap;vertical-align:top">${label}</td>
        <td style="padding:8px 12px;font-size:14px;color:#18181b;word-break:break-word" class="text-main">${value}</td>
      </tr>`;

  return {
    theme,
    subject: `${typeInfo.emoji} ${typeInfo.label} from ${feedback.name}`,
    preheader: `${typeInfo.label} from ${feedback.name}: ${feedback.message.slice(0, 80)}...`,
    body: `
      <h2 style="margin:0 0 16px;font-size:20px;color:#18181b;font-weight:700" class="text-main">New User Feedback</h2>
      <p style="margin:0 0 24px;color:#52525b;line-height:1.6;font-size:15px" class="text-sub">
        A user just submitted feedback through the in-app widget.
      </p>

      <div style="display:inline-block;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:700;color:#fff;background:${typeInfo.color};margin:0 0 16px">
        ${typeInfo.emoji} ${typeInfo.label}
      </div>

      <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;overflow:hidden;margin:0 0 24px">
        <table role="presentation" width="100%" style="border-collapse:collapse">
          ${row('User', feedback.name)}
          <tr><td colspan="2" style="padding:0"><div style="height:1px;background:#bae6fd"></div></td></tr>
          ${row('Email', `<a href="mailto:${feedback.email}" style="color:#3b82f6;text-decoration:none">${feedback.email}</a>`)}
          <tr><td colspan="2" style="padding:0"><div style="height:1px;background:#bae6fd"></div></td></tr>
          ${row('Submitted', feedback.createdAt.toUTCString())}
          ${feedback.page ? `<tr><td colspan="2" style="padding:0"><div style="height:1px;background:#bae6fd"></div></td></tr>${row('Page', feedback.page)}` : ''}
        </table>
      </div>

      <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:16px;margin:0 0 24px">
        <p style="margin:0 0 8px;font-size:13px;color:#2563eb;font-weight:600">${typeInfo.emoji} Message</p>
        <p style="margin:0;font-size:14px;color:#18181b;line-height:1.7;white-space:pre-wrap" class="text-main">${feedback.message}</p>
      </div>

      ${btn(`mailto:${feedback.email}`, `↩ Reply to ${feedback.name}`, theme.btnColor, theme.btnHover)}

      <p style="margin:16px 0 0;font-size:12px;color:#a1a1aa;text-align:center" class="text-sub">
        Feedback ID: ${feedback.id}
      </p>
    `,
    text: `${typeInfo.label}\nFrom: ${feedback.name} <${feedback.email}>\n${feedback.page ? `Page: ${feedback.page}\n` : ''}\n${feedback.message}`,
  };
}
