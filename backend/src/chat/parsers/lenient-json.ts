/**
 * Best-effort JSON parse for AI-emitted blocks.
 *
 * The model is instructed to emit strict, parseable JSON, and usually does.
 * When it doesn't, the failure is almost always one of two shapes:
 *   1. A trailing comma before a `}` or `]` (long output, easy to slip in).
 *   2. Truncation — the turn was cut off mid-structure (e.g. it hit
 *      `max_tokens`), leaving unclosed strings / brackets / braces.
 *
 * `lenientJsonParse` tries a strict parse first and only falls back to repair
 * when that throws — so a well-formed payload is never altered. It returns the
 * parsed value, or `undefined` if nothing salvageable could be recovered.
 *
 * The repairs are string-aware (they track whether each character sits inside a
 * JSON string literal) so commas/braces that are part of the data are left
 * alone.
 */
export function lenientJsonParse(text: string): unknown {
  const trimmed = text.trim();
  if (!trimmed) return undefined;

  // 1. Strict parse — the common case, never mutate valid input.
  try {
    return JSON.parse(trimmed);
  } catch {
    /* fall through to repair */
  }

  // 2. Drop trailing commas, then retry.
  const decommaed = stripTrailingCommas(trimmed);
  try {
    return JSON.parse(decommaed);
  } catch {
    /* fall through to truncation repair */
  }

  // 3. Close any dangling string / brackets left by a cut-off response.
  const repaired = closeTruncatedJson(decommaed);
  if (repaired && repaired !== decommaed) {
    try {
      return JSON.parse(repaired);
    } catch {
      /* unsalvageable */
    }
  }

  return undefined;
}

/**
 * Remove commas that are immediately followed (ignoring whitespace) by a
 * closing `}` or `]`. String-aware so a literal `",}"` inside a value survives.
 */
export function stripTrailingCommas(text: string): string {
  let out = '';
  let inString = false;
  let escaped = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inString) {
      out += ch;
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }

    if (ch === '"') {
      inString = true;
      out += ch;
      continue;
    }

    if (ch === ',') {
      // Look ahead past whitespace for a closing bracket.
      let j = i + 1;
      while (j < text.length && /\s/.test(text[j])) j++;
      if (j < text.length && (text[j] === '}' || text[j] === ']')) {
        continue; // skip the comma
      }
    }

    out += ch;
  }

  return out;
}

/**
 * Balance a JSON fragment that was cut off mid-way: close an unterminated
 * string, drop a now-dangling trailing comma, and append the closing brackets
 * for every still-open `{` / `[` in reverse order. Returns the repaired string,
 * or the input unchanged when nothing was open.
 */
export function closeTruncatedJson(text: string): string {
  const stack: string[] = [];
  let inString = false;
  let escaped = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }

    if (ch === '"') inString = true;
    else if (ch === '{' || ch === '[') stack.push(ch);
    else if (ch === '}' || ch === ']') stack.pop();
  }

  if (!inString && stack.length === 0) return text;

  let repaired = text;
  if (inString) repaired += '"';
  // A trailing comma before the synthetic closers would be invalid.
  repaired = repaired.replace(/,\s*$/, '');
  for (let i = stack.length - 1; i >= 0; i--) {
    repaired += stack[i] === '{' ? '}' : ']';
  }
  return repaired;
}
