import type { DocItem, DocOption, QuizDoc } from '@/types/lamma';
import { MEDIA_PROMPTS, TEXT_INPUTS } from './formats';
import { ID_PATTERN } from './ids';

const COLUMN_KEY = /^[a-z][a-z0-9_]{0,30}$/;

const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

/**
 * What still keeps the document from the quiz-document JSON Schema. The server
 * refuses to save a draft that fails the schema (an empty answer included), so
 * the editor waits for these instead of sending; what the schema allows but a
 * player could not play comes back from the server as problems.
 */
export function schemaGaps(doc: QuizDoc): string[] {
  const gaps: string[] = [];
  const s = doc.settings;
  if (!s.allowedInputs?.length) gaps.push('Settings: allow at least one way to answer.');
  if (s.timeLimitSec !== undefined && (!Number.isInteger(s.timeLimitSec) || s.timeLimitSec < 10 || s.timeLimitSec > 3600)) {
    gaps.push('Settings: the time limit is a whole number of seconds from 10 to 3600.');
  }

  if (doc.items.length < 1) gaps.push('Add at least one question.');
  if (doc.items.length > 500) gaps.push('A quiz holds at most 500 questions.');
  if ((doc.media?.length ?? 0) > 100) gaps.push('A quiz holds at most 100 media files.');

  const columns = doc.columns ?? [];
  if (columns.length > 6) gaps.push('At most 6 extra columns.');
  for (const c of columns) {
    if (!COLUMN_KEY.test(c.key)) gaps.push(`Column "${c.key}": the key is lowercase letters, digits and _ (starting with a letter).`);
    if ((c.label ?? '').length > 60) gaps.push(`Column "${c.key}": the label is at most 60 characters.`);
  }

  const option = (o: DocOption, where: string) => {
    if (!ID_PATTERN.test(o.id)) gaps.push(`${where}: bad id "${o.id}".`);
    if (o.text === undefined && !o.mediaId) gaps.push(`${where}: give it text or a picture.`);
    if ((o.text ?? '').length > 200) gaps.push(`${where}: at most 200 characters.`);
  };

  switch (doc.format) {
    case 'CLICKABLE':
      if (!doc.pool) gaps.push('Add the tiles players tap.');
      (doc.pool ?? []).forEach((o, i) => option(o, `Tile ${i + 1}`));
      break;
    case 'PICTURE_CLICK':
      if (!doc.image) gaps.push('Choose the picture players tap on.');
      if (!doc.regions) gaps.push('Draw the spots players tap.');
      break;
    case 'MAP':
      if (!doc.mapAssetId) gaps.push('Choose a map.');
      if (!doc.regions) gaps.push('Pick the regions players tap.');
      break;
    case 'GRID':
      if (!doc.grid) gaps.push('Lay out the crossword grid.');
      else if (doc.grid.rows < 2 || doc.grid.rows > 30 || doc.grid.cols < 2 || doc.grid.cols > 30) {
        gaps.push('The grid is 2 to 30 cells each way.');
      }
      break;
    case 'SORTABLE': {
      const n = doc.buckets?.length ?? 0;
      if (n < 2 || n > 12) gaps.push('Sortable needs 2 to 12 groups.');
      (doc.buckets ?? []).forEach((o, i) => option(o, `Group ${i + 1}`));
      break;
    }
    default:
      break;
  }
  for (const r of doc.regions ?? []) {
    if (!ID_PATTERN.test(r.id)) gaps.push(`Region "${r.id}": bad id.`);
    if ((r.label ?? '').length > 100) gaps.push(`Region "${r.id}": the label is at most 100 characters.`);
  }

  doc.items.forEach((item, i) => itemGaps(item, `Question ${i + 1}`, gaps, option));
  return gaps;
}

function itemGaps(
  item: DocItem,
  where: string,
  gaps: string[],
  option: (o: DocOption, where: string) => void,
) {
  if (!ID_PATTERN.test(item.id)) gaps.push(`${where}: bad id "${item.id}".`);
  const p = item.prompt;
  if (MEDIA_PROMPTS.has(p.kind) && !p.mediaId) gaps.push(`${where}: choose the ${p.kind === 'image' ? 'picture' : p.kind} for the question.`);
  if (!MEDIA_PROMPTS.has(p.kind) && typeof p.text !== 'string') gaps.push(`${where}: the question needs text.`);
  if ((p.text ?? '').length > 500) gaps.push(`${where}: the question is at most 500 characters.`);
  if ((item.hint ?? '').length > 200) gaps.push(`${where}: the hint is at most 200 characters.`);
  if ((item.explanation ?? '').length > 500) gaps.push(`${where}: the explanation is at most 500 characters.`);
  if ((item.group ?? '').length > 60) gaps.push(`${where}: the group is at most 60 characters.`);

  const input = item.input;
  if (TEXT_INPUTS.has(input.kind) && !item.answer?.canonical) {
    gaps.push(`${where}: write the answer.`);
  }
  if ((item.answer?.aliases ?? []).some((a) => !a)) {
    gaps.push(`${where}: remove the empty other answer.`);
  }
  switch (input.kind) {
    case 'mcq': {
      const n = input.options?.length ?? 0;
      if (n < 2 || n > 8) gaps.push(`${where}: 2 to 8 choices.`);
      if (!input.correctOptionId) gaps.push(`${where}: mark the right choice.`);
      (input.options ?? []).forEach((o, k) => option(o, `${where}, choice ${k + 1}`));
      break;
    }
    case 'true_false':
      if (typeof input.correct !== 'boolean') gaps.push(`${where}: say whether it is true or false.`);
      break;
    case 'slider':
      if (!input.range || !isNum(input.range.min) || !isNum(input.range.max)) gaps.push(`${where}: give the slider's range.`);
      if (input.range?.step !== undefined && !(isNum(input.range.step) && input.range.step > 0)) gaps.push(`${where}: the step is above 0.`);
      if (!isNum(input.correctValue)) gaps.push(`${where}: give the right number.`);
      break;
    case 'point_map':
      if (!input.correctPoint || !isNum(input.correctPoint.lat) || !isNum(input.correctPoint.lng)) gaps.push(`${where}: give the latitude and longitude.`);
      break;
    case 'emoji': {
      const n = input.emojiOptions?.length ?? 0;
      if (n < 2 || n > 8) gaps.push(`${where}: 2 to 8 emoji.`);
      if (!input.correctEmoji) gaps.push(`${where}: pick the right emoji.`);
      if ((input.emojiOptions ?? []).some((e) => e.length > 8)) gaps.push(`${where}: one emoji per choice.`);
      break;
    }
    default:
      break;
  }
  if (input.tolerance?.pct !== undefined && (input.tolerance.pct < 0 || input.tolerance.pct > 100)) {
    gaps.push(`${where}: the tolerance is 0 to 100%.`);
  }
}
