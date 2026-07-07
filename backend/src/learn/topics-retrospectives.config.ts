import type { TopicConfig } from './topics.config';

export const RETROSPECTIVES_TOPICS: TopicConfig[] = [
  {
    slug: 'retro-formats-and-facilitation',
    title: 'Retrospective Formats & Facilitation',
    description:
      'Learn the most effective retrospective formats — Start/Stop/Continue, 4Ls, Sailboat, and Mad/Sad/Glad — and how to facilitate them for honest, productive conversations.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Facilitate the five phases of a retrospective: set the stage, gather data, generate insights, decide what to do, and close',
      'Run Start/Stop/Continue, Mad/Sad/Glad, and 4Ls (Liked, Learned, Lacked, Longed For) formats effectively',
      'Create psychological safety using the Prime Directive and anonymous input techniques',
      'Apply time-boxing to each retrospective phase to keep the session focused and productive',
      'Avoid common facilitation anti-patterns: dominating the conversation, ignoring quiet voices, and jumping to solutions too early',
    ],
  },
  {
    slug: 'retro-psychological-safety',
    title: 'Building Psychological Safety in Retros',
    description:
      'Understand how to create an environment where team members feel safe to share honest feedback, admit mistakes, and raise concerns without fear of blame or judgment.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply the Prime Directive to frame retrospectives as learning opportunities rather than blame sessions',
      'Use anonymous input gathering techniques — sticky notes, digital polls, silent writing — to surface issues introverts may not voice',
      'Recognize signs of low psychological safety: silence, surface-level feedback, repeated safe topics, and absence of disagreement',
      'Establish team agreements and ground rules that promote candor, active listening, and constructive feedback',
    ],
  },
  {
    slug: 'retro-choosing-format',
    title: 'Choosing the Right Retrospective Format',
    description:
      'Match retrospective formats to team context, maturity, and the specific challenges being faced. Rotate formats strategically to prevent retro fatigue and surface different types of insights.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Select from at least eight retrospective formats — Sailboat, Starfish, KALM, Lean Coffee, World Cafe, Appreciation, Speed Car, and Three Little Pigs — based on team needs',
      'Match retrospective format to context: new team formation, post-incident, mid-project, or end-of-release',
      'Create a rotation schedule that introduces new formats gradually to prevent staleness and retro fatigue',
      'Adapt standard formats for different team sizes, from pairs through large teams of twelve or more',
    ],
  },
  {
    slug: 'retro-first-retros',
    title: 'Running Your First Retrospectives',
    description:
      'A practical guide for Scrum Masters and team leads facilitating retrospectives for the first time, covering preparation, common pitfalls, and building the retrospective habit.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Prepare for a retrospective by gathering sprint data, selecting a format, and setting up the physical or virtual space',
      'Timebox the retrospective appropriately — 45 minutes for a one-week sprint, 90 minutes for a two-week sprint',
      'Handle common first-retro challenges: awkward silence, one person dominating, and the team saying everything is fine',
      'Close the retrospective with clear commitments and explain how action items will be tracked and followed up',
    ],
  },
  {
    slug: 'retro-action-items',
    title: 'Driving Action from Retrospectives',
    description:
      'Transform retrospective discussions into concrete, trackable improvements — prioritize action items, assign ownership, and build a culture of continuous improvement.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Convert retrospective observations into SMART action items with clear owners and deadlines',
      'Apply dot voting and impact/effort matrices to prioritize improvement actions objectively',
      'Track action item completion across sprints using a visible improvement backlog',
      'Distinguish systemic impediments that require escalation from team-level improvements the team can own',
      'Measure retrospective effectiveness by tracking the percentage of action items completed and their impact on team performance',
    ],
  },
  {
    slug: 'retro-anti-patterns',
    title: 'Retrospective Anti-Patterns & Recovery',
    description:
      'Identify and resolve the most common retrospective anti-patterns — from stale retros and ignored action items to blame culture and facilitator burnout.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Diagnose the top ten retrospective anti-patterns including groundhog day retros, blame games, and silent rooms',
      'Apply targeted interventions for each anti-pattern: new formats for staleness, safety checks for blame, and structured facilitation for silence',
      'Recover from a failed retrospective by acknowledging the failure openly and resetting team expectations',
      'Rotate facilitation responsibility among team members to prevent single-person dependency and build shared ownership',
      'Evaluate when to bring in an external facilitator for sensitive topics, conflicts, or team-level dysfunction',
    ],
  },
  {
    slug: 'retro-metrics-driven',
    title: 'Data-Driven Retrospectives',
    description:
      'Use quantitative data — sprint metrics, flow analytics, and quality indicators — as inputs to retrospective discussions to ground conversations in evidence rather than opinion.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Select and present relevant sprint data — velocity trends, cycle time, escaped defects, and deployment frequency — as conversation starters',
      'Use cumulative flow diagrams and sprint burndown charts to identify bottlenecks and workflow issues collaboratively',
      'Combine quantitative metrics with qualitative team sentiment to build a complete picture of sprint health',
      'Avoid metric misuse by presenting data as discussion input rather than performance judgment',
      'Track improvement trends over multiple sprints to demonstrate the cumulative impact of retrospective actions',
    ],
  },
  {
    slug: 'retro-remote-and-advanced',
    title: 'Remote & Advanced Retrospective Techniques',
    description:
      'Facilitate engaging retrospectives for distributed teams using digital tools, and apply advanced techniques like timeline retrospectives, futurespectives, and data-driven retros.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Facilitate remote retrospectives using Miro, FigJam, or Retrium with asynchronous pre-work and synchronous discussion',
      'Run a timeline retrospective that maps the entire sprint or release to surface patterns invisible in shorter formats',
      'Apply futurespective (pre-mortem) techniques to anticipate risks before they happen',
      'Use quantitative data — cycle time trends, defect rates, deployment frequency — as retrospective inputs alongside qualitative feedback',
      'Design a multi-team retrospective for Scrum-of-Scrums or ART-level continuous improvement',
    ],
  },
  {
    slug: 'retro-scaling',
    title: 'Scaling Retrospectives Across Teams',
    description:
      'Design and facilitate retrospectives that span multiple teams, programs, or the entire organization to surface systemic issues and drive improvements beyond a single team boundary.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design a multi-team retrospective structure that balances team-level insights with cross-team pattern recognition',
      'Facilitate an overall retrospective (e.g., Scrum@Scale or SAFe Inspect and Adapt) for up to fifty participants',
      'Apply the delegation poker technique to assign improvement actions to the appropriate organizational level',
      'Synthesize themes from multiple team retrospectives into an organizational improvement backlog',
      'Measure the effectiveness of scaled retrospectives using cross-team dependency reduction and systemic impediment resolution rate',
    ],
  },
  {
    slug: 'retro-culture-of-improvement',
    title: 'Building a Continuous Improvement Culture',
    description:
      'Go beyond the retrospective ceremony to embed continuous improvement into daily team behavior, organizational habits, and leadership practices that sustain improvement momentum long-term.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design an improvement Kata practice where the team sets a target condition, runs experiments, and inspects results weekly',
      'Create an improvement backlog that is visible, prioritized, and reviewed alongside the product backlog in sprint planning',
      'Apply the Kaizen mindset to encourage small daily improvements rather than relying solely on bi-weekly retrospectives',
      'Build leadership support for continuous improvement by connecting improvement outcomes to business metrics and strategic goals',
      'Evaluate team improvement maturity using a model that progresses from reactive problem-fixing through proactive experimentation to embedded learning habits',
    ],
  },
  {
    slug: 'retro-conflict-and-difficult-conversations',
    title: 'Navigating Conflict & Difficult Conversations',
    description:
      'Facilitate retrospectives where disagreement, interpersonal tension, or blame surfaces, turning conflict into a source of insight rather than a reason to shut the conversation down.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Distinguish productive task conflict from destructive relationship conflict using the Amy Edmondson framing and steer the room toward the former',
      'Apply Nonviolent Communication (observation, feeling, need, request) to reframe accusations into shared problems the team can solve',
      'Use the Ladder of Inference to separate observable facts from the assumptions and judgments fueling a disagreement',
      'Decide when an emotionally charged issue belongs in the retro versus when to take it offline into a 1:1 or mediated conversation',
      'Apply a clean facilitator intervention sequence — name the tension, restate the shared goal, redirect to data — without taking sides',
    ],
  },
  {
    slug: 'retro-knowing-when-not-to-retro',
    title: 'Right-Sizing Cadence & Knowing When Not to Retro',
    description:
      'Decide how often a team genuinely needs a retrospective and recognize when a scheduled retro is the wrong tool, replacing low-value ceremonies with lighter feedback loops.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Match retrospective cadence to team context using flow signals — cycle time variability and unresolved action backlog — rather than a fixed sprint rhythm',
      'Recognize the signals that a retro should be skipped or shortened: empty agendas, repeated completed action items, and a stable, healthy team health-check score',
      'Replace some retros with lighter continuous-feedback mechanisms such as the Spotify Health Check, Lean Coffee, or async pulse surveys',
      'Run a pre-mortem or incident review instead of a routine retro when the trigger is a specific risk or failure rather than a time-box boundary',
      'Calculate the rough cost-versus-value of a recurring retrospective and present a cadence change proposal grounded in completed-action ROI',
    ],
  },
];
