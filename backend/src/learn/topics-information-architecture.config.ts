import type { TopicConfig } from './topics.config';

export const INFORMATION_ARCHITECTURE_TOPICS: TopicConfig[] = [
  // ── Beginner ──────────────────────────────────────────────────────────
  {
    slug: 'ia-foundations-and-mental-models',
    title: 'Information Architecture Foundations',
    description:
      'Understand what information architecture is, why it matters for digital products, and how users form mental models that shape navigation expectations.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define information architecture and its four core components: organization, labeling, navigation, and search',
      'Explain how user mental models differ from system models and why this gap causes usability problems',
      "Apply Rosenfeld and Morville's IA framework to evaluate an existing product structure",
      'Create a basic sitemap that maps content hierarchy for a small website or application',
      'Identify common IA anti-patterns: too-deep hierarchies, jargon labels, and orphan content',
    ],
  },
  {
    slug: 'ia-organization-schemes',
    title: 'Organization Schemes & Structures',
    description:
      'Learn the fundamental ways to organize information — alphabetical, chronological, geographical, topical, and task-based schemes — and understand when each structure best serves user needs.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Distinguish between exact organization schemes (alphabetical, chronological) and ambiguous schemes (topical, audience-based)',
      'Select the appropriate organizational structure — hierarchy, matrix, sequential, or database — based on content type and user tasks',
      'Apply polyhierarchy to organize content that legitimately belongs in multiple categories without creating confusion',
      'Design a top-down categorization structure using established domain conventions and user-centered labels',
    ],
  },
  {
    slug: 'ia-labeling-systems',
    title: 'Labeling Systems & Controlled Vocabularies',
    description:
      'Design clear, consistent labels for navigation, headings, and links that match user language and reduce cognitive load when scanning and wayfinding through digital products.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Evaluate navigation labels against user terminology using evidence from search logs, support tickets, and research transcripts',
      'Apply labeling best practices: front-load keywords, avoid jargon, use parallel grammatical structure, and maintain consistent scope',
      'Build a controlled vocabulary that maps synonyms, preferred terms, and related terms for consistent content classification',
      'Identify labeling failures through analytics: high bounce rates on category pages, back-button navigation patterns, and repeated searches',
    ],
  },
  {
    slug: 'ia-sitemaps-and-wireflows',
    title: 'Sitemaps, Wireflows & IA Documentation',
    description:
      'Create professional IA deliverables — sitemaps, wireflows, and content maps — that communicate structure to stakeholders and guide design and development teams through implementation.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create a visual sitemap using standard notation to represent page hierarchy, cross-links, and content groupings',
      'Design wireflows that combine page structure with user task flows to illustrate how IA supports key user journeys',
      'Document content types and their relationships using content models that specify attributes, metadata, and connections',
      'Present IA documentation to stakeholders by connecting structural decisions to user research findings and business goals',
    ],
  },

  // ── Intermediate ──────────────────────────────────────────────────────
  {
    slug: 'ia-card-sorting-taxonomy',
    title: 'Card Sorting & Taxonomy Design',
    description:
      'Use card sorting techniques to discover how users naturally group content, then translate findings into a robust taxonomy and classification system.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design and run an open card sort to discover natural content groupings from user data',
      'Conduct a closed card sort to validate an existing navigation structure against user expectations',
      'Analyze card sort results using dendrograms, similarity matrices, and agreement percentages',
      'Build a controlled vocabulary and taxonomy that balances user language with domain terminology',
      'Apply faceted classification to organize complex content with multiple attributes like filters and tags',
    ],
  },
  {
    slug: 'ia-search-systems',
    title: 'Search Systems & Findability',
    description:
      'Design effective search experiences that complement navigation — configuring search algorithms, designing results pages, and using faceted filtering to help users find content quickly.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design a search interface with autocomplete, suggested queries, and scoped search zones for different content types',
      'Configure search relevance by weighting fields, boosting recent content, and incorporating synonym matching',
      'Build faceted search and filtering systems that let users progressively narrow results by multiple attributes',
      'Analyze search analytics — top queries, zero-result searches, and click-through rates — to improve IA and content gaps',
    ],
  },
  {
    slug: 'ia-cross-channel-ia',
    title: 'Cross-Channel & Multi-Platform IA',
    description:
      'Design information architecture that works consistently across web, mobile, voice interfaces, and embedded contexts — adapting navigation and structure to device constraints and usage patterns.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Adapt a desktop navigation structure for mobile using progressive disclosure, priority-plus patterns, and contextual shortcuts',
      'Design IA for voice interfaces by mapping conversational intents to content hierarchies and disambiguation strategies',
      "Create a unified content architecture that serves multiple platforms while respecting each channel's unique interaction model",
      'Apply responsive IA principles that adjust navigation depth, label length, and feature exposure based on screen size and context',
    ],
  },

  // ── Advanced ──────────────────────────────────────────────────────────
  {
    slug: 'ia-navigation-patterns-at-scale',
    title: 'Navigation Systems & IA at Scale',
    description:
      'Design navigation patterns for large-scale applications — global and local navigation, mega menus, breadcrumbs, cross-linking, and governance for evolving IA over time.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design multi-level navigation systems combining global nav, local nav, contextual links, and utility navigation',
      'Apply tree testing to validate navigation paths and measure findability scores before development',
      'Create an IA governance plan that defines ownership, change processes, and content lifecycle management',
      'Design search-dominant IA for content-heavy platforms with faceted search, filters, and synonym mapping',
      'Evaluate IA effectiveness using analytics: search exit rates, navigation paths, content engagement, and task completion funnels',
    ],
  },
  {
    slug: 'ia-enterprise-ia-governance',
    title: 'Enterprise IA & Content Governance',
    description:
      'Manage information architecture for large organizations with thousands of pages — federated governance models, taxonomy management tools, content lifecycle policies, and migration strategies.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a federated IA governance model that balances central consistency with departmental autonomy across business units',
      'Build a taxonomy management process with change request workflows, impact analysis, and versioning for controlled vocabularies',
      'Plan and execute a large-scale content migration by mapping legacy structures to new IA while preserving SEO equity and user bookmarks',
      'Implement content lifecycle policies covering creation, review, archival, and retirement with automated triggers and notifications',
      'Measure IA health using a scorecard combining findability metrics, content freshness ratios, and structural debt indicators',
    ],
  },
  {
    slug: 'ia-ia-for-complex-applications',
    title: 'IA for Complex & Data-Heavy Applications',
    description:
      'Architect information systems for complex enterprise applications — dashboards, admin panels, data-intensive tools, and multi-role platforms where diverse user types need different views of the same data.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design role-based navigation that surfaces relevant features for each user type without creating entirely separate interfaces',
      'Apply progressive disclosure patterns to manage complexity in data-heavy applications: defaults, filters, drill-downs, and detail layers',
      'Structure dashboard IA using information hierarchy principles: overview first, zoom and filter, details on demand',
      'Create object-oriented IA that organizes around domain entities and their relationships rather than feature silos',
      'Evaluate IA decisions for complex applications using task analysis, cognitive walkthrough, and first-click testing methodologies',
    ],
  },
  {
    slug: 'ia-validation-tree-testing',
    title: 'Validating IA: Tree Testing & First-Click Studies',
    description:
      'Run quantitative IA validation studies — tree tests, first-click tests, and reverse card sorts — to measure findability and decide whether a structure is ready to ship or needs another iteration.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design an unmoderated tree test with realistic task scenarios and interpret success rate, directness, and time-to-locate metrics from tools like Treejack',
      'Set a defensible findability benchmark and decide when results justify shipping versus a structural redesign rather than chasing a perfect score',
      "Run a first-click test and apply Bob Bailey's research linking first-click accuracy to overall task success to prioritize fixes",
      'Distinguish when tree testing is the right method versus when usability testing or analytics will answer the question better and cheaper',
      'Segment validation results by user role and prior knowledge to detect when one structure cannot serve distinct audiences equally',
    ],
  },
  {
    slug: 'ia-semantic-structure-seo',
    title: 'Semantic Structure, Metadata & Discoverability',
    description:
      'Connect IA decisions to external discoverability — URL structure, structured data, internal linking, and metadata — so that information is findable through search engines and AI assistants, not only on-site navigation.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Map a content hierarchy to a clean, stable URL structure and design redirect strategies that preserve link equity during IA changes',
      'Apply Schema.org structured data and breadcrumb markup so search engines and AI agents can interpret content relationships',
      'Design internal linking and pillar-cluster models that reinforce topical authority while matching the navigational IA users experience',
      'Judge when SEO-driven structure conflicts with user-centered IA and decide which constraint wins for a given page type',
      'Measure discoverability impact using metrics such as organic landing-page coverage, crawl depth, and zero-click search exposure',
    ],
  },
];
