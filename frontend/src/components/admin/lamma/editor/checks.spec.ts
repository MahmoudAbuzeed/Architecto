import { describe, expect, it } from 'vitest';
import type { QuizDoc } from '@/types/lamma';
import { defaultDoc } from './formats';
import { schemaGaps } from './schema-gaps';
import { parseDocJson } from './json-doc';
import { problemText, saveErrorText } from './problems';
import { regionAt, sanitizeSvg } from './map-svg';
import { initialPublishStatus } from './publish';

describe('schemaGaps', () => {
  it('waits for a chosen file behind a picture question', () => {
    const doc = defaultDoc('SLIDESHOW');
    doc.items[0].prompt = { kind: 'image', text: '' };
    doc.items[0].answer = { canonical: 'القاهرة' };
    expect(schemaGaps(doc)).toEqual(['Question 1: choose the picture for the question.']);
  });

  it('holds multiple choice to 2–8 choices', () => {
    const doc = defaultDoc('MULTIPLE_CHOICE');
    doc.items[0].input.options = doc.items[0].input.options!.slice(0, 1);
    expect(schemaGaps(doc)).toContain('Question 1: 2 to 8 choices.');
  });

  it('checks column keys and the time limit', () => {
    const doc: QuizDoc = { ...defaultDoc('CLASSIC'), columns: [{ key: 'Year', label: 'Year' }] };
    doc.settings.timeLimitSec = 5;
    const gaps = schemaGaps(doc);
    expect(gaps.some((g) => g.startsWith('Column "Year"'))).toBe(true);
    expect(gaps.some((g) => g.startsWith('Settings: the time limit'))).toBe(true);
  });

  it('holds a question whose answer is empty, which the server refuses', () => {
    expect(schemaGaps(defaultDoc('CLASSIC'))).toEqual(['Question 1: write the answer.']);
    const doc = defaultDoc('CLASSIC');
    doc.items[0].answer = { canonical: 'القاهرة', aliases: ['', 'Cairo'] };
    expect(schemaGaps(doc)).toEqual(['Question 1: remove the empty other answer.']);
    doc.items[0].answer.aliases = ['Cairo'];
    expect(schemaGaps(doc)).toEqual([]);
  });

  it('wants a quiz to have questions and sortable groups', () => {
    const doc = { ...defaultDoc('SORTABLE'), items: [] };
    doc.buckets = doc.buckets!.slice(0, 1);
    expect(schemaGaps(doc)).toEqual(['Add at least one question.', 'Sortable needs 2 to 12 groups.']);
  });
});

describe('parseDocJson', () => {
  it('takes a document of the same format', () => {
    const doc = defaultDoc('CLASSIC');
    expect(parseDocJson(JSON.stringify(doc), 'CLASSIC').doc).toEqual(doc);
  });

  it('explains what is wrong otherwise', () => {
    expect(parseDocJson('{', 'CLASSIC').error).toMatch(/^Not valid JSON/);
    expect(parseDocJson('[]', 'CLASSIC').error).toBe('The document is a JSON object.');
    expect(parseDocJson(JSON.stringify(defaultDoc('MAP')), 'CLASSIC').error).toMatch(/format stays CLASSIC/);
    expect(parseDocJson('{"format":"CLASSIC","items":[]}', 'CLASSIC').error).toBe('"settings" is required.');
  });
});

describe('problem and error text', () => {
  it('reads server problems in either shape', () => {
    expect(problemText('items[0] (q1): typed items need an answer')).toBe('items[0] (q1): typed items need an answer');
    expect(problemText({ path: 'items[2]', message: 'no answer' })).toBe('items[2]: no answer');
  });

  it('shows the schema errors behind a refused save', () => {
    const error = {
      response: { data: { code: 'INVALID_DOCUMENT', message: 'Invalid quiz document', errors: ['/items/0 must have prompt'] } },
    };
    expect(saveErrorText(error)).toBe('Invalid quiz document /items/0 must have prompt');
    expect(saveErrorText({ message: 'Network Error' })).toBe('Cannot reach the Lamma server.');
  });
});

describe('map SVG', () => {
  it('drops scripts and event handlers before the map goes inline', () => {
    const safe = sanitizeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>alert(1)</script><path id="EG" onclick="alert(2)" d="M0 0"/></svg>',
    );
    expect(safe).not.toBeNull();
    expect(safe).not.toContain('script');
    expect(safe).not.toContain('onclick');
    expect(safe).toContain('id="EG"');
  });

  it('refuses something that is not an SVG', () => {
    expect(sanitizeSvg('<html><body>hi</body></html>')).toBeNull();
  });

  it('finds the region under a click, through nested shapes', () => {
    const root = document.createElement('div');
    root.innerHTML = '<svg><g id="EG"><path id="inner"/></g><path id="other"/></svg>';
    const inner = root.querySelector('#inner');
    expect(regionAt(inner, root, new Set(['EG']))).toBe('EG');
    expect(regionAt(root.querySelector('#other'), root, new Set(['EG']))).toBeNull();
  });
});

describe('initialPublishStatus', () => {
  it('starts where the quiz already is, else public', () => {
    expect(initialPublishStatus('FEATURED')).toBe('FEATURED');
    expect(initialPublishStatus('DRAFT')).toBe('LAB');
    expect(initialPublishStatus('REVIEW')).toBe('LAB');
    expect(initialPublishStatus(undefined)).toBe('LAB');
  });
});
