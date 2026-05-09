import { validateStep } from './walkthrough.schema';
import { WalkthroughStep } from './walkthrough.types';

/**
 * Stateful parser that extracts <<STEP>>...<<END>> blocks from a streaming
 * text buffer. Tolerant of markdown fences and stray prose between blocks.
 *
 * Usage:
 *   const parser = new StepStreamParser();
 *   for (const chunk of stream) {
 *     for (const result of parser.feed(chunk)) {
 *       if (result.ok) emit(result.step);
 *       else logger.warn(result.error);
 *     }
 *   }
 */
export class StepStreamParser {
  private buffer = '';
  private seenIndices = new Set<number>();

  feed(
    chunk: string,
  ): Array<
    | { ok: true; step: WalkthroughStep }
    | { ok: false; error: string; raw: string }
  > {
    this.buffer += chunk;
    const results: Array<
      | { ok: true; step: WalkthroughStep }
      | { ok: false; error: string; raw: string }
    > = [];

    // Match blocks of the form <<STEP>> ... <<END>>. Tolerant of leading
    // whitespace, markdown fences, or stray newlines inside the block.
    const blockPattern = /<<STEP>>([\s\S]*?)<<END>>/g;
    let match: RegExpExecArray | null;
    let lastMatchEnd = 0;
    while ((match = blockPattern.exec(this.buffer)) !== null) {
      const rawBody = match[1];
      lastMatchEnd = match.index + match[0].length;
      const parsed = this.tryParseBlock(rawBody);
      if (parsed.ok) {
        if (this.seenIndices.has(parsed.step.stepIndex)) {
          results.push({
            ok: false,
            error: `duplicate stepIndex ${parsed.step.stepIndex}`,
            raw: rawBody,
          });
        } else {
          this.seenIndices.add(parsed.step.stepIndex);
          results.push(parsed);
        }
      } else {
        results.push({ ok: false, error: parsed.error, raw: rawBody });
      }
    }

    // Advance buffer past consumed blocks so we don't rescan them.
    if (lastMatchEnd > 0) {
      this.buffer = this.buffer.slice(lastMatchEnd);
    }
    return results;
  }

  /** Flush any remaining partial content. Called once after stream ends. */
  flush(): void {
    this.buffer = '';
  }

  private tryParseBlock(
    body: string,
  ): { ok: true; step: WalkthroughStep } | { ok: false; error: string } {
    // Strip markdown code fences if Claude wrapped the JSON.
    const cleaned = body
      .replace(/^\s*```(?:json)?\s*/i, '')
      .replace(/\s*```\s*$/, '')
      .trim();
    if (!cleaned) {
      return { ok: false, error: 'empty block' };
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(cleaned);
    } catch (err) {
      return {
        ok: false,
        error: `JSON parse error: ${(err as Error).message}`,
      };
    }
    return validateStep(parsed);
  }
}
