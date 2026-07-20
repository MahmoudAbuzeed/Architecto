import { buildTopicGenerationPrompt } from './learn-prompts';

describe('buildTopicGenerationPrompt', () => {
  describe('audience framing (RULE 2 — no hardcoded "engineers")', () => {
    it('does NOT hardcode an engineer audience the way the old prompt did', () => {
      const prompt = buildTopicGenerationPrompt(
        'A Master of Public Administration (MPA)',
      );
      // Regression guard for the two exact strings that produced the
      // "...essential for engineers building systems..." seam on a non-engineer persona.
      expect(prompt).not.toContain('why it matters for engineers');
      expect(prompt).not.toContain('software engineering education');
    });

    it('instructs the model to adapt the voice to the reader', () => {
      const prompt = buildTopicGenerationPrompt('a product manager');
      expect(prompt).toContain('Never hardcode "engineers"');
      expect(prompt).toMatch(/PERSONA \/ ROLE/);
    });
  });

  describe('scope (RULE 1 — one concrete designable subject, not a category)', () => {
    it('forbids umbrella/survey titles and gives the reported bug as a BAD example', () => {
      const prompt = buildTopicGenerationPrompt(
        'A Master of Public Administration (MPA)',
      );
      expect(prompt).toContain('ONE concrete, designable subject');
      expect(prompt).toContain('FORBIDDEN');
      // The exact real-world umbrella that triggered this fix is named as a BAD title.
      expect(prompt).toContain(
        'Public Sector Digital Transformation and E-Government Systems',
      );
    });

    it('tells the model to narrow the title rather than inflate the minutes', () => {
      const prompt = buildTopicGenerationPrompt('everything about the cloud');
      expect(prompt).toMatch(/narrow the TITLE/);
    });
  });

  describe('no meta-narration seam', () => {
    it('forbids hedging / naming alternatives / quoting the request in learner-facing copy', () => {
      const prompt = buildTopicGenerationPrompt('database stuff');
      expect(prompt).toContain('one of several angles');
      expect(prompt).toContain("never quote or restate the user's request");
    });
  });

  describe('interpolation of caller inputs', () => {
    it('embeds the raw user query', () => {
      const prompt = buildTopicGenerationPrompt('consistent hashing');
      expect(prompt).toContain('User\'s request: "consistent hashing"');
    });

    it('injects the track-lock constraint when a required category is given', () => {
      const prompt = buildTopicGenerationPrompt('kafka', 'SYSTEM_DESIGN');
      expect(prompt).toContain('IMPORTANT CONSTRAINT');
      expect(prompt).toContain('SYSTEM_DESIGN');
    });

    it('injects the track hint (not the hard constraint) when only a track context is given', () => {
      const prompt = buildTopicGenerationPrompt(
        'async/await',
        undefined,
        'Mobile Development',
      );
      expect(prompt).toContain('TRACK CONTEXT');
      expect(prompt).toContain('Mobile Development');
      expect(prompt).not.toContain('IMPORTANT CONSTRAINT');
    });
  });
});
