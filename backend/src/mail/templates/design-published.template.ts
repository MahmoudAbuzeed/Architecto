import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function designPublishedTemplate(
  name: string,
  designTitle: string,
  frontendUrl: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#6366f1 0%,#818cf8 50%,#a5b4fc 100%)',
      emoji: '\u{1F680}',
      title: 'Design Published!',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#6366f1',
    },
    subject: `\u{1F680} Your design "${designTitle}" is now live!`,
    preheader: `${name}, your design has been published to the gallery!`,
    body: `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800;text-align:center" class="text-main">Design Published! \u{1F389}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Your design <strong>"${designTitle}"</strong> is now live in the public gallery.
        </p>
        <div style="background:linear-gradient(135deg,#eef2ff,#e0e7ff);border:2px solid #c7d2fe;border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:48px;line-height:1">\u{1F3D7}\u{FE0F}</p>
          <p style="margin:12px 0 0;font-size:16px;font-weight:700;color:#4338ca">${designTitle}</p>
        </div>
        ${btn(`${frontendUrl}/gallery`, '\u{1F517} View in Gallery', '#6366f1', '#4f46e5')}
      `,
    text: `Hi ${name}, your design "${designTitle}" is published! View: ${frontendUrl}/gallery`,
  };
}
