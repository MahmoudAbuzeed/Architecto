import type { TopicConfig } from './topics.config';

export const ROADMAPPING_TOPICS: TopicConfig[] = [
  {
    slug: 'road-now-next-later',
    title: 'NOW-NEXT-LATER Roadmapping',
    description:
      'Learn the NOW-NEXT-LATER roadmap format that replaces rigid timelines with flexible time horizons. Understand how to communicate strategic intent without over-committing to specific delivery dates, reducing stakeholder frustration and team pressure.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain why timeline-based roadmaps often fail and how horizon-based formats address those failures',
      'Structure a NOW-NEXT-LATER roadmap with appropriate level of detail for each horizon',
      'Populate each horizon with outcomes and themes rather than specific feature lists',
      'Present a NOW-NEXT-LATER roadmap to stakeholders with appropriate confidence levels per horizon',
      'Update and maintain the roadmap as new information emerges from discovery and delivery',
    ],
  },
  {
    slug: 'road-outcome-based-roadmaps',
    title: 'Outcome-Based Roadmaps',
    description:
      'Move beyond feature-factory roadmaps by anchoring your planning around measurable business and customer outcomes. Learn how to define outcome metrics, link them to strategic objectives, and give teams autonomy to discover the best solutions.',
    level: 'INTERMEDIATE',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Differentiate between output-based roadmaps (features) and outcome-based roadmaps (results)',
      'Define SMART outcome metrics that connect product work to business strategy',
      'Map OKRs to roadmap themes so every initiative traces back to a strategic objective',
      'Empower delivery teams to choose solutions by framing roadmap items as problems to solve',
      'Measure roadmap effectiveness by tracking outcome achievement rather than feature delivery rate',
    ],
  },
  {
    slug: 'road-stakeholder-alignment',
    title: 'Stakeholder Alignment & Roadmap Governance',
    description:
      'Tackle the hardest part of roadmapping: getting and keeping stakeholder buy-in. Learn negotiation techniques, governance cadences, and communication strategies to manage expectations across executives, sales, engineering, and customer success teams.',
    level: 'ADVANCED',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Identify key stakeholder groups and their distinct roadmap needs (executives want strategy, sales wants dates, engineering wants scope)',
      'Facilitate roadmap review sessions that surface conflicts early and drive alignment decisions',
      'Design a governance cadence with quarterly strategic reviews and monthly tactical updates',
      'Handle inbound feature requests and executive escalations without derailing product strategy',
      'Build a stakeholder communication plan with tailored roadmap views for different audiences',
    ],
  },
  {
    slug: 'road-roadmap-types',
    title: 'Roadmap Types & Choosing the Right Format',
    description:
      'Survey the landscape of roadmap formats including timeline, Kanban, theme-based, and opportunity roadmaps. Learn the strengths and weaknesses of each format and how to choose the right one based on your audience, product maturity, and organizational culture.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Compare timeline, Kanban, theme-based, and opportunity roadmap formats and their ideal use cases',
      'Select the appropriate roadmap format based on audience needs, product stage, and planning cadence',
      'Identify the common pitfalls of each roadmap format and strategies to mitigate them',
      'Create multiple roadmap views from the same underlying data to serve different stakeholder audiences',
    ],
  },
  {
    slug: 'road-discovery-driven-planning',
    title: 'Discovery-Driven Roadmap Planning',
    description:
      'Integrate continuous product discovery into roadmap planning so that your roadmap reflects validated learning rather than untested assumptions. Learn how to feed discovery insights into roadmap decisions and adjust plans as new evidence emerges.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Connect discovery outputs (validated opportunities, tested assumptions) to roadmap planning inputs',
      'Build a dual-track process where discovery informs what goes on the roadmap and delivery executes it',
      'Use confidence levels and evidence ratings to communicate roadmap item maturity to stakeholders',
      'Adjust roadmap priorities dynamically based on new customer insights and experiment results',
    ],
  },
  {
    slug: 'road-estimation-and-sizing',
    title: 'Roadmap Estimation & Initiative Sizing',
    description:
      'Learn practical approaches to estimating and sizing roadmap initiatives without falling into the trap of false precision. Understand T-shirt sizing, story point ranges, probabilistic forecasting, and how to communicate uncertainty honestly.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply T-shirt sizing and bucket estimation to quickly size roadmap initiatives at the strategic level',
      'Use reference-class forecasting to ground estimates in historical delivery data from similar past initiatives',
      'Communicate estimation uncertainty using ranges and confidence intervals instead of single-point estimates',
      'Identify the key drivers of estimation error and apply mitigation strategies like timeboxing and spike work',
    ],
  },
  {
    slug: 'road-quarterly-planning',
    title: 'Quarterly Planning & Roadmap Refresh',
    description:
      'Design and facilitate effective quarterly planning processes that refresh the roadmap, reallocate resources, and realign the organization. Learn how to balance top-down strategic direction with bottom-up team input during planning cycles.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Structure a quarterly planning process with clear inputs, decision points, and outputs',
      'Facilitate planning sessions that balance executive priorities with team-level insights and capacity constraints',
      'Allocate resources across roadmap themes using investment portfolio thinking (70/20/10 or similar models)',
      'Run retrospectives on previous quarter roadmap execution to improve planning accuracy over time',
      'Produce planning artifacts that give teams clear direction while preserving flexibility for discovery',
    ],
  },
  {
    slug: 'road-dependencies-and-sequencing',
    title: 'Managing Dependencies & Sequencing',
    description:
      'Address one of the most challenging aspects of roadmapping: managing cross-team dependencies and sequencing work across multiple product areas. Learn dependency mapping, critical path analysis, and strategies to minimize blocking dependencies.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Map dependencies between roadmap initiatives using dependency matrices and directed graphs',
      'Identify the critical path across dependent initiatives and focus risk mitigation efforts accordingly',
      'Apply dependency-breaking strategies such as API contracts, feature flags, and interface decoupling',
      'Coordinate cross-team delivery sequencing through shared milestones and integration checkpoints',
      'Communicate dependency risks to stakeholders with clear impact assessments and mitigation plans',
    ],
  },
  {
    slug: 'road-multi-product-roadmapping',
    title: 'Multi-Product & Platform Roadmapping',
    description:
      'Scale roadmapping practices across a portfolio of products or a platform with multiple consumer teams. Learn how to coordinate roadmaps, manage shared platform investments, and maintain strategic coherence across product lines.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a portfolio-level roadmap that shows strategic themes and investment allocation across multiple products',
      'Coordinate platform roadmap investments that serve multiple product teams without becoming a bottleneck',
      'Balance product-specific roadmap autonomy with portfolio-level strategic coherence and shared capabilities',
      'Facilitate cross-product roadmap alignment sessions that resolve resource conflicts and identify synergies',
      'Establish portfolio governance that reviews cross-product roadmap health and adjusts investment ratios',
    ],
  },
  {
    slug: 'road-roadmap-tooling-and-ops',
    title: 'Roadmap Tooling & Operational Excellence',
    description:
      'Evaluate and implement roadmap tooling that supports your planning process. Learn how to set up roadmap operations including data hygiene, status tracking, progress reporting, and automated stakeholder updates that keep the roadmap a living document.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Evaluate roadmap tools (Productboard, Aha!, Jira Plans, spreadsheet-based) against your team size and process maturity',
      'Design a roadmap data model that connects strategic themes to epics, stories, and delivery metrics',
      'Implement status tracking and progress reporting that gives stakeholders visibility without micromanagement',
      'Automate roadmap updates by integrating with delivery tools to reflect actual progress in real time',
      'Establish roadmap hygiene practices including regular grooming, archiving completed items, and versioning',
    ],
  },
  {
    slug: 'road-prioritization-frameworks',
    title: 'Prioritization Frameworks for Roadmaps',
    description:
      'Apply scoring frameworks like RICE, WSJF, and Kano to rank competing roadmap initiatives objectively. Learn how each framework weights value, effort, and risk, and develop the judgment to know when a lightweight gut-check beats a heavyweight scoring exercise.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Calculate RICE scores (Reach, Impact, Confidence, Effort) and interpret the relative ranking they produce',
      'Apply Weighted Shortest Job First (WSJF) to sequence initiatives by cost of delay divided by job size',
      'Use the Kano model to classify features as basic, performance, or delighter and weight them accordingly',
      'Recognize when scoring frameworks add false precision and a simpler value-versus-effort matrix is sufficient',
      "Combine quantitative scores with strategic judgment so frameworks inform decisions rather than dictate them",
    ],
  },
  {
    slug: 'road-sunsetting-and-deprecation',
    title: 'Sunsetting & Deprecation Roadmaps',
    description:
      'Plan the deliberate retirement of features, products, and capabilities as a first-class part of roadmapping. Learn how to evaluate candidates for sunset, sequence migration paths, and communicate end-of-life decisions to minimize customer churn and support burden.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Evaluate sunset candidates using usage analytics, maintenance cost, and strategic fit against retention risk',
      'Build a deprecation timeline with clear phases: announcement, migration window, read-only, and shutdown',
      'Design customer migration paths and incentives that reduce churn when a capability is retired',
      'Apply RACI and stakeholder mapping to coordinate sunset decisions across support, sales, and legal',
      "Recognize when keeping a low-usage feature alive is cheaper than the political and migration cost of killing it",
    ],
  },
];
