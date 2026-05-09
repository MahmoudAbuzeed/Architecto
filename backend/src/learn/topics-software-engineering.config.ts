import type { TopicConfig } from './topics.config';

export const SOFTWARE_ENGINEERING_TOPICS: TopicConfig[] = [
  // BEGINNER
  {
    slug: 'se-sdlc',
    title: 'Software Development Lifecycle (SDLC)',
    description:
      'Understand the phases of software development from requirements to deployment and maintenance.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Describe the phases of a typical SDLC',
      'Compare Waterfall, Iterative, and Agile lifecycles',
      'Explain why requirements gathering is critical to project success',
      'Understand the role of testing at each SDLC phase',
      'Identify common SDLC pitfalls and how to mitigate them',
    ],
  },
  {
    slug: 'se-agile-scrum',
    title: 'Agile & Scrum',
    description:
      'Master the Agile manifesto, Scrum framework, sprints, ceremonies, and artifacts used in modern software teams.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the 4 values and 12 principles of the Agile manifesto',
      'Describe the Scrum roles: Product Owner, Scrum Master, Dev Team',
      'Run effective Sprint Planning, Daily Standups, Reviews, and Retrospectives',
      'Write good user stories with acceptance criteria',
      'Manage a product backlog and sprint backlog',
    ],
  },
  {
    slug: 'se-version-control-git',
    title: 'Version Control & Git Workflows',
    description:
      'Master Git for team collaboration — branching strategies, pull requests, rebasing, and conflict resolution.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use Git branches, commits, merges, and rebases effectively',
      'Apply GitFlow, trunk-based development, or GitHub Flow',
      'Write clear, informative commit messages',
      'Resolve merge conflicts systematically',
      'Use Git history (git log, git blame, git bisect) for debugging',
    ],
  },
  {
    slug: 'se-requirements',
    title: 'Requirements Engineering',
    description:
      'Gather, document, and validate functional and non-functional requirements that lead to successful systems.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Distinguish functional vs non-functional requirements',
      'Write user stories, use cases, and acceptance criteria',
      'Conduct requirements elicitation with stakeholders',
      'Identify and resolve conflicting requirements',
      'Use requirements traceability matrices',
    ],
  },
  {
    slug: 'se-documentation',
    title: 'Technical Documentation',
    description:
      'Write documentation that developers actually read — ADRs, READMEs, API docs, and runbooks.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 20,
    learningObjectives: [
      'Write a clear README that onboards new developers quickly',
      'Document APIs with OpenAPI/Swagger specs',
      'Write Architecture Decision Records (ADRs) for important choices',
      'Create runbooks for operational procedures',
      'Use Docusaurus or MkDocs for developer portals',
    ],
  },
  // INTERMEDIATE
  {
    slug: 'se-code-reviews',
    title: 'Code Reviews & Pull Request Culture',
    description:
      'Build a high-quality code review culture that improves code quality, shares knowledge, and grows the team.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define what a good pull request looks like (size, description, tests)',
      'Give and receive constructive code review feedback',
      'Use automated checks (CI, linters) to free humans for design concerns',
      'Establish team code review standards and checklists',
      'Measure PR review time and quality metrics',
    ],
  },
  {
    slug: 'se-technical-debt',
    title: 'Technical Debt Management',
    description:
      'Identify, quantify, and manage technical debt — the hidden cost of short-term decisions.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the technical debt metaphor and its interest payments',
      'Classify debt: reckless/prudent, deliberate/inadvertent',
      'Measure technical debt with static analysis tools',
      'Prioritize and communicate debt to stakeholders',
      'Apply the Boy Scout Rule to reduce debt incrementally',
    ],
  },
  {
    slug: 'se-estimation',
    title: 'Software Estimation',
    description:
      'Estimate software work more accurately using story points, T-shirt sizing, and empirical team metrics.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain why software estimation is hard (unknown unknowns)',
      'Use story points and planning poker for relative estimation',
      'Calculate team velocity and use it for sprint planning',
      'Apply three-point estimation (optimistic/realistic/pessimistic)',
      'Communicate estimates as ranges, not single values',
    ],
  },
  {
    slug: 'se-software-metrics',
    title: 'Software Quality Metrics',
    description:
      'Measure software quality objectively — cyclomatic complexity, code coverage, coupling, cohesion.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Measure and reduce cyclomatic complexity in functions',
      'Use code coverage as a quality signal (not a target)',
      'Apply DORA metrics (deployment frequency, lead time, MTTR, change failure rate)',
      'Track coupling and cohesion with static analysis',
      'Use SonarQube or Code Climate for automated quality gates',
    ],
  },
  {
    slug: 'se-kanban',
    title: 'Kanban & Flow Metrics',
    description:
      'Use Kanban for continuous flow, WIP limits, and data-driven improvement of engineering throughput.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 20,
    learningObjectives: [
      'Visualize work with a Kanban board and WIP limits',
      'Measure lead time, cycle time, and throughput',
      'Apply WIP limits to improve flow and reduce multitasking',
      'Use cumulative flow diagrams to spot bottlenecks',
      'Combine Scrum and Kanban (Scrumban) effectively',
    ],
  },
  // ADVANCED
  {
    slug: 'se-team-topologies',
    title: "Team Topologies & Conway's Law",
    description:
      'Design engineering organizations that produce well-architected software — stream-aligned, platform, and enabling teams.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      "Explain Conway's Law and its implications for system architecture",
      'Define the four team types: stream-aligned, platform, enabling, complicated-subsystem',
      'Apply Team Topologies to reorganize for faster flow',
      'Reduce cognitive load through explicit team APIs',
      'Measure team interaction health',
    ],
  },
  {
    slug: 'se-engineering-leadership',
    title: 'Engineering Leadership & Staff Engineer Path',
    description:
      'Grow from senior engineer to staff/principal — the skills, influence patterns, and leadership responsibilities.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the staff engineer archetypes: tech lead, architect, solver, right hand',
      'Lead technical initiatives across multiple teams',
      'Write and present technical design docs for alignment',
      'Mentor engineers and grow team capability',
      'Balance technical depth with organizational breadth',
    ],
  },
  {
    slug: 'se-platform-engineering',
    title: 'Platform Engineering & Developer Experience',
    description:
      'Build internal developer platforms (IDPs) that make product engineers productive and happy.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain what an Internal Developer Platform (IDP) is and its value',
      'Apply the "paved road" concept for golden paths',
      'Measure developer experience with SPACE and DORA metrics',
      'Build self-service infrastructure with Backstage or similar',
      'Balance standardization with developer autonomy',
    ],
  },
];
