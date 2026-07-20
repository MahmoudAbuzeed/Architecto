import { extractJsonObject } from './extract-json-object';

describe('extractJsonObject', () => {
  it('parses a bare JSON object', () => {
    const { parsed, error } = extractJsonObject('{"a": 1, "b": ["x"]}');
    expect(error).toBeNull();
    expect(parsed).toEqual({ a: 1, b: ['x'] });
  });

  it('parses JSON wrapped in a fenced code block', () => {
    const { parsed } = extractJsonObject(
      'Here you go:\n```json\n{"score": 7, "verdict": "Bold."}\n```\nDone.',
    );
    expect(parsed).toEqual({ score: 7, verdict: 'Bold.' });
  });

  it('prefers the largest balanced candidate over prose-embedded objects', () => {
    const { parsed } = extractJsonObject(
      'The pattern {key: value} is common. {"real": true, "covered": ["a", "b"], "note": "has {braces} in string"}',
    );
    expect(parsed).toEqual({
      real: true,
      covered: ['a', 'b'],
      note: 'has {braces} in string',
    });
  });

  it('handles escaped quotes inside strings', () => {
    const { parsed } = extractJsonObject('{"verdict": "He said \\"nginx\\"."}');
    expect(parsed).toEqual({ verdict: 'He said "nginx".' });
  });

  it('repairs a response truncated mid-string', () => {
    const { parsed } = extractJsonObject(
      '{"verdict": "ok", "score": 6, "followUp": "what about the ca',
    );
    expect(parsed).not.toBeNull();
    expect(parsed!.verdict).toBe('ok');
    expect(parsed!.score).toBe(6);
  });

  it('returns an error for empty input', () => {
    const { parsed, error } = extractJsonObject('');
    expect(parsed).toBeNull();
    expect(error).toBe('Empty AI response');
  });

  it('returns an error when no JSON object exists', () => {
    const { parsed, error } = extractJsonObject('Sorry, I cannot help.');
    expect(parsed).toBeNull();
    expect(error).toContain('No JSON object');
  });
});
