import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export interface InterviewCompleteData {
  questionTitle: string;
  overallScore: number;
  strengths: string[];
  improvements: string[];
  sessionId: string;
}

export function interviewCompleteTemplate(
  name: string,
  frontendUrl: string,
  data: InterviewCompleteData,
): BuiltTemplate {
  const isGreat = data.overallScore >= 7.5;
  const isOkay = data.overallScore >= 5;
  const scoreGradient = isGreat
    ? 'linear-gradient(135deg,#059669 0%,#10b981 50%,#34d399 100%)'
    : isOkay
      ? 'linear-gradient(135deg,#d97706 0%,#f59e0b 50%,#fbbf24 100%)'
      : 'linear-gradient(135deg,#dc2626 0%,#ef4444 50%,#f87171 100%)';
  const scoreEmoji = isGreat ? '\u{1F3C6}' : isOkay ? '\u{1F4AA}' : '\u{1F4A1}';
  const scoreMessage = isGreat
    ? "Crushed it! You're interview-ready!"
    : isOkay
      ? "Solid performance! A bit more practice and you'll nail it."
      : 'Great learning experience! Every pro started here.';
  const scoreBg = isGreat ? '#dcfce7' : isOkay ? '#fef9c3' : '#fee2e2';
  const scoreTextColor = isGreat ? '#065f46' : isOkay ? '#713f12' : '#7f1d1d';
  const scoreBadgeBg = isGreat ? '#059669' : isOkay ? '#d97706' : '#dc2626';

  const theme = {
    gradient: scoreGradient,
    emoji: scoreEmoji,
    title: 'Interview Results',
    btnColor: isGreat ? '#059669' : isOkay ? '#d97706' : '#6366f1',
    btnHover: isGreat ? '#047857' : isOkay ? '#b45309' : '#4f46e5',
    accentColor: isGreat ? '#059669' : isOkay ? '#d97706' : '#dc2626',
  };

  const strengthsHtml = data.strengths
    .slice(0, 3)
    .map(
      (s) =>
        `<tr><td style="padding:4px 0"><span style="color:#059669;font-size:14px">\u{2705}</span> <span style="font-size:14px;color:#18181b" class="text-main">${s}</span></td></tr>`,
    )
    .join('');
  const improvementsHtml = data.improvements
    .slice(0, 3)
    .map(
      (s) =>
        `<tr><td style="padding:4px 0"><span style="color:#f59e0b;font-size:14px">\u{1F4A1}</span> <span style="font-size:14px;color:#18181b" class="text-main">${s}</span></td></tr>`,
    )
    .join('');

  return {
    theme,
    subject: `${scoreEmoji} ${data.questionTitle} - ${data.overallScore.toFixed(1)}/10`,
    preheader: `${name} scored ${data.overallScore.toFixed(1)}/10 on "${data.questionTitle}"`,
    body: `
        <h2 style="margin:0 0 4px;font-size:18px;color:#18181b;font-weight:700" class="text-main">${data.questionTitle}</h2>
        <p style="margin:0 0 20px;font-size:14px;color:#71717a" class="text-sub">${scoreMessage}</p>

        <div style="background:${scoreBg};border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <div style="display:inline-block;background:${scoreBadgeBg};color:#fff;font-size:32px;font-weight:800;padding:12px 28px;border-radius:16px;letter-spacing:-1px;animation:pulse 2s ease-in-out infinite">
            ${data.overallScore.toFixed(1)}<span style="font-size:18px;font-weight:400;opacity:.8">/10</span>
          </div>
          <p style="margin:8px 0 0;font-size:12px;color:${scoreTextColor};font-weight:600">\u{2B50} Overall Score</p>
        </div>

        ${
          data.strengths.length
            ? `
        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:14px 16px;margin:0 0 12px">
          <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#059669">\u{1F4AA} Strengths</p>
          <table role="presentation" style="border-collapse:collapse;width:100%">${strengthsHtml}</table>
        </div>`
            : ''
        }

        ${
          data.improvements.length
            ? `
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:14px 16px;margin:0 0 20px">
          <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#d97706">\u{1F680} Areas to Level Up</p>
          <table role="presentation" style="border-collapse:collapse;width:100%">${improvementsHtml}</table>
        </div>`
            : ''
        }

        ${btn(`${frontendUrl}/interview/results/${data.sessionId}`, '\u{1F4CA} View Full Breakdown', theme.btnColor, theme.btnHover)}
      `,
    text: `Interview Results: ${data.questionTitle} - ${data.overallScore.toFixed(1)}/10. View: ${frontendUrl}/interview/results/${data.sessionId}`,
  };
}
