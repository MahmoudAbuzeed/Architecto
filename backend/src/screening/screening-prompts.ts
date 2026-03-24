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
