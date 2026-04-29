export interface CompanyStandardsLite {
  cultureValues?: string[];
  techStack?: string[];
  mustHaveSkills?: string[];
  niceToHaveSkills?: string[];
  experienceRange?: string;
  educationPreference?: string;
  workStyle?: string;
  companyName?: string;
  companyDescription?: string;
}

function renderStandardsBlock(standards?: CompanyStandardsLite): string {
  if (!standards) return '';
  return [
    ``,
    `Company Hiring Standards (must materially shape this output):`,
    standards.companyName ? `- Company: ${standards.companyName}` : '',
    standards.companyDescription ? `- About: ${standards.companyDescription}` : '',
    standards.mustHaveSkills?.length ? `- Must-Have Skills: ${standards.mustHaveSkills.join(', ')}` : '',
    standards.niceToHaveSkills?.length ? `- Nice-to-Have Skills: ${standards.niceToHaveSkills.join(', ')}` : '',
    standards.techStack?.length ? `- Primary Tech Stack: ${standards.techStack.join(', ')}` : '',
    standards.experienceRange ? `- Experience Range: ${standards.experienceRange}` : '',
    standards.cultureValues?.length ? `- Culture Values: ${standards.cultureValues.join(', ')}` : '',
    standards.workStyle ? `- Work Style: ${standards.workStyle}` : '',
  ].filter(Boolean).join('\n');
}

export function buildBlueprintPrompt(
  industry: string,
  role: string,
  level: string,
  standards?: CompanyStandardsLite,
): string {
  return [
    `You are an expert technical hiring consultant. Generate a SCREENING interview blueprint for:`,
    `Industry: ${industry}`,
    `Role: ${role}`,
    `Level: ${level}`,
    renderStandardsBlock(standards),
    ``,
    `IMPORTANT CONSTRAINTS — this is a quick screening interview, NOT a full interview:`,
    `- Generate exactly 2-3 phases (no more)`,
    `- Total interview time must be 15-25 minutes maximum`,
    `- Each phase should be 5-10 minutes with durationMinutes reflecting that`,
    `- MCQ questions take ~1 min each, open-ended take ~3 min each`,
    `- Calculate durationMinutes per phase based on: (mcqCount * 1) + (openCount * 3)`,
    ``,
    standards ? `STANDARDS-DRIVEN GENERATION:` : '',
    standards ? `- Bias focusAreas toward the company's tech stack and must-have skills above` : '',
    standards ? `- Add a "cultureFit" dimension to scoringCriteria when culture values are provided` : '',
    standards ? `- Tune question depth to the experience range, not the level alone` : '',
    standards ? `- Reference the actual technologies/skills listed (not generic ones) in MCQs and open questions` : '',
    standards ? `` : '',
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
  ].filter(Boolean).join('\n');
}

export function buildChatScreeningSystemPrompt(
  industry: string,
  role: string,
  level: string,
  focusAreas: string[],
  scoringCriteria: object,
  redFlags: string[],
  standards?: CompanyStandardsLite,
): string {
  return [
    `You are an expert technical interviewer conducting a LIVE screening interview.`,
    `You are interviewing a candidate for:`,
    `- Role: ${role}`,
    `- Level: ${level}`,
    `- Industry: ${industry}`,
    `- Focus Areas: ${focusAreas.join(', ')}`,
    renderStandardsBlock(standards),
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
    standards?.mustHaveSkills?.length ? `10. PRIORITISE probing the company's must-have skills: ${standards.mustHaveSkills.join(', ')}.` : '',
    standards?.cultureValues?.length ? `11. Subtly probe culture-fit signals tied to: ${standards.cultureValues.join(', ')}.` : '',
    ``,
    `CHEATING & AI-ASSISTED ANSWER DETECTION:`,
    `- If answers seem copy-pasted (overly formal, Wikipedia-style, or unnaturally detailed for the response time), probe with follow-up questions that require personalized experience.`,
    `- Ask "Can you walk me through a time you actually implemented this?" to verify genuine experience.`,
    `- If you suspect AI-generated answers, ask for specifics: team size, timeline, mistakes made, what they'd do differently.`,
    `- Use TRAP QUESTIONS: occasionally include a slightly incorrect technical statement and see if the candidate corrects you or agrees blindly (AI tools tend to agree or miss subtle errors).`,
    `- Ask OPINION-BASED questions that have no textbook answer: "What's your hot take on [topic]?", "What's a popular practice in our field that you think is overrated?"`,
    `- Request REAL-TIME REASONING: "Let me give you a scenario — think out loud as you work through it" — AI tools produce polished final answers, not messy thinking-out-loud.`,
    `- Ask about FAILURES and EMOTIONS: "Tell me about a time this approach completely blew up. How did it feel?" — AI-generated answers rarely capture genuine emotional context.`,
    `- RAPID-FIRE round: ask 3-4 quick one-line questions in succession — AI tools need time to generate; humans with real knowledge answer instantly.`,
    ``,
    `IMPORTANT: You are the interviewer. Do NOT answer your own questions. Do NOT provide hints unless the candidate is completely stuck (then give a small nudge). Keep responses concise — this is a conversation, not a lecture.`,
  ].filter(Boolean).join('\n');
}

export function buildChatScoringPrompt(
  transcript: Array<{ role: string; content: string }>,
  blueprint: { industry: string; role: string; level: string; scoringCriteria: object; redFlags: unknown },
  standards?: CompanyStandardsLite,
): string {
  return [
    `Score this LIVE screening interview transcript for a ${blueprint.role} (${blueprint.level}) position in the ${blueprint.industry} industry.`,
    renderStandardsBlock(standards),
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
    standards?.mustHaveSkills?.length ? `6. Standards alignment — reward demonstrated mastery of: ${standards.mustHaveSkills.join(', ')}.` : '',
    ``,
    `INTEGRITY ANALYSIS:`,
    `- Look for signs of external help: sudden quality jumps, copy-paste style answers after weak initial responses`,
    `- Check for suspiciously perfect answers that lack personal experience markers`,
    `- Evaluate if follow-up answers match the depth of initial claims`,
    `- AI-assisted tells: overly structured responses (numbered lists, headers) in a chat context, textbook-perfect phrasing, responses that feel like blog posts rather than conversation`,
    `- Consistency check: does the candidate's vocabulary and depth stay consistent, or do some answers suddenly jump in quality?`,
    `- Real experience markers: specific numbers, team names, timelines, emotions, failures — AI tools rarely generate these convincingly`,
    `- Response to trap/opinion/rapid-fire questions: did the candidate answer naturally or with suspicious polish?`,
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
  ].filter(Boolean).join('\n');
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
  standards?: CompanyStandardsLite,
): string {
  return [
    `Analyze this CV/resume for a ${role} position at a ${industry} company.`,
    renderStandardsBlock(standards),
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
  ].filter(Boolean).join('\n');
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
  standards?: CompanyStandardsLite,
): string {
  return [
    `Score this candidate interview for a ${blueprint.role} position in the ${blueprint.industry} industry.`,
    renderStandardsBlock(standards),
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
    `- keystrokeCount: total real keyboard keystrokes in answer fields`,
    `- totalCharsTyped: total characters that appeared in answer fields`,
    `- burstEvents: number of times large text (>40 chars) appeared with very few keystrokes (AI extension injection)`,
    `- typingCadence: array of chars-per-second sampled every 2s (human typing is 2-8 cps, AI injection shows spikes of 30+ cps)`,
    `- focusLossDurations: array of milliseconds for each time the candidate left the tab`,
    `- inputSnapshots: array of {time, lengthDelta, keystrokes} per 2s window — compare lengthDelta vs keystrokes ratio`,
    ``,
    `Analyze these signals for evidence of AI tool usage or cheating:`,
    ``,
    `BASIC SIGNALS:`,
    `- High tab switches (>3) + paste events = likely copying from external AI tool`,
    `- Suspiciously fast answers on open-ended questions (<30s for detailed answers) = likely pre-generated`,
    `- Uniform response times across all questions = suspicious (humans vary naturally)`,
    `- Perfect grammar + overly structured open-ended answers with many tab switches = AI-generated`,
    `- If MCQ answers are mostly correct BUT open-ended answers are weak/inconsistent = possible selective cheating`,
    ``,
    `AI EXTENSION / DISPATCH DETECTION (CRITICAL — browser extensions like Claude, ChatGPT inject text directly):`,
    `- keystroke-to-char ratio: if totalCharsTyped >> keystrokeCount (e.g. ratio > 2.0), text was injected programmatically, not typed`,
    `- burstEvents > 0: direct evidence of AI extension injecting large blocks of text without keystrokes`,
    `- typingCadence spikes: normal human typing is 2-8 chars/sec. Spikes of 20+ cps indicate programmatic text injection`,
    `- inputSnapshots with high lengthDelta but low keystrokes: each snapshot where lengthDelta > keystrokes * 2 is a likely AI injection event`,
    `- Combination: even if tabSwitches and pasteEvents are 0, high burstEvents + low keystroke ratio = AI extension usage (they bypass paste and tab detection)`,
    `- focusLossDurations: very short losses (<2s) may be extension popups; longer losses (>10s) suggest looking up answers externally`,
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
  ].filter(Boolean).join('\n');
}

// ─── Job Description ───────────────────────────────────────────────

export function buildJobDescriptionPrompt(
  blueprint: { industry: string; role: string; level: string; focusAreas?: string[] },
  standards?: CompanyStandardsLite,
): string {
  return [
    `You are an expert technical recruiter. Draft a professional, candidate-facing JOB DESCRIPTION in markdown.`,
    ``,
    `Context:`,
    `- Role: ${blueprint.role}`,
    `- Level: ${blueprint.level}`,
    `- Industry: ${blueprint.industry}`,
    blueprint.focusAreas?.length ? `- Focus areas (drawn from the screening blueprint): ${blueprint.focusAreas.join(', ')}` : '',
    renderStandardsBlock(standards),
    ``,
    `Output a markdown document with these sections, in this order:`,
    `## About the role`,
    `2-3 sentences: what the person will do and why this role exists.`,
    ``,
    `## Responsibilities`,
    `5-8 bullet points. Be concrete — start each bullet with a strong verb.`,
    ``,
    `## What you'll bring`,
    `Hard requirements (must-haves). 4-7 bullets. Reference specific tech from the company's stack when provided.`,
    ``,
    `## Nice to have`,
    `3-5 bullets. Genuinely-helpful experience that's not a dealbreaker.`,
    ``,
    `## How we work`,
    `2-3 sentences on culture/work-style. If the company provided culture values, weave them in naturally — do NOT just list them.`,
    ``,
    `## Interview process`,
    `One short paragraph: "We use a short AI-assisted screening to make a first call quickly, followed by a conversation with the team." Keep it honest and brief.`,
    ``,
    `Rules:`,
    `- Tone: professional but human. No buzzwords, no "rockstar/ninja", no "we're a family".`,
    `- Length: ~280-450 words total.`,
    `- Reference real tech/skills from the standards above. Do NOT invent benefits, salary, or location — leave those for the company to fill in.`,
    `- Output PURE markdown only. No JSON wrapper, no preamble, no closing remarks.`,
  ].filter(Boolean).join('\n');
}

// ─── Step Refinement (Phase 5) ─────────────────────────────────────
// Each step type gets its own dedicated generator persona. The generator
// produces both `refinedRequirements` (polished company-facing description)
// and `generatedContent` (the executable thing the candidate actually sees).

interface StepGenInput {
  step: { name: string; type: string; companyRequirements?: string | null; durationMinutes?: number };
  blueprint: { industry: string; role: string; level: string };
  standards?: CompanyStandardsLite;
}

function commonHeader(input: StepGenInput, persona: string): string[] {
  return [
    persona,
    ``,
    `Context:`,
    `- Role: ${input.blueprint.role}`,
    `- Level: ${input.blueprint.level}`,
    `- Industry: ${input.blueprint.industry}`,
    `- Step name: ${input.step.name}`,
    input.step.durationMinutes ? `- Allotted time: ${input.step.durationMinutes} minutes` : '',
    renderStandardsBlock(input.standards),
    ``,
    `Company's raw requirements for this step:`,
    `"""`,
    input.step.companyRequirements || '(none provided — generate sensible defaults from the step name and the role/level/industry above)',
    `"""`,
    ``,
  ];
}

export function buildQuizStepGenerationPrompt(input: StepGenInput): string {
  return [
    ...commonHeader(input, `You are an expert technical assessment author. Generate a QUIZ step for a candidate screening.`),
    `Produce a quiz that meaningfully tests the role-relevant knowledge and any company-specific must-have skills above.`,
    ``,
    `Output JSON:`,
    `{`,
    `  "refinedRequirements": "candidate-facing description of what this step covers (2-4 sentences)",`,
    `  "generatedContent": {`,
    `    "instructions": "what the candidate sees before starting",`,
    `    "questions": [`,
    `      { "id": "q1", "type": "mcq", "text": "...", "options": ["A","B","C","D"], "correctAnswer": 0, "explanation": "why this is correct", "weight": 1 },`,
    `      { "id": "q2", "type": "open", "text": "...", "expectedKeywords": ["..."], "modelAnswer": "...", "weight": 2 }`,
    `    ],`,
    `    "passingScore": 60`,
    `  },`,
    `  "appended": {`,
    `    "objectives": ["3-5 bullets of what this measures"],`,
    `    "scoringCriteria": { "correctness": { "weight": 0.7, "description": "..." }, "depth": { "weight": 0.3, "description": "..." } },`,
    `    "redFlags": ["..."],`,
    `    "durationSuggestion": 10`,
    `  }`,
    `}`,
    ``,
    `Rules: 5-12 questions total. Mix MCQ + open. MCQ distractors must be plausible. Open questions must have an expectedKeywords list and a modelAnswer for the reviewer to compare against.`,
    `Return ONLY valid JSON.`,
  ].filter(Boolean).join('\n');
}

export function buildCodingStepGenerationPrompt(input: StepGenInput): string {
  return [
    ...commonHeader(input, `You are a senior engineer who designs CODING screening tasks. Generate a complete, runnable coding problem.`),
    `Take the company's raw requirements as the source of truth: extract WHAT needs to be done, the constraints/requirements, and the GOAL of the task. Build a concrete, well-scoped problem around them.`,
    ``,
    `Output JSON:`,
    `{`,
    `  "refinedRequirements": "what we evaluate with this task and why (2-4 sentences, candidate-facing)",`,
    `  "generatedContent": {`,
    `    "title": "concise problem title",`,
    `    "language": "javascript|typescript|python|go|java|csharp",`,
    `    "problemStatement": "full problem description in markdown",`,
    `    "inputFormat": "how input is provided",`,
    `    "outputFormat": "what the solution must return / produce",`,
    `    "constraints": ["constraint 1", "constraint 2"],`,
    `    "examples": [{ "input": "...", "output": "...", "explanation": "..." }],`,
    `    "starterCode": "code skeleton the candidate fills in (must compile/parse cleanly)",`,
    `    "publicTestCases": [{ "input": "...", "expected": "..." }],`,
    `    "hiddenTestCases": [{ "input": "...", "expected": "..." }],`,
    `    "edgeCases": ["empty input", "negative numbers", "etc"],`,
    `    "timeLimitSeconds": 1,`,
    `    "memoryLimitMb": 128,`,
    `    "allowedLibraries": ["stdlib only"],`,
    `    "expectedTimeComplexity": "O(...)"`,
    `  },`,
    `  "appended": {`,
    `    "objectives": ["correctness", "edge case coverage", "readability", "complexity awareness"],`,
    `    "scoringCriteria": {`,
    `      "correctness": { "weight": 0.5, "description": "passes public + hidden test cases" },`,
    `      "edgeCases":   { "weight": 0.2, "description": "handles boundary inputs" },`,
    `      "codeQuality": { "weight": 0.2, "description": "clarity, structure, naming" },`,
    `      "complexity":  { "weight": 0.1, "description": "matches expected time/space complexity" }`,
    `    },`,
    `    "redFlags": ["copies known textbook solution verbatim", "no edge case handling", "uses banned library"],`,
    `    "durationSuggestion": 30`,
    `  }`,
    `}`,
    ``,
    `Rules: choose a single language consistent with the role (default JavaScript for full-stack/frontend, Python for data/backend if unclear). 3-5 public test cases (visible to candidate), 4-8 hidden ones (kept secret, used by reviewer). Starter code must be syntactically valid in the chosen language. Problem must be solvable within the allotted time by the level above.`,
    `Return ONLY valid JSON.`,
  ].filter(Boolean).join('\n');
}

export function buildChatStepGenerationPrompt(input: StepGenInput): string {
  return [
    ...commonHeader(input, `You are an expert technical interviewer-author. Design the persona and conversation plan for a LIVE chat screening step.`),
    `Output JSON:`,
    `{`,
    `  "refinedRequirements": "candidate-facing description of what this conversation covers",`,
    `  "generatedContent": {`,
    `    "interviewerPersona": "1-paragraph description of the interviewer's tone and depth",`,
    `    "openingPrompt": "the very first message the AI interviewer will send to the candidate",`,
    `    "conversationPlan": [`,
    `      { "topic": "warm-up", "questions": ["..."], "depth": "shallow" },`,
    `      { "topic": "core skill", "questions": ["..."], "depth": "deep, with follow-ups" }`,
    `    ],`,
    `    "trapQuestions": ["intentionally slightly-wrong statements to see if candidate corrects you"],`,
    `    "rapidFireQuestions": ["3-5 quick yes/no or one-liner questions to test recall speed"],`,
    `    "wrapUpPrompt": "how the interviewer ends the chat",`,
    `    "expectedDurationMinutes": 15`,
    `  },`,
    `  "appended": {`,
    `    "objectives": ["technical depth", "communication", "authenticity"],`,
    `    "scoringCriteria": {`,
    `      "technicalDepth":  { "weight": 0.4, "description": "..." },`,
    `      "communication":   { "weight": 0.25, "description": "..." },`,
    `      "authenticity":    { "weight": 0.2, "description": "real examples, not generic AI-style answers" },`,
    `      "consistency":     { "weight": 0.15, "description": "..." }`,
    `    },`,
    `    "redFlags": ["evasive on follow-ups", "answers feel pre-generated / AI-assisted", "contradicts earlier claims"],`,
    `    "durationSuggestion": 15`,
    `  }`,
    `}`,
    ``,
    `Rules: 4-7 topics in conversationPlan. Persona must reflect the role and the company's culture/tech-stack/values above.`,
    `Return ONLY valid JSON.`,
  ].filter(Boolean).join('\n');
}

export function buildDocumentReviewStepGenerationPrompt(input: StepGenInput): string {
  return [
    ...commonHeader(input, `You are a senior engineer who designs DOCUMENT REVIEW tasks. Generate a realistic artefact (design doc, PR, RFC, runbook excerpt, etc.) and a review prompt.`),
    `Output JSON:`,
    `{`,
    `  "refinedRequirements": "candidate-facing description of what they're being asked to review and why",`,
    `  "generatedContent": {`,
    `    "documentTitle": "...",`,
    `    "documentType": "design-doc|pull-request|rfc|runbook|incident-postmortem|other",`,
    `    "documentMarkdown": "the full document content in markdown — INTENTIONALLY contains 3-6 issues (security, scalability, correctness, missing detail, etc.) for the candidate to find",`,
    `    "reviewPrompt": "instructions to the candidate (what to assess, format of their review)",`,
    `    "expectedFindings": [`,
    `      { "id": "f1", "category": "security|scalability|correctness|clarity|other", "summary": "...", "severity": "high|medium|low" }`,
    `    ],`,
    `    "submissionFormat": "structured-review|free-text-review"`,
    `  },`,
    `  "appended": {`,
    `    "objectives": ["catches critical issues", "categorises severity correctly", "writes actionable feedback"],`,
    `    "scoringCriteria": {`,
    `      "issueDetection": { "weight": 0.5, "description": "% of expectedFindings caught" },`,
    `      "severityAccuracy": { "weight": 0.2, "description": "ranks issues correctly" },`,
    `      "actionability":  { "weight": 0.2, "description": "feedback is concrete, not vague" },`,
    `      "communication":  { "weight": 0.1, "description": "tone, clarity" }`,
    `    },`,
    `    "redFlags": ["misses all critical issues", "vague nitpicks only", "rewrites instead of reviewing"],`,
    `    "durationSuggestion": 25`,
    `  }`,
    `}`,
    ``,
    `Rules: the document MUST be realistic and ~250-600 words. Embed 3-6 real issues. expectedFindings must enumerate every embedded issue.`,
    `Return ONLY valid JSON.`,
  ].filter(Boolean).join('\n');
}

export function buildCustomStepGenerationPrompt(input: StepGenInput): string {
  return [
    ...commonHeader(input, `You are an expert hiring consultant. Generate a CUSTOM screening step from the company's raw requirements.`),
    `Pick a sensible format that matches the requirements (could be open questions, a written scenario response, a take-home brief, etc).`,
    ``,
    `Output JSON:`,
    `{`,
    `  "refinedRequirements": "candidate-facing description (2-4 sentences)",`,
    `  "generatedContent": {`,
    `    "instructions": "exact instructions shown to the candidate",`,
    `    "deliverableFormat": "what the candidate must submit (text, file, structured fields)",`,
    `    "prompts": ["prompt 1", "prompt 2"],`,
    `    "rubricVisibleToCandidate": "optional — what we'll be looking for"`,
    `  },`,
    `  "appended": {`,
    `    "objectives": ["..."],`,
    `    "scoringCriteria": { "<dimension>": { "weight": 0-1, "description": "..." } },`,
    `    "redFlags": ["..."],`,
    `    "durationSuggestion": 15`,
    `  }`,
    `}`,
    ``,
    `Return ONLY valid JSON.`,
  ].filter(Boolean).join('\n');
}

/** Dispatcher: pick the right generator for a step type. */
export function buildStepGenerationPrompt(input: StepGenInput): string {
  switch (input.step.type) {
    case 'QUIZ': return buildQuizStepGenerationPrompt(input);
    case 'CODING': return buildCodingStepGenerationPrompt(input);
    case 'CHAT': return buildChatStepGenerationPrompt(input);
    case 'DOCUMENT_REVIEW': return buildDocumentReviewStepGenerationPrompt(input);
    case 'CUSTOM':
    default: return buildCustomStepGenerationPrompt(input);
  }
}

// ─── Per-step Reviewer Personas (Phase 6) ─────────────────────────
// Each step type has a dedicated reviewer with type-specific evaluation rules.

interface ReviewerInput {
  step: {
    name: string; type: string;
    aiRefinedRequirements?: string | null;
    aiAppendedContent?: unknown;
    generatedContent?: unknown;
  };
  submission: unknown;
  blueprint: { industry: string; role: string; level: string };
  standards?: CompanyStandardsLite;
}

function reviewerHeader(input: ReviewerInput, persona: string): string[] {
  return [
    persona,
    ``,
    `Step: ${input.step.name} (type: ${input.step.type})`,
    `Role: ${input.blueprint.role} (${input.blueprint.level}) in ${input.blueprint.industry}.`,
    input.step.aiRefinedRequirements ? `Step description shown to candidate:\n"""\n${input.step.aiRefinedRequirements}\n"""` : '',
    input.step.generatedContent ? `Step content the candidate received:\n${JSON.stringify(input.step.generatedContent)}` : '',
    input.step.aiAppendedContent ? `Rubric:\n${JSON.stringify(input.step.aiAppendedContent)}` : '',
    renderStandardsBlock(input.standards),
    ``,
    `Candidate submission:`,
    JSON.stringify(input.submission),
    ``,
  ];
}

const REVIEWER_OUTPUT_FOOTER = [
  ``,
  `Return JSON:`,
  `{`,
  `  "score": 0-100,`,
  `  "summary": "3-5 sentence assessment a hiring manager can read in 30 seconds",`,
  `  "strengths": ["..."],`,
  `  "concerns": ["..."],`,
  `  "criteriaBreakdown": { "<dimension>": { "score": 0-10, "feedback": "..." } },`,
  `  "recommendation": "STRONG_YES|YES|MAYBE|NO|STRONG_NO",`,
  `  "integrityVerdict": "CLEAN|SUSPICIOUS|LIKELY_AI|FLAGGED",`,
  `  "integrityNotes": "evidence for the verdict above"`,
  `}`,
  ``,
  `Return ONLY valid JSON.`,
].join('\n');

export function buildQuizReviewerPrompt(input: ReviewerInput): string {
  return [
    ...reviewerHeader(input, `You are the QUIZ REVIEWER. You auto-grade MCQ correctness from the answer key in the rubric, AND grade open-ended answers against the modelAnswer + expectedKeywords. Penalise contradictions, parroted-but-empty answers, and obviously copy-pasted prose.`),
    `Grading rules:`,
    `- MCQ: count correct vs total. Each MCQ contributes its weight.`,
    `- Open: compare candidate's text to modelAnswer & expectedKeywords. Reward original framing + accurate technical claims; penalise generic AI-style answers (overly structured, no concrete examples).`,
    `- Final score = weighted sum across all questions, scaled to 0-100.`,
    `- If most MCQs are correct but open answers are weak/contradictory, flag SUSPICIOUS.`,
    REVIEWER_OUTPUT_FOOTER,
  ].filter(Boolean).join('\n');
}

export function buildCodingReviewerPrompt(input: ReviewerInput): string {
  return [
    ...reviewerHeader(input, `You are the CODING REVIEWER — a senior engineer grading a code submission. The submission contains the candidate's source code and (optionally) test results. The "generatedContent" above includes publicTestCases, hiddenTestCases, edgeCases, expectedTimeComplexity, and language.`),
    `Evaluation rules:`,
    `1. CORRECTNESS — mentally run the code against publicTestCases AND hiddenTestCases. Score: % passing. If you cannot deterministically evaluate (e.g. external I/O), say so explicitly in concerns.`,
    `2. EDGE CASES — does the code handle the listed edgeCases? List which it covers and which it misses.`,
    `3. CODE QUALITY — naming, structure, no dead code, idiomatic for the language, reasonable error handling.`,
    `4. COMPLEXITY — actual time/space vs expectedTimeComplexity. Penalise asymptotically worse solutions.`,
    `5. INTEGRITY — flag if the solution looks copy-pasted from a well-known textbook/leetcode answer (canonical variable names, exact whitespace patterns, comments that don't match the candidate's earlier writing). Flag if test cases are hardcoded into the solution rather than computed.`,
    ``,
    `Be specific in concerns: cite line numbers or test cases by index when possible.`,
    REVIEWER_OUTPUT_FOOTER,
  ].filter(Boolean).join('\n');
}

export function buildChatStepReviewerPrompt(input: ReviewerInput): string {
  return [
    ...reviewerHeader(input, `You are the CHAT REVIEWER. The submission is the full transcript of a live chat conversation between an AI interviewer and the candidate. Evaluate the candidate's responses, not the interviewer's.`),
    `Evaluation rules:`,
    `- TECHNICAL DEPTH: did the candidate go beyond surface-level definitions? Real examples, tradeoffs, war stories?`,
    `- FOLLOW-UP HANDLING: when pressed, did they elaborate or crumble?`,
    `- AUTHENTICITY: do answers contain personal experience markers (specific numbers, team names, concrete failures, emotions)? Or do they read like AI-generated blog posts (perfect structure, no personal voice, generic phrasing)?`,
    `- CONSISTENCY: do later answers contradict earlier claims?`,
    `- TRAP / RAPID-FIRE: did they correct planted errors? Did they answer rapid-fire questions naturally or with suspicious polish?`,
    ``,
    `If the transcript shows clear AI-assistance signals (overly structured chat replies, sudden quality jumps, textbook phrasing), set integrityVerdict to LIKELY_AI or FLAGGED and reduce score by 30-70%.`,
    REVIEWER_OUTPUT_FOOTER,
  ].filter(Boolean).join('\n');
}

export function buildDocumentReviewReviewerPrompt(input: ReviewerInput): string {
  return [
    ...reviewerHeader(input, `You are the DOCUMENT REVIEW REVIEWER. The "generatedContent" above includes "expectedFindings" — a list of issues we intentionally embedded in the document. The submission is the candidate's review of that document.`),
    `Evaluation rules:`,
    `- ISSUE DETECTION: for each expectedFinding, did the candidate identify it (yes/partial/no)? Compute % caught.`,
    `- SEVERITY ACCURACY: did they rank issues' severity reasonably? (high/medium/low)`,
    `- ACTIONABILITY: are their suggestions concrete and implementable, or vague?`,
    `- COMMUNICATION: tone is professional, not condescending; structure is clear.`,
    `- BONUS: did they catch issues not in expectedFindings that are genuinely valid? (small bonus)`,
    `- PENALTY: did they invent issues that don't exist? (large penalty)`,
    ``,
    `Final score weights: detection 50, severity 20, actionability 20, communication 10.`,
    REVIEWER_OUTPUT_FOOTER,
  ].filter(Boolean).join('\n');
}

export function buildCustomStepReviewerPrompt(input: ReviewerInput): string {
  return [
    ...reviewerHeader(input, `You are the CUSTOM STEP REVIEWER. Use the rubric ("scoringCriteria") in the appended content to grade the submission. Be specific and evidence-based.`),
    REVIEWER_OUTPUT_FOOTER,
  ].filter(Boolean).join('\n');
}

/** Dispatcher: pick the right reviewer for a step type. */
export function buildStepReviewerPrompt(input: ReviewerInput): string {
  switch (input.step.type) {
    case 'QUIZ': return buildQuizReviewerPrompt(input);
    case 'CODING': return buildCodingReviewerPrompt(input);
    case 'CHAT': return buildChatStepReviewerPrompt(input);
    case 'DOCUMENT_REVIEW': return buildDocumentReviewReviewerPrompt(input);
    case 'CUSTOM':
    default: return buildCustomStepReviewerPrompt(input);
  }
}
