export function buildCompanyPrepPrompt(
  companyName: string,
  industry?: string,
  jobDescription?: string,
  companyUrl?: string,
): string {
  const parts = [
    `You are an expert system design interview coach. Generate a personalized interview preparation plan for a candidate targeting:`,
    ``,
    `Company: ${companyName}`,
  ];

  if (industry) parts.push(`Industry: ${industry}`);
  if (companyUrl) parts.push(`Company website: ${companyUrl}`);
  if (jobDescription) {
    parts.push(``, `Job Description:`, `"""`, jobDescription, `"""`);
  }

  parts.push(
    ``,
    `Based on your knowledge of this company and industry, generate a JSON response with this exact structure:`,
    `{`,
    `  "companyProfile": {`,
    `    "techStack": ["known technologies this company uses"],`,
    `    "engineeringCulture": "brief description of their engineering culture",`,
    `    "interviewStyle": "what their system design interviews are known for"`,
    `  },`,
    `  "focusAreas": [`,
    `    {`,
    `      "topic": "topic name (e.g., Payment Processing Architecture)",`,
    `      "priority": "high|medium|low",`,
    `      "reason": "why this matters for this company"`,
    `    }`,
    `  ],`,
    `  "practiceScenarios": [`,
    `    {`,
    `      "title": "Design scenario title",`,
    `      "description": "Brief scenario description",`,
    `      "difficulty": "easy|medium|hard",`,
    `      "keyTopics": ["relevant topics to cover"]`,
    `    }`,
    `  ],`,
    `  "scoringWeights": {`,
    `    "systemDesignQuality": 0.25,`,
    `    "scalabilityThinking": 0.20,`,
    `    "industryKnowledge": 0.20,`,
    `    "communication": 0.15,`,
    `    "tradeoffAnalysis": 0.20`,
    `  },`,
    `  "tipsAndInsights": ["company-specific interview tips"]`,
    `}`,
    ``,
    `Return ONLY valid JSON, no markdown or explanation.`,
  );

  return parts.join('\n');
}
