import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function commentNotificationTemplate(
  commenterName: string,
  designTitle: string,
  commentPreview: string,
  frontendUrl: string,
): BuiltTemplate {
  const preview =
    commentPreview.substring(0, 200) +
    (commentPreview.length > 200 ? '...' : '');

  return {
    theme: {
      gradient: 'linear-gradient(135deg,#0284c7 0%,#38bdf8 50%,#7dd3fc 100%)',
      emoji: '\u{1F4AC}',
      title: 'New Comment',
      btnColor: '#0284c7',
      btnHover: '#0369a1',
      accentColor: '#0284c7',
    },
    subject: `\u{1F4AC} ${commenterName} commented on "${designTitle}"`,
    preheader: `${commenterName} left a comment on "${designTitle}".`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700" class="text-main">Someone's talking about your design! \u{1F4A1}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px" class="text-sub">
          <strong>${commenterName}</strong> left a comment on <strong>${designTitle}</strong>.
        </p>

        <div style="position:relative;margin:0 0 20px">
          <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:14px 14px 14px 4px;padding:16px 20px">
            <p style="margin:0 0 8px;font-size:12px;color:#0284c7;font-weight:700">${commenterName}</p>
            <p style="margin:0;font-size:14px;color:#0c4a6e;line-height:1.6;font-style:italic">"${preview}"</p>
          </div>
        </div>

        ${btn(`${frontendUrl}/teams`, '\u{1F4AC} View & Reply', '#0284c7', '#0369a1')}
      `,
    text: `${commenterName} commented on "${designTitle}": "${preview}". View: ${frontendUrl}/teams`,
  };
}
