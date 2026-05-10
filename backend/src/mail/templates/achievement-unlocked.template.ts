import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function achievementUnlockedTemplate(
  name: string,
  achievementName: string,
  achievementDescription: string,
  frontendUrl: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#7c3aed 0%,#8b5cf6 50%,#a78bfa 100%)',
      emoji: '\u{1F3C5}',
      title: 'Achievement Unlocked!',
      btnColor: '#7c3aed',
      btnHover: '#6d28d9',
      accentColor: '#7c3aed',
    },
    subject: `\u{1F3C5} Achievement unlocked: ${achievementName}`,
    preheader: `${name} just unlocked a new achievement!`,
    body: `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800;text-align:center" class="text-main">Achievement Unlocked! \u{1F389}</h2>
        <div style="background:linear-gradient(135deg,#f5f3ff,#ede9fe);border:2px solid #c4b5fd;border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:48px;line-height:1">\u{1F3C5}</p>
          <p style="margin:12px 0 4px;font-size:18px;font-weight:800;color:#5b21b6">${achievementName}</p>
          <p style="margin:0;font-size:13px;color:#7c3aed">${achievementDescription}</p>
        </div>
        ${btn(`${frontendUrl}/learn/progress?tab=achievements`, '\u{1F3C6} View Achievements', '#7c3aed', '#6d28d9')}
      `,
    text: `Congrats ${name}! Achievement unlocked: ${achievementName} - ${achievementDescription}`,
  };
}
