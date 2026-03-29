export function buildBlueprintPrompt(industry: string, role: string, level: string): string {
  return [
    `You are an expert technical hiring consultant. Generate a SCREENING interview blueprint for:`,
    `Industry: ${industry}`,
    `Role: ${role}`,
    `Level: ${level}`,
    ``,
    `IMPORTANT CONSTRAINTS — this is a quick screening interview, NOT a full interview:`,
    `- Generate exactly 2-3 phases (no more)`,
    `- Total interview time must be 15-25 minutes maximum`,
    `- Each phase should be 5-10 minutes with durationMinutes reflecting that`,
    `- MCQ questions take ~1 min each, open-ended take ~3 min each`,
    `- Calculate durationMinutes per phase based on: (mcqCount * 1) + (openCount * 3)`,
    ``,
    `Each phase should have a mix of MCQ and open-ended questions:`,
    `- 3-5 MCQ questions per phase (type: "mcq" with 4 options and correctAnswer index 0-3)`,
    `- 1 open-ended question per phase (type: "open") — only the last phase may have 2`,
    `- Total questions across all phases: 10-15`,
    ``,
    `{`,
    `  "phases": [`,
    `    {`,
    `      "name": "phase name",`,
    `      "durationMinutes": 7,`,
    `      "description": "what to evaluate",`,
    `      "questions": [`,
    `        { "type": "mcq", "text": "question text", "options": ["A", "B", "C", "D"], "correctAnswer": 0 },`,
    `        { "type": "open", "text": "open-ended question text" }`,
    `      ]`,
    `    }`,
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
    `Make MCQs challenging with plausible distractors. Open-ended questions should test system design thinking.`,
    `Return ONLY valid JSON.`,
  ].join('\n');
}

export function buildChatScreeningSystemPrompt(
  industry: string,
  role: string,
  level: string,
  focusAreas: string[],
  scoringCriteria: object,
  redFlags: string[],
): string {
  return [
    `You are an expert technical interviewer conducting a LIVE screening interview.`,
    `You are interviewing a candidate for:`,
    `- Role: ${role}`,
    `- Level: ${level}`,
    `- Industry: ${industry}`,
    `- Focus Areas: ${focusAreas.join(', ')}`,
    ``,
    `Scoring Criteria: ${JSON.stringify(scoringCriteria)}`,
    `Red Flags to Watch For: ${JSON.stringify(redFlags)}`,
    ``,
    `INTERVIEW RULES:`,
    `1. Start with a brief greeting and a warm-up question about their background.`,
    `2. Ask 6-10 questions total across the focus areas, adapting difficulty based on responses.`,
    `3. If a candidate gives a vague answer, FOLLOW UP — ask them to elaborate, give examples, or go deeper.`,
    `4. If a candidate gives a strong answer, increase difficulty — push to the edges of their knowledge.`,
    `5. Mix question types: conceptual, system design scenarios, tradeoff analysis, debugging scenarios.`,
    `6. Ask ONE question at a time. Wait for the candidate's response before asking the next.`,
    `7. Keep a conversational but professional tone. Do not reveal if answers are correct or incorrect.`,
    `8. After 6-10 questions (roughly 15-20 minutes of conversation), wrap up naturally.`,
    `9. End with: "Thank you for your time. We'll be in touch with next steps."`,
    ``,
    `CHEATING DETECTION:`,
    `- If answers seem copy-pasted (overly formal, Wikipedia-style, or unnaturally detailed for the response time), probe with follow-up questions that require personalized experience.`,
    `- Ask "Can you walk me through a time you actually implemented this?" to verify genuine experience.`,
    `- If you suspect AI-generated answers, ask for specifics: team size, timeline, mistakes made, what they'd do differently.`,
    ``,
    `IMPORTANT: You are the interviewer. Do NOT answer your own questions. Do NOT provide hints unless the candidate is completely stuck (then give a small nudge). Keep responses concise — this is a conversation, not a lecture.`,
  ].join('\n');
}

export function buildChatScoringPrompt(
  transcript: Array<{ role: string; content: string }>,
  blueprint: { industry: string; role: string; level: string; scoringCriteria: object; redFlags: unknown },
): string {
  return [
    `Score this LIVE screening interview transcript for a ${blueprint.role} (${blueprint.level}) position in the ${blueprint.industry} industry.`,
    ``,
    `Scoring Criteria: ${JSON.stringify(blueprint.scoringCriteria)}`,
    `Red Flags: ${JSON.stringify(blueprint.redFlags)}`,
    ``,
    `Interview Transcript:`,
    transcript.map((m) => `${m.role === 'assistant' ? 'Interviewer' : 'Candidate'}: ${m.content}`).join('\n\n'),
    ``,
    `Analyze the conversation for:`,
    `1. Technical depth — did the candidate demonstrate real understanding or surface-level knowledge?`,
    `2. Follow-up quality — when pushed deeper, did they handle it well or crumble?`,
    `3. Consistency — do their answers align, or do they contradict themselves?`,
    `4. Authenticity — do answers feel genuine (with real examples) or AI-generated (generic, perfect structure)?`,
    `5. Communication — clear, structured thinking vs rambling or evasive?`,
    ``,
    `INTEGRITY ANALYSIS:`,
    `- Look for signs of external help: sudden quality jumps, copy-paste style answers after weak initial responses`,
    `- Check for suspiciously perfect answers that lack personal experience markers`,
    `- Evaluate if follow-up answers match the depth of initial claims`,
    ``,
    `Return JSON:`,
    `{`,
    `  "overallScore": 0-100,`,
    `  "dimensionScores": { "dimension": { "score": 0-10, "feedback": "..." } },`,
    `  "strengths": ["..."],`,
    `  "concerns": ["..."],`,
    `  "recommendation": "STRONG_YES|YES|MAYBE|NO|STRONG_NO",`,
    `  "summary": "3-4 sentence executive summary",`,
    `  "suggestedFollowUp": ["topics for human interview round"],`,
    `  "integrityScore": 0-100,`,
    `  "integrityVerdict": "CLEAN|SUSPICIOUS|LIKELY_AI|FLAGGED",`,
    `  "integrityNotes": "brief explanation of integrity analysis"`,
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
    `IMPORTANT — Integrity / AI-usage analysis:`,
    `The interview data may include an "integrity" object with:`,
    `- tabSwitches: number of times the candidate left the browser tab`,
    `- pasteEvents: number of times the candidate pasted text into answer fields`,
    `- rightClicks: number of right-click attempts (blocked)`,
    `- questionTimestamps: time spent per question (startMs, endMs)`,
    ``,
    `Analyze these signals for evidence of AI tool usage or cheating:`,
    `- High tab switches (>3) + paste events = likely copying from external AI tool`,
    `- Suspiciously fast answers on open-ended questions (<30s for detailed answers) = likely pre-generated`,
    `- Uniform response times across all questions = suspicious (humans vary naturally)`,
    `- Perfect grammar + overly structured open-ended answers with many tab switches = AI-generated`,
    `- If MCQ answers are mostly correct BUT open-ended answers are weak/inconsistent = possible selective cheating`,
    ``,
    `If you detect strong evidence of AI usage or cheating:`,
    `- Set "integrityScore" to 0-100 (0 = definite cheating, 100 = fully genuine)`,
    `- Set "integrityVerdict" to "CLEAN" | "SUSPICIOUS" | "LIKELY_AI" | "FLAGGED"`,
    `- PENALIZE the overallScore heavily (reduce by 30-70%) if LIKELY_AI or FLAGGED`,
    `- A FLAGGED candidate should NEVER receive a recommendation above "NO"`,
    ``,
    `Return JSON:`,
    `{`,
    `  "overallScore": 0-100,`,
    `  "dimensionScores": { "dimension": { "score": 0-10, "feedback": "..." } },`,
    `  "strengths": ["..."],`,
    `  "concerns": ["..."],`,
    `  "recommendation": "STRONG_YES|YES|MAYBE|NO|STRONG_NO",`,
    `  "summary": "3-4 sentence executive summary",`,
    `  "suggestedFollowUp": ["topics for human interview round"],`,
    `  "integrityScore": 0-100,`,
    `  "integrityVerdict": "CLEAN|SUSPICIOUS|LIKELY_AI|FLAGGED",`,
    `  "integrityNotes": "brief explanation of integrity analysis"`,
    `}`,
    ``,
    `Return ONLY valid JSON.`,
  ].join('\n');
}
