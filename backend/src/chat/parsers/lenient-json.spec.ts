import {
  lenientJsonParse,
  stripTrailingCommas,
  closeTruncatedJson,
} from './lenient-json';

describe('lenientJsonParse', () => {
  it('parses well-formed JSON unchanged', () => {
    const obj = { summary: 'x', components: [{ name: 'API' }], n: 1 };
    expect(lenientJsonParse(JSON.stringify(obj))).toEqual(obj);
  });

  it('returns undefined for empty / whitespace input', () => {
    expect(lenientJsonParse('')).toBeUndefined();
    expect(lenientJsonParse('   \n ')).toBeUndefined();
  });

  it('recovers from a trailing comma in an object', () => {
    expect(lenientJsonParse('{"a": 1, "b": 2,}')).toEqual({ a: 1, b: 2 });
  });

  it('recovers from a trailing comma in an array', () => {
    expect(lenientJsonParse('{"items": [1, 2, 3,]}')).toEqual({
      items: [1, 2, 3],
    });
  });

  it('does not strip a comma that is part of string data', () => {
    // The comma before "}" lives inside the string value — must survive.
    expect(lenientJsonParse('{"note": "a,}"}')).toEqual({ note: 'a,}' });
  });

  it('closes a response truncated mid-object', () => {
    const truncated =
      '{"summary": "URL shortener", "components": [{"name": "API"';
    expect(lenientJsonParse(truncated)).toEqual({
      summary: 'URL shortener',
      components: [{ name: 'API' }],
    });
  });

  it('closes a response truncated inside a string', () => {
    const truncated = '{"summary": "a long unfinished para';
    expect(lenientJsonParse(truncated)).toEqual({
      summary: 'a long unfinished para',
    });
  });

  it('drops a dangling trailing comma left by truncation', () => {
    const truncated = '{"a": 1, "b": [2, 3],';
    expect(lenientJsonParse(truncated)).toEqual({ a: 1, b: [2, 3] });
  });

  it('handles nested truncation (object inside array inside object)', () => {
    const truncated =
      '{"summary": "x", "diagrams": {"architecture": "graph TD"}, "components": [{"name": "Cache", "deps": ["db"';
    expect(lenientJsonParse(truncated)).toEqual({
      summary: 'x',
      diagrams: { architecture: 'graph TD' },
      components: [{ name: 'Cache', deps: ['db'] }],
    });
  });

  it('returns undefined when nothing is salvageable', () => {
    expect(lenientJsonParse('not json at all')).toBeUndefined();
  });

  it('preserves escaped quotes/newlines inside strings', () => {
    const obj = { s: 'line1\nline2 with "quotes"' };
    expect(lenientJsonParse(JSON.stringify(obj))).toEqual(obj);
  });
});

describe('stripTrailingCommas', () => {
  it('leaves valid JSON without trailing commas untouched', () => {
    const s = '{"a":1,"b":[2,3]}';
    expect(stripTrailingCommas(s)).toBe(s);
  });

  it('removes trailing commas even with whitespace before the bracket', () => {
    expect(stripTrailingCommas('{"a":1,\n  }')).toBe('{"a":1\n  }');
  });
});

describe('closeTruncatedJson', () => {
  it('is a no-op when brackets are balanced', () => {
    const s = '{"a":1}';
    expect(closeTruncatedJson(s)).toBe(s);
  });

  it('appends the right closers in reverse order', () => {
    expect(closeTruncatedJson('{"a":[{"b":1')).toBe('{"a":[{"b":1}]}');
  });
});
