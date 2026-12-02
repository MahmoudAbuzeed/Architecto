import type {
  DocInput,
  DocItem,
  DocSettings,
  InputKind,
  PromptKind,
  QuizDoc,
  QuizFormat,
} from '@/types/lamma';
import { syncGrid } from './grid';
import { newId, takenIds } from './ids';

export interface FormatInfo {
  label: string;
  description: string;
}

export const FORMAT_INFO: Record<QuizFormat, FormatInfo> = {
  CLASSIC: {
    label: 'Classic',
    description: 'A list of questions answered by typing (or voice / handwriting).',
  },
  MULTIPLE_CHOICE: {
    label: 'Multiple choice',
    description: 'Each question has 2–8 choices, or true / false.',
  },
  CLICKABLE: {
    label: 'Clickable',
    description: 'Players tap the right tiles from a shuffled pool with decoys.',
  },
  PICTURE_CLICK: {
    label: 'Picture click',
    description: 'Players tap the right spot on one picture.',
  },
  MAP: {
    label: 'Map',
    description: 'Players tap countries or regions on a map.',
  },
  GRID: {
    label: 'Crossword',
    description: 'A grid of letters filled from across and down clues.',
  },
  ORDER_UP: {
    label: 'Order up',
    description: 'Players drag the items into the right order.',
  },
  SORTABLE: {
    label: 'Sortable',
    description: 'Players drag each item into the right group.',
  },
  SLIDESHOW: {
    label: 'Slideshow',
    description: 'A picture or video per question, then the answer.',
  },
  PICTURE_BOX: {
    label: 'Picture box',
    description: 'Hidden pictures revealed by answering their clue.',
  },
};

/** Every input a format may list in `settings.allowedInputs` (the server's FORMAT_INPUTS). */
export const FORMAT_INPUTS: Record<QuizFormat, InputKind[]> = {
  CLASSIC: ['typed', 'handwriting', 'voice', 'mcq', 'true_false', 'slider', 'emoji'],
  MULTIPLE_CHOICE: ['mcq', 'true_false', 'voice', 'emoji', 'slider'],
  CLICKABLE: ['tap_region'],
  PICTURE_CLICK: ['tap_region'],
  MAP: ['tap_region', 'point_map'],
  GRID: ['typed', 'handwriting'],
  ORDER_UP: ['drag_order'],
  SORTABLE: ['drag_bucket'],
  SLIDESHOW: ['typed', 'handwriting', 'voice', 'mcq', 'true_false', 'slider', 'emoji'],
  PICTURE_BOX: ['typed', 'handwriting', 'voice', 'mcq'],
};

/**
 * The answer shapes one question can take, per format. Handwriting and voice
 * are ways to give a typed answer, so they are settings, not item kinds.
 */
export const ITEM_KINDS: Record<QuizFormat, InputKind[]> = {
  CLASSIC: ['typed', 'mcq', 'true_false', 'slider', 'emoji'],
  MULTIPLE_CHOICE: ['mcq', 'true_false', 'emoji', 'slider'],
  CLICKABLE: ['tap_region'],
  PICTURE_CLICK: ['tap_region'],
  MAP: ['tap_region', 'point_map'],
  GRID: ['typed'],
  ORDER_UP: ['drag_order'],
  SORTABLE: ['drag_bucket'],
  SLIDESHOW: ['typed', 'mcq', 'true_false', 'slider', 'emoji'],
  PICTURE_BOX: ['typed', 'mcq'],
};

/** What a new quiz of each format starts with (the shapes the launch catalogue uses). */
export const DEFAULT_SETTINGS: Record<QuizFormat, DocSettings> = {
  CLASSIC: {
    defaultInput: 'typed',
    allowedInputs: ['typed', 'handwriting', 'voice'],
    timeLimitSec: 120,
    layout: 'list',
  },
  MULTIPLE_CHOICE: { defaultInput: 'mcq', allowedInputs: ['mcq', 'true_false'] },
  CLICKABLE: {
    defaultInput: 'tap_region',
    allowedInputs: ['tap_region'],
    timeLimitSec: 90,
    shuffleOptions: true,
  },
  PICTURE_CLICK: { defaultInput: 'tap_region', allowedInputs: ['tap_region'], timeLimitSec: 90 },
  MAP: { defaultInput: 'tap_region', allowedInputs: ['tap_region'], timeLimitSec: 120 },
  GRID: { defaultInput: 'typed', allowedInputs: ['typed', 'handwriting'], timeLimitSec: 240 },
  ORDER_UP: {
    defaultInput: 'drag_order',
    allowedInputs: ['drag_order'],
    timeLimitSec: 90,
    shuffleItems: true,
  },
  SORTABLE: {
    defaultInput: 'drag_bucket',
    allowedInputs: ['drag_bucket'],
    timeLimitSec: 90,
    shuffleItems: true,
  },
  SLIDESHOW: {
    defaultInput: 'typed',
    allowedInputs: ['typed', 'handwriting', 'voice'],
    timeLimitSec: 120,
  },
  PICTURE_BOX: {
    defaultInput: 'typed',
    allowedInputs: ['typed', 'handwriting', 'voice'],
    timeLimitSec: 120,
  },
};

export const INPUT_LABEL: Record<InputKind, string> = {
  typed: 'Typed answer',
  mcq: 'Multiple choice',
  true_false: 'True / false',
  handwriting: 'Handwriting',
  voice: 'Voice',
  tap_region: 'Tap',
  drag_order: 'Drag to order',
  drag_bucket: 'Drag into groups',
  slider: 'Number slider',
  point_map: 'Point on a map',
  emoji: 'Emoji choice',
};

export const PROMPT_KINDS: Array<{ kind: PromptKind; label: string }> = [
  { kind: 'text', label: 'Text' },
  { kind: 'image', label: 'Picture' },
  { kind: 'audio', label: 'Audio' },
  { kind: 'video', label: 'Video' },
  { kind: 'tts', label: 'Read aloud' },
  { kind: 'emoji', label: 'Emoji' },
];

export const MEDIA_PROMPTS: ReadonlySet<PromptKind> = new Set(['image', 'audio', 'video']);

/** Inputs whose item needs `answer` (the server's TEXT_INPUTS). */
export const TEXT_INPUTS: ReadonlySet<InputKind> = new Set(['typed', 'handwriting', 'voice']);

/** A fresh input of `kind`, with option ids drawn from `taken`. */
export function blankInput(kind: InputKind, itemId: string, taken: Set<string>): DocInput {
  switch (kind) {
    case 'mcq': {
      const options = [1, 2, 3, 4].map(() => ({ id: newId(`${itemId}o`, taken), text: '' }));
      return { kind, options, correctOptionId: options[0].id };
    }
    case 'true_false':
      return { kind, correct: true };
    case 'slider':
      return { kind, range: { min: 0, max: 100, step: 1 }, correctValue: 50, tolerance: { abs: 0 } };
    case 'emoji':
      return { kind, emojiOptions: ['😀', '😢', '😡', '😱'], correctEmoji: '😀' };
    case 'point_map':
      return { kind, correctPoint: { lat: 30.04, lng: 31.24 }, tolerance: { km: 100 } };
    default:
      return { kind };
  }
}

/** A blank question for `format`, using the format's default input. */
export function newItem(doc: QuizDoc, taken: Set<string> = takenIds(doc)): DocItem {
  const id = newId('q', taken);
  const kind = ITEM_KINDS[doc.format].includes(doc.settings.defaultInput)
    ? doc.settings.defaultInput
    : ITEM_KINDS[doc.format][0];
  const item: DocItem = {
    id,
    prompt: { kind: 'text', text: '' },
    input: blankInput(kind, id, taken),
  };
  if (TEXT_INPUTS.has(kind)) item.answer = { canonical: '', aliases: [] };
  return item;
}

/**
 * A new document for `format` that already passes the JSON Schema where it can:
 * PICTURE_CLICK needs its picture and MAP its map before the server takes it.
 */
export function defaultDoc(format: QuizFormat): QuizDoc {
  const doc: QuizDoc = {
    version: 1,
    format,
    settings: { ...DEFAULT_SETTINGS[format], allowedInputs: [...DEFAULT_SETTINGS[format].allowedInputs] },
    items: [],
  };
  const taken = takenIds(doc);
  switch (format) {
    case 'CLICKABLE': {
      const option = { id: newId('p', taken), text: '' };
      doc.pool = [option];
      doc.items = [
        { id: newId('q', taken), prompt: { kind: 'text', text: '' }, input: { kind: 'tap_region' }, poolOptionId: option.id },
      ];
      return doc;
    }
    case 'PICTURE_CLICK':
    case 'MAP':
      doc.regions = [];
      return doc;
    case 'GRID':
      doc.grid = { rows: 5, cols: 5, cells: [] };
      return syncGrid(doc);
    case 'ORDER_UP':
      doc.items = [0, 1, 2].map((orderIndex) => ({
        id: newId('o', taken),
        prompt: { kind: 'text', text: '' },
        input: { kind: 'drag_order' },
        orderIndex,
      }));
      return doc;
    case 'SORTABLE': {
      doc.buckets = [
        { id: newId('b', taken), text: '' },
        { id: newId('b', taken), text: '' },
      ];
      doc.items = [
        { id: newId('s', taken), prompt: { kind: 'text', text: '' }, input: { kind: 'drag_bucket' }, bucketId: doc.buckets[0].id },
      ];
      return doc;
    }
    default:
      doc.items = [newItem(doc, taken)];
      return doc;
  }
}

/** One line naming a question in a collapsed list. */
export function itemSummary(item: DocItem): string {
  const text = item.prompt.text?.trim();
  if (text) return text;
  if (item.prompt.mediaId) return `[${item.prompt.kind}]`;
  return 'Untitled question';
}
