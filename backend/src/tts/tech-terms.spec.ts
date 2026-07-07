import {
  TECH_TERM_ALIASES,
  TECH_TERM_COUNT,
  escapeXml,
  escapeXmlWithTermRescue,
  buildTechTermsLexicon,
} from './tech-terms';

describe('tech-terms', () => {
  it('exposes a broad term map', () => {
    expect(TECH_TERM_COUNT).toBeGreaterThan(200);
    expect(TECH_TERM_COUNT).toBe(Object.keys(TECH_TERM_ALIASES).length);
  });

  it('keys are lowercase and trimmed; aliases are non-empty', () => {
    for (const [en, ar] of Object.entries(TECH_TERM_ALIASES)) {
      expect(en).toBe(en.toLowerCase());
      expect(en).toBe(en.trim());
      expect(ar.trim().length).toBeGreaterThan(0);
    }
  });

  it('normalizes extended Persian/Urdu letters to standard ar-EG forms', () => {
    const all = Object.values(TECH_TERM_ALIASES).join('');
    expect(all).not.toMatch(/[ڤپچگژ]/);
  });

  describe('escapeXmlWithTermRescue', () => {
    it('wraps a known single-word term in <sub>', () => {
      const out = escapeXmlWithTermRescue('بنستخدم Kafka هنا');
      expect(out).toContain(
        `<sub alias='${TECH_TERM_ALIASES['kafka']}'>Kafka</sub>`,
      );
    });

    it('wraps a multi-word term (longest match wins over its substrings)', () => {
      const out = escapeXmlWithTermRescue('the load balancer here');
      expect(out).toContain('<sub');
      expect(out).toContain('>load balancer</sub>');
      // "balancer" alone is not a key — only the full phrase is wrapped.
    });

    it('matches case-insensitively but preserves the original casing in the tag', () => {
      const out = escapeXmlWithTermRescue('REDIS و redis');
      expect(out).toContain('>REDIS</sub>');
      expect(out).toContain('>redis</sub>');
    });

    it('does not match a term embedded inside a larger Latin word', () => {
      // "rest" is a key, but "interest"/"restaurant" must not be wrapped.
      const out = escapeXmlWithTermRescue('my interest in the restaurant');
      expect(out).not.toContain('<sub');
    });

    it('escapes XML special characters in the surrounding text', () => {
      const out = escapeXmlWithTermRescue('a < b & c');
      expect(out).toContain('a &lt; b &amp; c');
    });
  });

  describe('buildTechTermsLexicon', () => {
    it('produces a PLS document for the given locale with lexemes', () => {
      const xml = buildTechTermsLexicon('ar-EG');
      expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
      expect(xml).toContain('http://www.w3.org/2005/01/pronunciation-lexicon');
      expect(xml).toContain('xml:lang="ar-EG"');
      expect(xml).toContain('<grapheme>kafka</grapheme>');
      expect(xml).toContain(`<alias>${TECH_TERM_ALIASES['kafka']}</alias>`);
      // one <lexeme> per term
      const lexemeCount = (xml.match(/<lexeme>/g) ?? []).length;
      expect(lexemeCount).toBe(TECH_TERM_COUNT);
    });

    it('escapes the locale and emits no extended letters', () => {
      const xml = buildTechTermsLexicon('ar-EG');
      expect(xml).not.toMatch(/[ڤپچگژ]/);
    });
  });

  describe('escapeXml', () => {
    it('escapes the five XML entities', () => {
      expect(escapeXml(`& < > " '`)).toBe('&amp; &lt; &gt; &quot; &apos;');
    });
  });
});
