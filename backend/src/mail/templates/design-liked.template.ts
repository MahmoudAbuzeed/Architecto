import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function designLikedTemplate(
  authorName: string,
  designTitle: string,
  likerName: string,
  likeCount: number,
  frontendUrl: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#e11d48 0%,#f43f5e 50%,#fb7185 100%)',
      emoji: '\u{2764}\u{FE0F}',
      title: 'New Like!',
      btnColor: '#e11d48',
      btnHover: '#be123c',
      accentColor: '#e11d48',
    },
    subject: `\u{2764}\u{FE0F} ${likerName} liked your design "${designTitle}"`,
    preheader: `${authorName}, someone liked your design!`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">${likerName} liked your design! \u{2764}\u{FE0F}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          <strong>"${designTitle}"</strong> now has <strong>${likeCount}</strong> ${likeCount === 1 ? 'like' : 'likes'}!
        </p>
        ${btn(`${frontendUrl}/gallery`, '\u{1F3A8} View Gallery', '#e11d48', '#be123c')}
      `,
    text: `Hi ${authorName}, ${likerName} liked your design "${designTitle}". Total likes: ${likeCount}.`,
  };
}
