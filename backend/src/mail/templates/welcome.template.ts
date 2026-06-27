import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function welcomeTemplate(
  name: string,
  frontendUrl: string,
): BuiltTemplate {
  const features = [
    {
      emoji: '\u{1F4DA}',
      label: 'Learn',
      desc: 'AI tutor across 111 tracks',
    },
    {
      emoji: '\u{1F3D7}\u{FE0F}',
      label: 'Design',
      desc: 'AI-guided system architecture',
    },
    {
      emoji: '\u{1F3AF}',
      label: 'Get graded',
      desc: 'Designs scored like a senior would',
    },
    {
      emoji: '\u{1F3C6}',
      label: 'Level up',
      desc: 'XP, streaks & achievements',
    },
  ];
  const featuresHtml = features
    .map(
      (f) =>
        `<tr><td style="padding:6px 0">
        <table role="presentation" style="border-collapse:collapse;width:100%"><tr>
          <td style="width:36px;vertical-align:top"><div style="width:32px;height:32px;background:#ede9fe;border-radius:8px;text-align:center;line-height:32px;font-size:16px">${f.emoji}</div></td>
          <td style="padding-left:12px;vertical-align:top">
            <p style="margin:0;font-size:14px;font-weight:700;color:#18181b" class="text-main">${f.label}</p>
            <p style="margin:2px 0 0;font-size:13px;color:#71717a" class="text-sub">${f.desc}</p>
          </td>
        </tr></table>
      </td></tr>`,
    )
    .join('');

  return {
    theme: {
      gradient: 'linear-gradient(135deg,#6366f1 0%,#ec4899 40%,#f59e0b 100%)',
      emoji: '\u{1F680}',
      title: 'Welcome Aboard!',
      btnColor: '#6366f1',
      btnHover: '#4f46e5',
      accentColor: '#6366f1',
    },
    subject: '\u{1F680} Houston, we have a developer! Welcome to Architecto',
    preheader: `${name} just joined Architecto! Start learning system design free.`,
    body: `
        <h2 style="margin:0 0 8px;font-size:22px;color:#18181b;font-weight:800" class="text-main">Houston, we have ${name}! \u{1F468}\u{200D}\u{1F680}</h2>
        <p style="margin:0 0 24px;color:#52525b;line-height:1.7;font-size:15px" class="text-sub">
          You've just joined the most fun way to master system design. We built this for engineers like you who love building things right.
        </p>

        <div style="background:linear-gradient(135deg,#faf5ff,#eef2ff);border:1px solid #e9d5ff;border-radius:12px;padding:16px;margin:0 0 20px">
          <p style="margin:0 0 12px;font-size:13px;font-weight:700;color:#6366f1;text-transform:uppercase;letter-spacing:1px">\u{2728} Your superpowers</p>
          <table role="presentation" style="border-collapse:collapse;width:100%">${featuresHtml}</table>
        </div>

        <div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:12px;padding:16px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:30px;font-weight:800;color:#059669;letter-spacing:-1px">Free to start</p>
          <p style="margin:4px 0 0;font-size:13px;color:#065f46;font-weight:600">All 111 learning tracks + your first system design \u{26A1}</p>
        </div>

        ${btn(`${frontendUrl}/dashboard`, '\u{1F3AF} Launch Dashboard', '#6366f1', '#4f46e5')}

        <p style="margin:16px 0 0;font-size:13px;color:#a1a1aa;text-align:center" class="text-sub">
          Pro tip: Try "Design a ride-sharing platform" to see the magic \u{2728}
        </p>
      `,
    text: `Welcome to Architecto, ${name}! Learn system design free across 111 tracks, then design your first system: ${frontendUrl}/dashboard`,
  };
}
