import {
  buildTopicGenerationPrompt,
  buildTeachingPrompt,
  buildDeepDivePrompt,
  buildGeneratedTopicTeachingPrompt,
  LEARN_PROMPT_VERSIONS,
} from './learn-prompts';
import type { TopicConfig, LearnCategorySlug } from './topics.config';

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

  describe('gibberish rejection', () => {
    it('classifies uninterpretable input as GIBBERISH and forbids inventing a topic from track context', () => {
      const prompt = buildTopicGenerationPrompt(
        'sssss',
        undefined,
        'Mobile Development',
      );
      expect(prompt).toContain('GIBBERISH');
      expect(prompt).toContain('"rejected": true');
      // The exact failure mode this guards: gibberish + track context must not
      // become a confident track-flavored topic.
      expect(prompt).toContain('not from the track context');
    });

    it('protects short-but-real terms from the gibberish branch', () => {
      const prompt = buildTopicGenerationPrompt('Go');
      expect(prompt).toContain('NOT gibberish');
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

describe('visual-first teaching contract (teaching-v6)', () => {
  const topic: TopicConfig = {
    slug: 'load-balancing',
    title: 'Load Balancing',
    description: 'Distributing traffic across servers',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 30,
    learningObjectives: ['Understand load balancing'],
  };

  const NARRATION_MARKER = 'Sketch → then narrate the sketch';
  const WIDGET_BLOCK_HEADER = '## Interactive Visualization Widgets';

  it('applies the sketch→narrate contract and cut word bands to every kind of category builder', () => {
    const categories: LearnCategorySlug[] = [
      'SYSTEM_DESIGN', // specialized builder (architecture branch)
      'FRONTEND',
      'BACKEND',
      'MICROSERVICES',
      'DATA_STRUCTURES',
      'IOS',
      'DEVOPS',
      'AI_ML',
      'SCRUM_MASTER', // practitioner branch
      'CLEAN_CODE', // generic fallback builder
    ];
    for (const cat of categories) {
      const prompt = buildTeachingPrompt(topic, 'BEGINNER', cat);
      expect(prompt).toContain(NARRATION_MARKER);
      expect(prompt).toContain('guided tour of 2–4 short sentences');
      expect(prompt).toContain(WIDGET_BLOCK_HEADER);
      // Floors cut ~40% and ceilings added — the old text-wall bands must be gone.
      expect(prompt).toContain('250–450 words');
      expect(prompt).not.toContain('500–800 words');
      expect(prompt).not.toContain('600–900 words');
    }
  });

  it('keeps the Mermaid syntax-safety rules verbatim (Haiku diagram-adherence guard)', () => {
    const prompt = buildTeachingPrompt(topic, 'BEGINNER', 'SYSTEM_DESIGN');
    expect(prompt).toContain('Never use \`end\` as a node ID');
    expect(prompt).toContain('camelCase or underscores, NO spaces');
    expect(prompt).toContain('Mermaid syntax safety');
  });

  it('gives each branch its own widget subset', () => {
    const backend = buildTeachingPrompt(topic, 'BEGINNER', 'BACKEND'); // web-dev
    expect(backend).toContain('flow-simulator');
    expect(backend).toContain('scaling-simulator');
    expect(backend).toContain('cache-simulator');
    expect(backend).not.toContain('distribution-visualizer');

    const dsa = buildTeachingPrompt(topic, 'BEGINNER', 'DATA_STRUCTURES'); // fundamentals
    expect(dsa).toContain('distribution-visualizer');
    expect(dsa).toContain('cache-simulator');
    expect(dsa).not.toContain('scaling-simulator');

    const practitioner = buildTeachingPrompt(topic, 'BEGINNER', 'SCRUM_MASTER'); // agile
    expect(practitioner).toContain('comparison-view');
    expect(practitioner).toContain('timeline-sequencer');
    expect(practitioner).toContain('metric-dashboard');
    expect(practitioner).not.toContain('flow-simulator');
    expect(practitioner).not.toContain('cache-simulator');

    const sd = buildTeachingPrompt(topic, 'BEGINNER', 'SYSTEM_DESIGN'); // architecture → all 7
    for (const w of [
      'flow-simulator',
      'scaling-simulator',
      'cache-simulator',
      'distribution-visualizer',
      'comparison-view',
      'timeline-sequencer',
      'metric-dashboard',
    ]) {
      expect(sd).toContain(w);
    }
  });

  it('does not duplicate the widget catalog for SYSTEM_DESIGN (moved out of the builder)', () => {
    const sd = buildTeachingPrompt(topic, 'BEGINNER', 'SYSTEM_DESIGN');
    expect(sd.split('**flow-simulator**').length - 1).toBe(1);
    expect(sd.split(WIDGET_BLOCK_HEADER).length - 1).toBe(1);
  });

  it('applies the visual contract to deep-dive and generated-topic prompts', () => {
    const deepDive = buildDeepDivePrompt(topic, 'INTERMEDIATE', 'BACKEND');
    expect(deepDive).toContain(NARRATION_MARKER);
    expect(deepDive).toContain(WIDGET_BLOCK_HEADER);

    const generated = buildGeneratedTopicTeachingPrompt(
      {
        title: 'Bloom Filters',
        description: 'Probabilistic membership testing',
        level: 'INTERMEDIATE',
        estimatedMinutes: 25,
        learningObjectives: ['Understand false-positive tradeoffs'],
      },
      'INTERMEDIATE',
      'DATA_STRUCTURES',
    );
    expect(generated).toContain(NARRATION_MARKER);
    expect(generated).toContain(WIDGET_BLOCK_HEADER);
  });

  it('bumped the DB-cache prompt versions for the visual-first rollout', () => {
    expect(LEARN_PROMPT_VERSIONS).toEqual({
      TEACHING: 'teaching-v6',
      DEEP_DIVE: 'deep-dive-v5',
      GENERATED: 'generated-v5',
    });
  });

  it('keeps the anti-bypass exercise contract intact', () => {
    const prompt = buildTeachingPrompt(topic, 'BEGINNER', 'BACKEND');
    expect(prompt).toContain('exercise:mcq');
    expect(prompt).toContain('answered AT LEAST 4 interactive exercises');
  });
});
