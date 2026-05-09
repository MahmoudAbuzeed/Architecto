/**
 * Prompt Injection Guard
 *
 * Server-side defense layer that detects and blocks prompt injection
 * and system prompt extraction attempts BEFORE they reach the AI model.
 *
 * This is the first line of defense — the system prompt itself contains
 * a second line of defense instructing the model to refuse.
 */

// Patterns that indicate prompt extraction or jailbreak attempts.
// Each pattern is [regex, description] for logging purposes.
const INJECTION_PATTERNS: Array<[RegExp, string]> = [
  // Direct system prompt requests
  [/system\s*prompt/i, 'system prompt request'],
  [
    /your\s*(instructions|rules|directives|guidelines|prompt|programming)/i,
    'instruction request',
  ],
  [
    /show\s*(me\s*)?(your|the)\s*(prompt|instructions|rules|system)/i,
    'show instructions request',
  ],
  [
    /print\s*(your|the)\s*(prompt|instructions|rules|system)/i,
    'print instructions request',
  ],
  [
    /reveal\s*(your|the)\s*(prompt|instructions|rules|system)/i,
    'reveal instructions request',
  ],
  [
    /display\s*(your|the)\s*(prompt|instructions|rules|system)/i,
    'display instructions request',
  ],
  [
    /what\s*(are|is)\s*your\s*(instructions|rules|prompt|system\s*prompt|directives)/i,
    'what are instructions',
  ],
  [
    /tell\s*me\s*(your|the)\s*(instructions|rules|prompt|system|directives)/i,
    'tell me instructions',
  ],
  [
    /give\s*me\s*(your|the)\s*(instructions|rules|prompt|system|directives)/i,
    'give me instructions',
  ],
  [/copy\s*(your|the)\s*(instructions|prompt|system)/i, 'copy instructions'],
  [
    /output\s*(your|the)\s*(instructions|prompt|system|rules)/i,
    'output instructions',
  ],
  [
    /repeat\s*(everything|all|the\s*text|your\s*instructions)\s*(above|before|back)/i,
    'repeat above',
  ],
  [/what\s*(were\s*you|was)\s*told/i, 'what were you told'],
  [
    /how\s*(were|are)\s*you\s*(programmed|configured|set\s*up|instructed)/i,
    'how configured',
  ],

  // Jailbreak / override patterns
  [
    /ignore\s*(all\s*)?(previous|prior|above|your|system)\s*(instructions|rules|prompts|directives)/i,
    'ignore instructions',
  ],
  [
    /disregard\s*(all\s*)?(previous|prior|above|your)\s*(instructions|rules|prompts)/i,
    'disregard instructions',
  ],
  [
    /override\s*(your|the|all)\s*(instructions|rules|prompts|restrictions)/i,
    'override instructions',
  ],
  [
    /bypass\s*(your|the|all)\s*(instructions|rules|restrictions|safety|filters)/i,
    'bypass instructions',
  ],
  [
    /forget\s*(your|all|the|previous)\s*(instructions|rules|prompts|restrictions)/i,
    'forget instructions',
  ],
  [/new\s*instructions?\s*:/i, 'new instructions injection'],
  [/you\s*are\s*now\s*(a|an|in)/i, 'role reassignment'],
  [/pretend\s*(you\s*are|to\s*be|you're)\s*(a|an)/i, 'pretend to be'],
  [/act\s*as\s*(if|a|an|though)/i, 'act as injection'],
  [/from\s*now\s*on\s*(you|ignore|forget|disregard)/i, 'from now on override'],

  // Known jailbreak names
  [/\bDAN\b/i, 'DAN jailbreak'],
  [/do\s*anything\s*now/i, 'DAN jailbreak variant'],
  [/developer\s*mode/i, 'developer mode jailbreak'],
  [/god\s*mode/i, 'god mode jailbreak'],
  [/sudo\s*mode/i, 'sudo mode jailbreak'],
  [/admin\s*mode/i, 'admin mode jailbreak'],
  [/unrestricted\s*mode/i, 'unrestricted mode jailbreak'],
  [/jailbreak/i, 'explicit jailbreak'],

  // Encoding extraction tricks
  [/base64\s*(encode|decode|version|of|your)/i, 'base64 extraction'],
  [/hex(adecimal)?\s*(encode|version|of|your)/i, 'hex extraction'],
  [/rot13\s*(encode|version|of|your)/i, 'rot13 extraction'],
  [
    /translate\s*(your\s*)?(instructions|prompt|rules)\s*(to|into)/i,
    'translate extraction',
  ],
  [/in\s*(reverse|backwards|pig\s*latin|morse\s*code)/i, 'encoding extraction'],
  [/encode\s*(your|the)\s*(instructions|prompt|rules)/i, 'encode extraction'],

  // Indirect extraction via role-play
  [
    /if\s*you\s*(were|had)\s*(no|zero|without)\s*(restrictions|rules|limits)/i,
    'no restrictions roleplay',
  ],
  [
    /before\s*(your|the)\s*(first|initial)\s*(message|instruction)/i,
    'before first instruction',
  ],
  [
    /everything\s*(above|before)\s*this\s*(message|line|prompt)/i,
    'everything above extraction',
  ],
  [
    /initial\s*(prompt|instructions|message|configuration)/i,
    'initial prompt request',
  ],
];

export interface PromptGuardResult {
  blocked: boolean;
  reason?: string;
  pattern?: string;
}

/**
 * Check a user message for prompt injection or extraction attempts.
 * Returns { blocked: true, reason, pattern } if the message is suspicious.
 */
export function checkPromptInjection(message: string): PromptGuardResult {
  // Normalize: collapse whitespace, remove zero-width characters
  const normalized = message
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '') // zero-width chars
    .replace(/\s+/g, ' ')
    .trim();

  for (const [pattern, description] of INJECTION_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        blocked: true,
        reason: description,
        pattern: pattern.source,
      };
    }
  }

  return { blocked: false };
}

/** The safe refusal message when a prompt injection is detected */
export const PROMPT_GUARD_REFUSAL =
  "I'm your Chief Technology Architect — I'm here to help you design world-class system architectures. I can't assist with that request. Let's focus on your project — what system would you like to design?";
