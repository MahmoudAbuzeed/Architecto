import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export interface AnalysisCompleteData {
  projectName: string;
  overallScore: number | null;
  reportId: string;
}

export function analysisCompleteTemplate(
  name: string,
  frontendUrl: string,
  data: AnalysisCompleteData,
): BuiltTemplate {
  const score = data.overallScore ?? 0;
  const scoreText =
    data.overallScore !== null ? `${data.overallScore.toFixed(1)}/10` : 'N/A';
  const scoreBadgeBg =
    score >= 7.5 ? '#0891b2' : score >= 5 ? '#0284c7' : '#6366f1';

  return {
    theme: {
      gradient: 'linear-gradient(135deg,#0e7490 0%,#06b6d4 50%,#22d3ee 100%)',
      emoji: '\u{1F52C}',
      title: 'Analysis Complete',
      btnColor: '#0891b2',
      btnHover: '#0e7490',
      accentColor: '#0891b2',
    },
    subject: `\u{1F52C} ${data.projectName} - Architecture Score: ${scoreText}`,
    preheader: `${name}, your architecture analysis for ${data.projectName} is ready!`,
    body: `
        <h2 style="margin:0 0 4px;font-size:20px;color:#18181b;font-weight:700" class="text-main">${data.projectName}</h2>
        <p style="margin:0 0 20px;font-size:14px;color:#71717a" class="text-sub">Your architecture has been X-rayed! Here's the diagnosis \u{1F9EA}</p>

        <div style="background:linear-gradient(135deg,#ecfeff,#cffafe);border-radius:16px;padding:24px;text-align:center;margin:0 0 20px">
          <div style="display:inline-block;background:${scoreBadgeBg};color:#fff;font-size:32px;font-weight:800;padding:12px 28px;border-radius:16px;letter-spacing:-1px">
            ${scoreText}
          </div>
          <p style="margin:8px 0 0;font-size:12px;color:#155e75;font-weight:600">\u{1F3AF} Architecture Health Score</p>
        </div>

        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:14px" class="text-sub">
          Your full report includes component analysis, dependency mapping, scaling recommendations, and actionable improvements.
        </p>

        ${btn(`${frontendUrl}/analyze/${data.reportId}`, '\u{1F50E} View Full Report', '#0891b2', '#0e7490')}
      `,
    text: `Analysis complete for ${data.projectName}: ${scoreText}. View report: ${frontendUrl}/analyze/${data.reportId}`,
  };
}
