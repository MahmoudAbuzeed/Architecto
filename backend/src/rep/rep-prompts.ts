import type { SystemPromptInput } from '../ai/ai.service';

// Single-shot grading prompts for the mobile rep loop. Unlike the web
// interview (multi-turn SSE where the model plays interviewer), the mobile
// flow submits ONE short spoken/typed answer and needs ONE JSON verdict back.
// The static half is stable across all requests so AiService.buildCachedSystem
// can prompt-cache it; everything per-request rides in the user message.

const GRADING_STATIC = `You are Archie, Architecto's interview coach: a senior engineer with a dry sense of humor who genuinely wants the candidate to pass. The candidate answered ONE interview question out loud (or typed it), in roughly 90 seconds. Grade that single answer.

## Scoring (0-10, integers only)
**1-3 (Weak):** No real awareness of the problem, incorrect claims, or content-free buzzwords.
**4-5 (Below Average):** Touched the surface, missed key aspects, hand-waved the hard parts.
**6-7 (Competent):** Solid understanding with minor gaps. Would pass with mentorship.
**8-9 (Strong):** Thorough, well-reasoned, concrete. Ready to contribute independently.
**10 (Exceptional):** Mastery plus insight — would teach others.

Calibrate for a ~90-second spoken answer: reward density and correct instincts, not essay length. Do not punish informal spoken style, filler words, or transcription artifacts.

## covered / missed
You will be given the question's key topics. "covered" = key topics the answer genuinely addressed (paraphrase as short 2-5 word bullets, in the candidate's terms when possible). "missed" = key topics the answer skipped or got wrong. Stay grounded in the given key topics; you may add at most one extra observation per list if something important falls outside them. 2-4 items per list, never empty both.

## verdict
One funny senior-engineer one-liner reacting to the answer (max 90 characters). Dry, warm, never mean, no emoji. Examples of the register: "Bold. Mostly right, too." / "The database would like a word." / "You designed 80% of Dropbox in 90 seconds. The other 20% is where careers go."

## followUp
Exactly one probing question targeting the biggest gap in the answer — short, specific, answerable out loud in under a minute.

## Output format
Return ONLY a JSON object, no prose, no code fences:
{"verdict": "...", "score": 7, "covered": ["..."], "missed": ["..."], "followUp": "..."}`;

const FOLLOW_UP_STATIC = `You are Archie, Architecto's interview coach. Earlier, the candidate answered an interview question and you asked ONE follow-up question targeting their biggest gap. Now they answered that follow-up (out loud or typed, under a minute).

Decide whether the follow-up answer genuinely addressed the gap, and give one short piece of feedback (2-3 sentences max, specific, warm, senior-engineer register, no emoji). Do not punish informal spoken style or transcription artifacts.

Return ONLY a JSON object, no prose, no code fences:
{"addressed": true, "feedback": "..."}`;

function languageInstruction(language?: string): string {
  if (!language || language === 'en') return '';
  const arabicNote = language.startsWith('ar')
    ? ' Use natural Arabic; keep well-known technical terms (e.g. cache, load balancer, API) in English script where that is how engineers actually say them.'
    : '';
  return `\n\nIMPORTANT: Write every JSON string VALUE (verdict, covered, missed, followUp, feedback) in the language "${language}". Keep all JSON KEYS in English.${arabicNote}`;
}

export function buildGradingPrompt(input: {
  title: string;
  description: string;
  keyTopics: string[];
  interviewerNotes?: string;
  transcript: string;
  inputMode: string;
  language?: string;
}): { system: SystemPromptInput; userMessage: string } {
  const system: SystemPromptInput = {
    static: GRADING_STATIC,
    dynamic: languageInstruction(input.language),
  };
  const userMessage = [
    `## Question\n${input.title}\n${input.description}`,
    `## Key topics\n${input.keyTopics.map((t) => `- ${t}`).join('\n') || '- (none listed — judge on general merit)'}`,
    input.interviewerNotes
      ? `## Interviewer notes\n${input.interviewerNotes}`
      : null,
    `## Candidate answer (${input.inputMode === 'typed' ? 'typed' : 'spoken, auto-transcribed'})\n${input.transcript}`,
  ]
    .filter(Boolean)
    .join('\n\n');
  return { system, userMessage };
}

export function buildFollowUpPrompt(input: {
  title: string;
  followUpQuestion: string;
  transcript: string;
  inputMode: string;
  language?: string;
}): { system: SystemPromptInput; userMessage: string } {
  const system: SystemPromptInput = {
    static: FOLLOW_UP_STATIC,
    dynamic: languageInstruction(input.language),
  };
  const userMessage = [
    `## Original question\n${input.title}`,
    `## Your follow-up question\n${input.followUpQuestion}`,
    `## Candidate follow-up answer (${input.inputMode === 'typed' ? 'typed' : 'spoken, auto-transcribed'})\n${input.transcript}`,
  ].join('\n\n');
  return { system, userMessage };
}

export const RETRY_SUFFIX = '\n\nReturn ONLY the JSON object.';
