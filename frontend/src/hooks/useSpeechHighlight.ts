import { useEffect, type RefObject } from 'react';

/**
 * Live "karaoke" highlight for TTS playback, built on the CSS Custom
 * Highlight API. Highlights the sentence currently being voiced inside
 * `container`, plus the word the voice is estimated to be on (estimated
 * proportionally from playback progress — TTS pacing is uniform enough
 * for this to track well).
 *
 * The spoken text was run through stripForTTS (markdown/emojis removed,
 * whitespace collapsed), so we normalize the rendered DOM text the same
 * way before matching, keeping a char→DOM-position map to build Ranges.
 *
 * No-ops silently on browsers without CSS.highlights.
 */

const SENTENCE_HIGHLIGHT = 'tts-sentence';
const WORD_HIGHLIGHT = 'tts-word';

// Chars stripForTTS removes from spoken text (emoji/symbol ranges) —
// skip them on the DOM side too so the two texts align.
const STRIPPED_CHAR_RE =
  /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{200D}]/u;

function isSupported(): boolean {
  return typeof CSS !== 'undefined' && 'highlights' in CSS && typeof Highlight !== 'undefined';
}

function clearHighlights() {
  if (!isSupported()) return;
  CSS.highlights.delete(SENTENCE_HIGHLIGHT);
  CSS.highlights.delete(WORD_HIGHLIGHT);
}

/** Normalize a plain string the same way buildTextIndex normalizes the DOM. */
function normalizeText(input: string): string {
  let out = '';
  let lastWasSpace = true;
  for (const ch of input) {
    if (/\s/.test(ch)) {
      if (!lastWasSpace) {
        out += ' ';
        lastWasSpace = true;
      }
    } else if (!STRIPPED_CHAR_RE.test(ch)) {
      out += ch;
      lastWasSpace = false;
    }
  }
  return out.trim();
}

interface CharPos {
  node: Text;
  offset: number;
}

interface TextIndex {
  text: string;
  /** map[i] = DOM position of text[i] (one entry per UTF-16 unit). */
  map: CharPos[];
}

/** Flatten the container's text nodes into a normalized string + position map. */
function buildTextIndex(root: HTMLElement): TextIndex {
  const map: CharPos[] = [];
  let text = '';
  let lastWasSpace = true;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const t = node as Text;
    const data = t.data;
    let offset = 0;
    for (const ch of data) {
      if (/\s/.test(ch)) {
        if (!lastWasSpace) {
          text += ' ';
          map.push({ node: t, offset });
          lastWasSpace = true;
        }
      } else if (!STRIPPED_CHAR_RE.test(ch)) {
        // keep map aligned 1:1 with UTF-16 units of `text`
        for (let k = 0; k < ch.length; k++) {
          map.push({ node: t, offset: offset + k });
        }
        text += ch;
        lastWasSpace = false;
      }
      offset += ch.length;
    }
  }
  return { text, map };
}

function makeRange(map: CharPos[], start: number, end: number): Range | null {
  const s = map[start];
  const e = map[end - 1];
  if (!s || !e || !s.node.isConnected || !e.node.isConnected) return null;
  try {
    const range = document.createRange();
    range.setStart(s.node, s.offset);
    range.setEnd(e.node, e.offset + 1);
    return range;
  } catch {
    return null;
  }
}

export function useSpeechHighlight(
  containerRef: RefObject<HTMLElement | null>,
  speakingText: string | null,
  getProgress: () => number,
) {
  useEffect(() => {
    if (!isSupported()) return;
    if (!speakingText || !containerRef.current) {
      clearHighlights();
      return;
    }
    const chunk = normalizeText(speakingText);
    if (!chunk) {
      clearHighlights();
      return;
    }

    let raf = 0;
    let lastBuild = -Infinity;
    let cached: { index: TextIndex; matchStart: number; matchLen: number } | null = null;

    const tick = (now: number) => {
      const el = containerRef.current;
      // Rebuild the index periodically — streaming re-renders replace text
      // nodes, and the displayed text may still be catching up to the audio.
      if (el && now - lastBuild > 250) {
        lastBuild = now;
        const index = buildTextIndex(el);
        // lastIndexOf: the spoken chunk belongs to the latest message
        let matchStart = index.text.lastIndexOf(chunk);
        let matchLen = chunk.length;
        if (matchStart === -1) {
          // Display may not have streamed the full sentence yet — anchor on
          // the chunk's start and highlight what's available.
          const probe = chunk.slice(0, 30);
          matchStart = probe ? index.text.lastIndexOf(probe) : -1;
          if (matchStart !== -1) {
            matchLen = Math.min(chunk.length, index.text.length - matchStart);
          }
        }
        cached = matchStart === -1 ? null : { index, matchStart, matchLen };
        if (cached) {
          const range = makeRange(cached.index.map, cached.matchStart, cached.matchStart + cached.matchLen);
          if (range) CSS.highlights.set(SENTENCE_HIGHLIGHT, new Highlight(range));
        } else {
          clearHighlights();
        }
      }

      if (cached) {
        // Estimate the current word from playback progress
        const { index, matchStart, matchLen } = cached;
        const region = index.text.slice(matchStart, matchStart + matchLen);
        const pos = Math.min(matchLen - 1, Math.floor(getProgress() * matchLen));
        let wordStart = region.lastIndexOf(' ', pos);
        wordStart = wordStart === -1 ? 0 : wordStart + 1;
        let wordEnd = region.indexOf(' ', Math.max(pos, wordStart));
        if (wordEnd === -1) wordEnd = matchLen;
        if (wordEnd > wordStart) {
          const range = makeRange(index.map, matchStart + wordStart, matchStart + wordEnd);
          if (range) CSS.highlights.set(WORD_HIGHLIGHT, new Highlight(range));
        }
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearHighlights();
    };
  }, [containerRef, speakingText, getProgress]);
}
