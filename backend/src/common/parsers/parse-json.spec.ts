import { z } from 'zod';
import { parseJson, parseJsonOrThrow } from './parse-json';

describe('parseJson', () => {
  const schema = z.object({ level: z.string(), score: z.number() });
  const fallback = { level: 'BEGINNER', score: 0 };

  it('returns fallback when raw is null', () => {
    expect(parseJson(schema, null, 'ctx', fallback)).toEqual(fallback);
  });

  it('returns fallback when raw is undefined', () => {
    expect(parseJson(schema, undefined, 'ctx', fallback)).toEqual(fallback);
  });

  it('returns parsed value when shape matches', () => {
    const raw = { level: 'EXPERT', score: 9 };
    expect(parseJson(schema, raw, 'ctx', fallback)).toEqual(raw);
  });

  it('returns fallback (and warns) when shape mismatches', () => {
    const raw = { level: 'EXPERT' }; // missing score
    expect(parseJson(schema, raw, 'ctx', fallback)).toEqual(fallback);
  });
});

describe('parseJsonOrThrow', () => {
  const schema = z.object({ name: z.string() });

  it('returns parsed value when shape matches', () => {
    expect(parseJsonOrThrow(schema, { name: 'Alice' }, 'ctx')).toEqual({
      name: 'Alice',
    });
  });

  it('throws when shape mismatches', () => {
    expect(() => parseJsonOrThrow(schema, { name: 42 }, 'ctx')).toThrow(
      /JSON shape invalid/,
    );
  });

  it('throws when raw is null', () => {
    expect(() => parseJsonOrThrow(schema, null, 'ctx')).toThrow(
      /JSON shape invalid/,
    );
  });
});
