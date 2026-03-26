export function buildBlueprintPrompt(industry: string, role: string, level: string): string {
  return [
    `You are an expert technical hiring consultant. Generate an interview blueprint for:`,
    `Industry: ${industry}`,
    `Role: ${role}`,
    `Level: ${level}`,
    ``,
    `Based on your knowledge of ${industry} companies and what they need from a ${role} at the ${level} level, generate a JSON response:`,
    `{`,
    `  "phases": [`,
    `    { "name": "phase name", "durationMinutes": 15, "description": "what to evaluate", "questions": ["sample question 1", "sample question 2"] }`,
    `  ],`,
    `  "scoringCriteria": {`,
    `    "technicalDepth": { "weight": 0.25, "description": "..." },`,
    `    "systemDesign": { "weight": 0.25, "description": "..." },`,
    `    "industryKnowledge": { "weight": 0.20, "description": "..." },`,
    `    "communication": { "weight": 0.15, "description": "..." },`,
    `    "problemSolving": { "weight": 0.15, "description": "..." }`,
    `  },`,
    `  "redFlags": ["list of disqualifying signals"],`,
    `  "focusAreas": ["specific ${industry} topics to probe"]`,
    `}`,
    ``,
    `Return ONLY valid JSON.`,
  ].join('\n');
}

export function buildCompanyStandardsPrompt(data: {
  companyName: string;
  industry: string;
  companySize?: string;
  companyDescription?: string;
  keyValues?: string[];
  primaryTech?: string[];
}): string {
  return [
    `You are an expert HR consultant. Based on the following company information, generate comprehensive hiring standards.`,
    ``,
    `Company: ${data.companyName}`,
    `Industry: ${data.industry}`,
    data.companySize ? `Size: ${data.companySize}` : '',
    data.companyDescription ? `Description: ${data.companyDescription}` : '',
    data.keyValues?.length ? `Core Values: ${data.keyValues.join(', ')}` : '',
    data.primaryTech?.length ? `Primary Technologies: ${data.primaryTech.join(', ')}` : '',
    ``,
    `Generate company hiring standards as JSON:`,
    `{`,
    `  "cultureValues": ["3-5 culture values that matter for hiring"],`,
    `  "techStack": ["primary technologies/tools this company likely uses"],`,
    `  "mustHaveSkills": ["5-8 must-have skills for any technical hire"],`,
    `  "niceToHaveSkills": ["5-8 nice-to-have skills"],`,
    `  "experienceRange": "typical experience range e.g. '3-7 years'",`,
    `  "educationPreference": "e.g. 'CS degree preferred, bootcamp ok with strong portfolio'",`,
    `  "workStyle": "e.g. 'fast-paced startup, collaborative, agile sprints'"`,
    `}`,
    ``,
    `Return ONLY valid JSON.`,
  ].filter(Boolean).join('\n');
}

export function buildCvAnalysisWithStandardsPrompt(
  industry: string,
  role: string,
  standards?: {
    cultureValues?: string[];
    techStack?: string[];
    mustHaveSkills?: string[];
    niceToHaveSkills?: string[];
    experienceRange?: string;
    workStyle?: string;
  },
): string {
  const standardsSection = standards ? [
    ``,
    `Company Hiring Standards:`,
    standards.mustHaveSkills?.length ? `- Must-Have Skills: ${standards.mustHaveSkills.join(', ')}` : '',
    standards.niceToHaveSkills?.length ? `- Nice-to-Have Skills: ${standards.niceToHaveSkills.join(', ')}` : '',
    standards.techStack?.length ? `- Tech Stack: ${standards.techStack.join(', ')}` : '',
    standards.experienceRange ? `- Experience Range: ${standards.experienceRange}` : '',
    standards.cultureValues?.length ? `- Culture Values: ${standards.cultureValues.join(', ')}` : '',
    standards.workStyle ? `- Work Style: ${standards.workStyle}` : '',
  ].filter(Boolean).join('\n') : '';

  return [
    `Analyze this CV/resume for a ${role} position at a ${industry} company.`,
    standardsSection,
    ``,
    `Evaluate the candidate against BOTH the role requirements AND the company standards above.`,
    ``,
    `Return JSON:`,
    `{`,
    `  "fitScore": 0-100,`,
    `  "strengths": ["..."],`,
    `  "concerns": ["..."],`,
    `  "skillsMatch": { "matched": ["..."], "missing": ["..."] },`,
    `  "experienceRelevance": "high|medium|low",`,
    `  "cultureFit": "high|medium|low",`,
    `  "summary": "2-3 sentence assessment"`,
    `}`,
    ``,
    `Return ONLY valid JSON.`,
  ].join('\n');
}

export function buildCvAnalysisPrompt(cvText: string, industry: string, role: string): string {
  return [
    `Analyze this CV for a ${role} position at a ${industry} company.`,
    ``,
    `CV Content:`,
    `"""`,
    cvText,
    `"""`,
    ``,
    `Return JSON:`,
    `{`,
    `  "fitScore": 0-100,`,
    `  "strengths": ["..."],`,
    `  "concerns": ["..."],`,
    `  "skillsMatch": { "matched": ["..."], "missing": ["..."] },`,
    `  "experienceRelevance": "high|medium|low",`,
    `  "summary": "2-3 sentence assessment"`,
    `}`,
    ``,
    `Return ONLY valid JSON.`,
  ].join('\n');
}

export function buildScoringPrompt(
  interviewData: object,
  blueprint: { industry: string; role: string; scoringCriteria: object },
): string {
  return [
    `Score this candidate interview for a ${blueprint.role} position in the ${blueprint.industry} industry.`,
    ``,
    `Scoring Criteria: ${JSON.stringify(blueprint.scoringCriteria)}`,
    ``,
    `Interview Responses: ${JSON.stringify(interviewData)}`,
    ``,
    `Return JSON:`,
    `{`,
    `  "overallScore": 0-100,`,
    `  "dimensionScores": { "dimension": { "score": 0-10, "feedback": "..." } },`,
    `  "strengths": ["..."],`,
    `  "concerns": ["..."],`,
    `  "recommendation": "STRONG_YES|YES|MAYBE|NO|STRONG_NO",`,
    `  "summary": "3-4 sentence executive summary",`,
    `  "suggestedFollowUp": ["topics for human interview round"]`,
    `}`,
    ``,
    `Return ONLY valid JSON.`,
  ].join('\n');
}
