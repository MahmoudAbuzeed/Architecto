import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function reviewStatusTemplate(
  reviewerName: string,
  designTitle: string,
  status: string,
  teamName: string,
  frontendUrl: string,
): BuiltTemplate {
  const statusLabel = status.replace(/_/g, ' ').toLowerCase();
  const isApproved = status === 'APPROVED';
  const isChanges = status === 'CHANGES_REQUESTED';
  const statusEmoji = isApproved
    ? '\u{2705}'
    : isChanges
      ? '\u{1F4DD}'
      : '\u{1F50D}';
  const statusColor = isApproved
    ? '#059669'
    : isChanges
      ? '#d97706'
      : '#3b82f6';
  const statusBg = isApproved ? '#dcfce7' : isChanges ? '#fef9c3' : '#dbeafe';
  const statusBorder = isApproved
    ? '#bbf7d0'
    : isChanges
      ? '#fde68a'
      : '#bfdbfe';

  const theme = {
    gradient: isApproved
      ? 'linear-gradient(135deg,#059669 0%,#10b981 100%)'
      : isChanges
        ? 'linear-gradient(135deg,#d97706 0%,#f59e0b 100%)'
        : 'linear-gradient(135deg,#2563eb 0%,#3b82f6 100%)',
    emoji: '\u{1F4CB}',
    title: 'Review Update',
    btnColor: statusColor,
    btnHover: isApproved ? '#047857' : isChanges ? '#b45309' : '#1d4ed8',
    accentColor: statusColor,
  };

  return {
    theme,
    subject: `${statusEmoji} Design ${statusLabel}: "${designTitle}"`,
    preheader: `${reviewerName} ${statusLabel} "${designTitle}" in ${teamName}`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700" class="text-main">${designTitle}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px" class="text-sub">
          <strong>${reviewerName}</strong> reviewed this design in <strong>${teamName}</strong>.
        </p>

        <div style="background:${statusBg};border:2px solid ${statusBorder};border-radius:14px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:36px;line-height:1">${statusEmoji}</p>
          <p style="margin:8px 0 0;font-size:16px;font-weight:700;color:${statusColor};text-transform:capitalize">${statusLabel}</p>
        </div>

        ${btn(`${frontendUrl}/teams`, '\u{1F4AC} View Details', statusColor, theme.btnHover)}
      `,
    text: `Design ${statusLabel}: "${designTitle}" by ${reviewerName} in ${teamName}. View: ${frontendUrl}/teams`,
  };
}
