import type { TopicConfig } from './topics.config';

export const AGILE_COACHING_TOPICS: TopicConfig[] = [
  {
    slug: 'ac-coaching-fundamentals',
    title: 'Agile Coaching Fundamentals',
    description:
      'Understand the Agile Coach role — coaching stance, competencies, and how to create lasting team change.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Describe the Agile Coach role and how it differs from Scrum Master',
      'Distinguish the four stances: Teaching, Mentoring, Facilitating, Coaching',
      'Apply the ICAgile coaching competency framework',
      'Understand when to use each coaching stance',
      'Identify the anti-patterns of Agile Coaching: being a Scrum police, doing it for the team',
    ],
  },
  {
    slug: 'ac-coaching-vs-mentoring',
    title: 'Coaching, Mentoring, and Consulting',
    description:
      'Choose the right helping modality — when to coach, mentor, consult, or teach in Agile contexts.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Distinguish coaching (non-directive) from mentoring (directive) in practice',
      'Apply consulting when teams need expert advice, not open exploration',
      'Recognize when teaching is the right intervention (knowledge gaps)',
      'Move fluidly between stances based on team maturity and context',
      'Avoid over-coaching when a direct answer is more effective',
    ],
  },
  {
    slug: 'ac-powerful-questions',
    title: 'Powerful Questions & Active Listening',
    description:
      'Apply coaching-grade listening and questioning to unlock team insight and self-correction.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply levels of listening: downloading, factual, empathic, generative',
      'Ask open, powerful questions that create awareness without leading',
      'Avoid closed, leading, and "why" questions that trigger defensiveness',
      'Reflect and paraphrase to deepen understanding',
      'Use silence as a coaching tool',
    ],
  },
  {
    slug: 'ac-grow-model',
    title: 'The GROW Coaching Model',
    description:
      'Use the GROW model to structure coaching conversations that move individuals and teams from stuck to action.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply GROW: Goal, Reality, Options, Will/Way Forward',
      'Facilitate a 30-minute coaching conversation using GROW',
      'Set SMART goals in the Goal phase of GROW',
      'Explore reality without judgment in the R phase',
      'Generate multiple options before committing to actions in W',
    ],
  },
  {
    slug: 'ac-team-assessment',
    title: 'Agile Team Assessments',
    description:
      'Assess team Agile maturity and health with validated frameworks to create targeted improvement plans.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the Agile Fluency Model (Focusing, Delivering, Optimizing, Strengthening)',
      'Run a Spotify Team Health Check with a Scrum team',
      'Use the Team Effectiveness Assessment (Hackman) for team dynamics',
      'Interpret assessment results and create a targeted coaching plan',
      'Track assessment trends over time to measure coaching impact',
    ],
  },
  {
    slug: 'ac-facilitation-skills',
    title: 'Facilitation Skills for Agile Coaches',
    description:
      'Design and run effective workshops, retrospectives, and decision-making sessions for teams and organizations.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design a workshop agenda with clear outcomes and time boxes',
      'Apply Liberating Structures: 1-2-4-All, TRIZ, Fishbowl, Open Space',
      'Facilitate diverge-converge thinking for group problem solving',
      'Handle dysfunctional group behaviors: domination, silence, groupthink',
      'Use dot voting, affinity mapping, and fist-of-five for decisions',
    ],
  },
  {
    slug: 'ac-conflict-resolution',
    title: 'Conflict Resolution & Nonviolent Communication',
    description:
      'Navigate team conflict using nonviolent communication (NVC) and structured mediation techniques.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the NVC framework: Observation, Feeling, Need, Request',
      'Distinguish conflict from healthy debate and productive disagreement',
      'Mediate a two-person conflict using structured facilitation',
      'Coach leaders to model constructive conflict resolution',
      'Apply the Thomas-Kilmann conflict modes framework',
    ],
  },
  {
    slug: 'ac-lean-change-management',
    title: 'Lean Change Management',
    description:
      'Drive Agile change using Lean Change Management — experiments, feedback loops, and co-creating change with people.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply the Lean Change Canvas for change initiative design',
      'Use change experiments instead of big-bang transformation rollouts',
      'Create a change feedback loop: Plan → Run experiment → Analyze → Decide',
      'Identify and manage change resistance using empathy, not force',
      'Build a coalition of change champions at multiple levels',
    ],
  },
  {
    slug: 'ac-org-design',
    title: 'Organizational Design for Agility',
    description:
      'Apply systems thinking and organizational design principles to remove structural barriers to Agile.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply Conways Law: org structure determines system architecture',
      'Design team topologies: stream-aligned, platform, enabling, complicated-subsystem',
      'Identify organizational impediments that team-level Agile cannot solve',
      'Apply Systems Thinking (Donella Meadows) to organizational dysfunction',
      'Facilitate a value stream mapping workshop to identify waste',
    ],
  },
  {
    slug: 'ac-coaching-leadership',
    title: 'Coaching Leaders & Executives',
    description:
      'Coach managers and executives on servant leadership, Agile mindset, and creating empowering environments.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the Agile Leadership model vs command-and-control management',
      'Coach leaders to shift from output focus to outcome focus',
      'Facilitate leadership retrospectives and Agile culture assessments',
      'Help leaders see their role as creating conditions for team success',
      'Apply Management 3.0 practices: Delegation Boards, Moving Motivators',
    ],
  },
  {
    slug: 'ac-communities-of-practice',
    title: 'Communities of Practice',
    description:
      'Design and grow Communities of Practice (CoPs) that spread Agile knowledge across the organization.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define a Community of Practice and distinguish it from a team or guild',
      'Design a CoP charter: purpose, membership, cadence, governance',
      'Facilitate a regular CoP session that creates value',
      'Grow a CoP from a small group to an organizational knowledge hub',
      'Measure CoP health and value over time',
    ],
  },
  {
    slug: 'ac-enterprise-agile',
    title: 'Enterprise Agile Transformation',
    description:
      'Lead large-scale Agile transformations across 100+ person organizations — strategy, sequencing, and measurement.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 35,
    learningObjectives: [
      'Assess organizational Agile readiness before starting a transformation',
      'Design a transformation roadmap with phases, pilots, and scaling',
      'Apply the Kotter 8-Step change model to Agile transformation',
      'Measure transformation success with DORA metrics and business outcomes',
      'Navigate organizational politics and middle-management resistance',
    ],
  },
  {
    slug: 'ac-measuring-agility',
    title: 'Measuring Organizational Agility',
    description:
      'Define and track meaningful Agile metrics that demonstrate business value, not Scrum compliance.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply DORA metrics: deployment frequency, lead time, MTTR, change failure rate',
      'Use the Agile Fluency Model to track team maturity progression',
      'Build an Agile health dashboard for leadership visibility',
      'Distinguish vanity metrics (velocity, story points) from value metrics',
      'Design OKRs for the Agile transformation initiative itself',
    ],
  },
  {
    slug: 'ac-coaching-ethics',
    title: 'Agile Coaching Ethics & Professional Practice',
    description:
      'Navigate the ethical challenges of Agile coaching — confidentiality, conflicts of interest, and professional boundaries.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply the ICAgile and ICF codes of ethics in coaching engagements',
      'Handle confidential information shared in coaching conversations',
      'Navigate conflicts of interest as an internal vs external Agile Coach',
      'Know when to refer a coachee to a professional counselor or therapist',
      'Define engagement boundaries and end coaching relationships professionally',
    ],
  },
];
