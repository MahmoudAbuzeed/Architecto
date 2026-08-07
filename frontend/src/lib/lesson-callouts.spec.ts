import { describe, expect, it } from 'vitest';
import { detectCallout, hastToText } from './lesson-callouts';

describe('detectCallout', () => {
  it('detects 🧠 mental-model callouts regardless of language after the emoji', () => {
    expect(detectCallout('🧠 Mental model: DNS is a phone book')).toBe(
      'mental-model',
    );
    expect(detectCallout('  🧠 نموذج ذهني: التخزين المؤقت')).toBe(
      'mental-model',
    );
    expect(detectCallout('\n🧠 Modelo mental: …')).toBe('mental-model');
  });

  it('detects 🧭 framework callouts', () => {
    expect(detectCallout('🧭 Framework: RICE scoring')).toBe('framework');
  });

  it('returns null for ordinary blockquotes', () => {
    expect(detectCallout('Just a normal quote')).toBeNull();
    expect(detectCallout('💡 Tip: not a callout kind')).toBeNull();
    expect(detectCallout('')).toBeNull();
  });
});

describe('hastToText', () => {
  it('flattens nested hast nodes (bold/italic inside the quote)', () => {
    const node = {
      type: 'element',
      children: [
        { type: 'text', value: '\n' },
        {
          type: 'element',
          children: [
            { type: 'text', value: '🧠 ' },
            {
              type: 'element',
              children: [{ type: 'text', value: 'Mental model' }],
            },
            { type: 'text', value: ': caches are sticky notes' },
          ],
        },
      ],
    };
    expect(hastToText(node)).toBe('\n🧠 Mental model: caches are sticky notes');
    expect(detectCallout(hastToText(node))).toBe('mental-model');
  });

  it('is safe on null/undefined/non-object input', () => {
    expect(hastToText(null)).toBe('');
    expect(hastToText(undefined)).toBe('');
    expect(hastToText('plain string')).toBe('');
  });
});
