/**
 * Streaming parser that reads AI text chunks and detects fenced ```patch and
 * ```suggestion blocks as soon as they close. Patch JSON is parsed and
 * validated; well-formed patches are emitted as `{type:'patch'}` events.
 * Anything inside a recognised fence is REMOVED from the prose stream so
 * users don't see raw JSON in the chat bubble.
 *
 * Design: single-pass, character-level state machine. Tolerant to:
 *  - chunks that split a fence header mid-tag
 *  - JSON that crosses chunk boundaries
 *  - malformed / partial fences (silently dropped, prose stream continues)
 *  - multiple patch fences per message
 *  - exactly one suggestion fence at the end
 */

import type { WizardPatch, WizardPatchOp } from './wizard-targets/types';

export type WizardParserEvent =
  | { type: 'prose'; text: string }
  | { type: 'patch'; patch: WizardPatch }
  | { type: 'suggestion'; instruction: string };

type State = 'prose' | 'inFence';
type FenceKind = 'patch' | 'suggestion' | 'unknown';

/**
 * Lower-case fences we recognise. Anything else (e.g. ```json, ```typescript)
 * passes through to prose unchanged so users still see code samples the
 * servant might quote.
 */
const RECOGNISED_FENCES: ReadonlySet<string> = new Set(['patch', 'suggestion']);

const FENCE_OPEN_RE = /```([a-zA-Z0-9_-]*)\s*\n?/;
const FENCE_CLOSE = '```';

const ALLOWED_OPS = new Set(['replace', 'add', 'remove']);

export class WizardStreamParser {
  private buffer = '';
  private state: State = 'prose';
  private fenceKind: FenceKind = 'unknown';
  private fenceBody = '';

  /**
   * Feed a chunk of model text. Returns the parser events triggered by it.
   * Does not flush at end-of-stream — call `flush()` after the final chunk.
   */
  push(chunk: string): WizardParserEvent[] {
    this.buffer += chunk;
    const events: WizardParserEvent[] = [];

    while (true) {
      if (this.state === 'prose') {
        const idx = this.buffer.indexOf('```');
        if (idx === -1) {
          // Withhold a small tail so a fence header that splits across
          // chunks ("``" + "`patch") isn't emitted as prose. 6 chars is
          // plenty: longer than any prefix of the longest fence header
          // start we care about.
          const safe = Math.max(0, this.buffer.length - 6);
          if (safe > 0) {
            events.push({ type: 'prose', text: this.buffer.slice(0, safe) });
            this.buffer = this.buffer.slice(safe);
          }
          return events;
        }

        // Need full header (``` + tag + newline) before we commit.
        const headerMatch = this.buffer.slice(idx).match(FENCE_OPEN_RE);
        if (!headerMatch) {
          // Header still arriving; emit prose up to fence start and wait.
          if (idx > 0) {
            events.push({ type: 'prose', text: this.buffer.slice(0, idx) });
            this.buffer = this.buffer.slice(idx);
          }
          return events;
        }

        const tag = (headerMatch[1] || '').toLowerCase();
        const headerLen = headerMatch[0].length;
        const isRecognised = RECOGNISED_FENCES.has(tag);

        // Emit prose before the fence.
        if (idx > 0) {
          events.push({ type: 'prose', text: this.buffer.slice(0, idx) });
        }

        if (!isRecognised) {
          // Unknown fence (e.g. ```json) — pass through verbatim. Re-emit
          // the header as prose, advance past it, and look for the matching
          // close which we'll also pass through.
          // Simplest: stay in prose, emit fence header now, let the close
          // match through the same indexOf loop on the next iteration.
          events.push({
            type: 'prose',
            text: this.buffer.slice(idx, idx + headerLen),
          });
          this.buffer = this.buffer.slice(idx + headerLen);
          continue;
        }

        // Recognised — enter fence state.
        this.state = 'inFence';
        this.fenceKind = tag as FenceKind;
        this.fenceBody = '';
        this.buffer = this.buffer.slice(idx + headerLen);
        continue;
      }

      // state === 'inFence'
      const closeIdx = this.buffer.indexOf(FENCE_CLOSE);
      if (closeIdx === -1) {
        // Whole buffer is fence body so far. Hold it.
        this.fenceBody += this.buffer;
        this.buffer = '';
        return events;
      }

      this.fenceBody += this.buffer.slice(0, closeIdx);
      this.buffer = this.buffer.slice(closeIdx + FENCE_CLOSE.length);
      const closedKind = this.fenceKind;
      const closedBody = this.fenceBody.trim();

      this.state = 'prose';
      this.fenceKind = 'unknown';
      this.fenceBody = '';

      if (closedKind === 'patch') {
        const patch = parsePatchSafe(closedBody);
        if (patch) events.push({ type: 'patch', patch });
        // malformed → silently dropped; prose continues
      } else if (closedKind === 'suggestion') {
        if (closedBody.length > 0) {
          // strip surrounding quotes / trailing dot for clean display
          const cleaned = closedBody.replace(/^"|"$/g, '').trim();
          if (cleaned.length > 0) {
            events.push({ type: 'suggestion', instruction: cleaned });
          }
        }
      }
      // continue loop in case more content follows the close fence
    }
  }

  /**
   * Drain anything left in the buffer at end-of-stream. If we're stuck in
   * an unclosed fence, drop it silently (no patch / no prose) — better to
   * lose a partial edit than to ship malformed JSON or raw fence text.
   */
  flush(): WizardParserEvent[] {
    if (this.state === 'prose' && this.buffer.length > 0) {
      const out: WizardParserEvent[] = [{ type: 'prose', text: this.buffer }];
      this.buffer = '';
      return out;
    }
    // Unclosed fence: discard.
    this.buffer = '';
    this.state = 'prose';
    this.fenceBody = '';
    this.fenceKind = 'unknown';
    return [];
  }
}

function parsePatchSafe(raw: string): WizardPatch | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object') return null;
  const maybe = parsed as { ops?: unknown; rationale?: unknown };
  if (!Array.isArray(maybe.ops)) return null;

  const ops: WizardPatchOp[] = [];
  for (const raw of maybe.ops) {
    if (!raw || typeof raw !== 'object') return null;
    const r = raw as { op?: unknown; path?: unknown; value?: unknown };
    if (typeof r.op !== 'string' || !ALLOWED_OPS.has(r.op)) return null;
    if (typeof r.path !== 'string' || !r.path.startsWith('/')) {
      // Allow empty path "" for replacing the whole document.
      if (r.path !== '') return null;
    }
    const op: WizardPatchOp = {
      op: r.op as WizardPatchOp['op'],
      path: r.path,
    };
    if (op.op !== 'remove') op.value = r.value;
    ops.push(op);
  }
  if (ops.length === 0) return null;

  return {
    ops,
    rationale:
      typeof maybe.rationale === 'string' ? maybe.rationale : undefined,
  };
}
