import type { TopicConfig } from './topics.config';

export const DESIGN_THINKING_TOPICS: TopicConfig[] = [
  // ── Beginner ──────────────────────────────────────────────────────────
  {
    slug: 'dt-empathize-and-define',
    title: 'Empathize & Define: Understanding the Problem',
    description:
      'Master the first two phases of the Stanford d.school Design Thinking framework — deeply understanding users through empathy research and synthesizing observations into actionable problem statements.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the five phases of Design Thinking (Empathize, Define, Ideate, Prototype, Test) and their non-linear, iterative nature',
      'Conduct empathy interviews using open-ended questions, observation, and immersion to uncover latent user needs beyond stated preferences',
      'Build an empathy map capturing what users say, think, do, and feel to synthesize research into a shared team understanding',
      'Craft a Point of View (POV) statement: [User] needs [need] because [insight] that reframes the problem space',
      'Distinguish between a symptom-level problem statement and a root-cause insight using the Five Whys technique',
    ],
  },
  {
    slug: 'dt-user-personas-journeys',
    title: 'User Personas & Journey Mapping',
    description:
      'Create evidence-based personas that represent real user segments and map their end-to-end journeys to identify pain points, emotional highs, and design opportunities across every touchpoint.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Build research-backed personas with demographics, goals, frustrations, behaviors, and context that go beyond fictional stereotypes',
      'Create a customer journey map with stages, actions, thoughts, emotions, and touchpoints that reveals the full user experience',
      'Identify moments of truth in the user journey where experience quality most strongly influences satisfaction and retention',
      'Apply jobs-to-be-done framing to complement personas by focusing on the functional, social, and emotional jobs users hire products for',
    ],
  },
  {
    slug: 'dt-problem-framing',
    title: 'Problem Framing & How Might We Questions',
    description:
      'Transform vague challenges into well-framed design problems using reframing techniques, How Might We questions, and constraint mapping that opens up the solution space productively.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Convert a broad design challenge into multiple How Might We (HMW) questions at different levels of specificity',
      'Apply problem reframing techniques to challenge assumptions and discover alternative problem definitions',
      'Map constraints explicitly — technical, business, time, regulatory — to distinguish real constraints from assumed ones',
      'Use the problem statement canvas to articulate who is affected, what the current state is, and what success looks like',
      'Evaluate problem frames by assessing whether they are too narrow (limiting solutions) or too broad (lacking focus)',
    ],
  },
  {
    slug: 'dt-stakeholder-alignment',
    title: 'Stakeholder Alignment & Design Briefs',
    description:
      'Align cross-functional stakeholders around a shared understanding of the problem and design direction — creating design briefs, running alignment workshops, and managing competing priorities.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Create a design brief that articulates the problem, target users, success criteria, constraints, and project scope',
      'Facilitate a stakeholder alignment workshop using exercises like assumption mapping, priority poker, and success spectrum',
      'Identify and reconcile conflicting stakeholder perspectives by mapping each to user needs and business outcomes',
      'Apply the RACI framework to clarify decision-making roles across design, product, engineering, and business stakeholders',
    ],
  },

  // ── Intermediate ──────────────────────────────────────────────────────
  {
    slug: 'dt-ideate-and-prototype',
    title: 'Ideate & Prototype: Generating and Building Solutions',
    description:
      'Apply divergent thinking techniques to generate a wide range of solutions, then rapidly prototype the most promising ideas using low-fidelity methods that maximize learning per dollar spent.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      "Facilitate a structured brainstorming session using rules: defer judgment, encourage wild ideas, build on others' ideas, go for quantity",
      'Apply ideation techniques beyond brainstorming: Crazy 8s, SCAMPER, How Might We questions, and worst possible idea reversal',
      'Select promising ideas using dot voting, feasibility-impact matrices, and concept selection criteria',
      'Build low-fidelity prototypes — paper prototypes, storyboards, role-playing, and Wizard of Oz simulations — optimized for speed of learning',
      'Define the critical assumptions each prototype is designed to test and articulate what success and failure look like',
    ],
  },
  {
    slug: 'dt-rapid-experimentation',
    title: 'Rapid Experimentation & Assumption Testing',
    description:
      'Design fast, cheap experiments that validate or invalidate critical assumptions before committing to full development — using fake doors, concierge MVPs, landing page tests, and pretotype techniques.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Map the riskiest assumptions behind a product concept using an assumption mapping matrix (high impact, high uncertainty)',
      'Design minimum viable experiments: fake door tests, Wizard of Oz, concierge, and landing page smoke tests',
      'Define experiment success criteria with quantitative thresholds before running the test to avoid confirmation bias',
      'Analyze experiment results to make evidence-based pivot, persevere, or iterate decisions',
      'Apply the build-measure-learn loop from Lean Startup to structure iterative cycles of validated learning',
    ],
  },
  {
    slug: 'dt-co-design-workshops',
    title: 'Co-Design & Participatory Design Workshops',
    description:
      'Involve users, stakeholders, and cross-functional team members as active co-creators in the design process through participatory design workshops, design sprints, and collaborative sense-making activities.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Plan and facilitate a co-design workshop with users as active participants generating solutions alongside the design team',
      'Apply participatory design methods: collaborative sketching, design games, body storming, and scenario enactment',
      'Adapt the Google Design Sprint framework to compress discovery, ideation, prototyping, and testing into a five-day process',
      'Manage group dynamics during workshops: balancing vocal and quiet participants, handling conflict, and maintaining creative energy',
      'Synthesize workshop outputs into actionable design directions using affinity diagramming and theme clustering',
    ],
  },

  // ── Advanced ──────────────────────────────────────────────────────────
  {
    slug: 'dt-test-iterate-scale',
    title: 'Test, Iterate & Scale Design Thinking',
    description:
      'Run structured prototype tests with users, iterate based on evidence, and scale Design Thinking practices across an organization — from individual projects to enterprise innovation culture.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design a prototype test plan with specific hypotheses, participant criteria, test tasks, and measurable success metrics',
      'Synthesize test feedback using a capture grid (likes, wishes, questions, ideas) and decide whether to pivot, persevere, or iterate',
      'Apply Design Thinking to complex system-level challenges: service design, organizational change, and multi-stakeholder problems',
      'Build a Design Thinking facilitation toolkit with workshop templates, time-boxed agendas, and remote collaboration adaptations',
      'Measure the impact of Design Thinking initiatives using innovation metrics: time-to-insight, idea-to-validation cycle time, and solution adoption rates',
    ],
  },
  {
    slug: 'dt-systems-thinking-integration',
    title: 'Systems Thinking & Service Design Integration',
    description:
      'Extend Design Thinking beyond individual products to complex systems — applying systems thinking, service blueprinting, and ecosystem mapping to design holistic experiences across multiple touchpoints and actors.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply systems thinking principles to map feedback loops, leverage points, and unintended consequences in complex design challenges',
      'Create service blueprints that map frontstage interactions, backstage processes, and support systems across the full service delivery chain',
      'Design for ecosystem-level outcomes by mapping all actors, touchpoints, channels, and dependencies in a multi-stakeholder system',
      'Identify systemic root causes using causal loop diagrams that reveal why surface-level fixes often create new problems elsewhere',
      'Integrate Design Thinking with systems thinking to balance human-centered desirability with systemic viability and feasibility',
    ],
  },
  {
    slug: 'dt-organizational-innovation',
    title: 'Organizational Innovation & Design Culture',
    description:
      'Build a culture of design-led innovation across an organization — establishing design thinking practices, measuring innovation impact, training facilitators, and embedding human-centered processes into business strategy.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a Design Thinking training program for non-designers that builds empathy, prototyping, and experimentation skills across the organization',
      'Create an innovation portfolio framework that balances incremental improvements, adjacent innovations, and transformational bets',
      'Establish design thinking rituals — regular empathy sessions, prototype reviews, and learning showcases — that sustain creative culture',
      'Measure organizational design maturity using frameworks that assess mindset, methods, environments, and leadership commitment',
      'Build a business case for design thinking investment by connecting human-centered innovation practices to revenue, retention, and competitive advantage metrics',
    ],
  },
  {
    slug: 'dt-research-methods-mixing',
    title: 'Mixing Qualitative & Quantitative Research Methods',
    description:
      'Choose and triangulate the right research methods for a given design question — combining generative qualitative inquiry with evaluative quantitative signals while judging when each method is appropriate and when it is not.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Place research methods on the attitudinal-versus-behavioral and qualitative-versus-quantitative axes of the Nielsen Norman landscape to match a method to the research question',
      'Decide when generative methods (diary studies, contextual inquiry) are warranted versus when evaluative methods (usability testing, surveys) better fit the maturity of the problem',
      'Triangulate findings across at least two methods to separate a real signal from an artifact of a single biased instrument',
      'Choose a defensible qualitative sample size using saturation as the stopping rule, and avoid over-interpreting statistically underpowered quantitative samples',
      'Recognize when NOT to run new research — when existing evidence already answers the question or when the cost of insight exceeds the decision it informs',
    ],
  },
  {
    slug: 'dt-ethics-bias-inclusive-design',
    title: 'Ethical, Inclusive & Bias-Aware Design',
    description:
      'Surface and counter the cognitive and structural biases that distort human-centered work, and design inclusively for the full range of users — treating ethics and accessibility as first-class design constraints rather than afterthoughts.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Identify how confirmation bias, the false-consensus effect, and survivorship bias contaminate research synthesis, and apply assumption-tracking and devil-advocate roles to counter them',
      'Apply the Microsoft Inclusive Design principles of recognizing exclusion, solving for one then extending to many, and designing with permanent, temporary, and situational constraints in mind',
      'Audit a concept against an ethical-risk framework such as consequence scanning to anticipate harms, dark patterns, and disproportionate impact on vulnerable groups',
      'Use the Persona Spectrum and accessibility heuristics (WCAG perceivable-operable-understandable-robust) to judge when an inclusive variant is required versus optional',
      'Decide when an ethically risky feature should be reframed, deferred, or killed rather than shipped, and document the tradeoff for stakeholder accountability',
    ],
  },
];
