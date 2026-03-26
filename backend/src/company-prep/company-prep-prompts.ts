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
    `      "learnCategory": "the matching category slug from the list below",`,
    `      "priority": "high|medium|low",`,
    `      "reason": "why this matters for this company"`,
    `    }`,
    `  ],`,
    `  "practiceScenarios": [`,
    `    {`,
    `      "title": "Design scenario title",`,
    `      "description": "Brief scenario description",`,
    `      "difficulty": "easy|medium|hard",`,
    `      "learnCategory": "the matching category slug from the list below",`,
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
    `IMPORTANT CONSTRAINTS:`,
    `- focusAreas: include exactly 5 items (mix of high/medium priority)`,
    `- practiceScenarios: include exactly 4 items`,
    `- tipsAndInsights: include exactly 4 tips`,
    `- Keep "reason" and "description" fields SHORT (1-2 sentences max)`,
    ``,
    `For each focusArea and practiceScenario, set "learnCategory" to the BEST matching slug from this list:`,
    `SYSTEM_DESIGN, DISTRIBUTED_SYSTEMS, MICROSERVICES, API_DESIGN, DATABASE_DESIGN, CACHING_STRATEGIES, EVENT_DRIVEN, CLOUD_ARCHITECTURE, DDD, MESSAGING_SYSTEMS, SERVERLESS,`,
    `FRONTEND, BACKEND, FULLSTACK, REACT_ECOSYSTEM, TYPESCRIPT, WEB_PERFORMANCE, GRAPHQL, REALTIME_WEB, CSS_ARCHITECTURE, PWA, ACCESSIBILITY,`,
    `MOBILE, IOS, ANDROID, FLUTTER, REACT_NATIVE, CROSS_PLATFORM, MOBILE_ARCHITECTURE,`,
    `AI_ML, NLP, DEEP_LEARNING, GENERATIVE_AI, DATA_SCIENCE, COMPUTER_VISION, MLOPS, BIG_DATA, RECOMMENDER_SYSTEMS,`,
    `DEVOPS, KUBERNETES, DOCKER, TERRAFORM, CLOUD_PLATFORMS, CI_CD, SRE, OBSERVABILITY, LINUX, NETWORKING,`,
    `ALGORITHMS, DATA_STRUCTURES, DESIGN_PATTERNS, OOP, CLEAN_CODE, CONCURRENCY, DATABASES_FUNDAMENTALS, COMPUTER_NETWORKS, SOFTWARE_ENGINEERING, FUNCTIONAL_PROGRAMMING,`,
    `TESTING, TDD, AUTOMATION, API_TESTING, PERFORMANCE_TESTING, SECURITY_TESTING,`,
    `SECURITY, DATA_ENGINEERING, SCRUM_MASTER, PRODUCT_STRATEGY, UX_DESIGN, UI_DESIGN`,
    ``,
    `Return ONLY valid JSON, no markdown or explanation.`,
  );

  return parts.join('\n');
}
