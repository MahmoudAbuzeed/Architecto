import type { TopicConfig } from './topics.config';

export const CONTENT_STRATEGY_TOPICS: TopicConfig[] = [
  // ── Beginner ──────────────────────────────────────────────────────────
  {
    slug: 'cs-content-audit-and-voice',
    title: 'Content Audit & Voice and Tone',
    description:
      'Learn how to evaluate existing content through systematic audits, and establish a consistent voice and tone framework that aligns brand personality with user needs across every touchpoint.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Conduct a quantitative content audit: inventory all content assets, catalog metadata, and identify gaps, redundancies, and outdated material',
      'Perform a qualitative content assessment evaluating accuracy, relevance, readability, and alignment with user needs',
      "Define brand voice attributes using a voice chart: describe what the brand is (e.g., confident, not arrogant) with do/don't examples",
      'Create a tone spectrum that adapts voice across contexts: onboarding (warm, encouraging), error states (empathetic, clear), legal (precise, neutral)',
      'Write content style guidelines covering terminology, capitalization, punctuation, and inclusive language standards',
    ],
  },
  {
    slug: 'cs-ux-writing-fundamentals',
    title: 'UX Writing & Microcopy Fundamentals',
    description:
      'Master the craft of writing interface text — button labels, error messages, onboarding flows, empty states, and tooltips — that guides users, reduces friction, and reflects brand personality.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply UX writing principles: clarity over cleverness, front-loading important information, and using active voice with specific verbs',
      'Write effective error messages that explain what happened, why it happened, and what the user can do to fix it',
      'Design onboarding copy that progressively introduces features without overwhelming new users',
      'Create empty state messages that guide users toward their first meaningful action rather than showing blank screens',
      'Write accessible microcopy for buttons, links, and labels that makes sense out of visual context for screen reader users',
    ],
  },
  {
    slug: 'cs-content-types-formats',
    title: 'Content Types & Format Selection',
    description:
      'Understand the spectrum of content types — long-form, short-form, multimedia, interactive — and learn to select the right format based on user intent, context, and channel constraints.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Classify content types by purpose: informational, navigational, transactional, and community content',
      'Select the appropriate content format (article, video, infographic, interactive tool) based on content complexity and user learning preferences',
      'Design content hierarchies within pages using headings, summaries, progressive disclosure, and scannable formatting patterns',
      'Apply the inverted pyramid structure to front-load key information for users who scan rather than read sequentially',
    ],
  },
  {
    slug: 'cs-content-for-user-journeys',
    title: 'Content Mapping for User Journeys',
    description:
      'Map content to every stage of the user journey — awareness, consideration, conversion, onboarding, retention, and advocacy — ensuring users find the right content at the right moment.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Map content needs to each stage of the user journey: discovery, evaluation, activation, engagement, and retention',
      'Identify content gaps by overlaying existing content inventory onto the user journey map and flagging missing stages',
      'Design content pathways that guide users from one piece of content to the next based on intent signals and progressive needs',
      'Apply messaging frameworks that align value propositions with user motivations at each journey stage',
    ],
  },

  // ── Intermediate ──────────────────────────────────────────────────────
  {
    slug: 'cs-content-modeling-governance',
    title: 'Content Modeling & Governance',
    description:
      'Design structured content models that separate content from presentation, enable omnichannel delivery, and establish governance processes that keep content accurate, consistent, and sustainable at scale.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Build a content model defining content types, attributes, and relationships that enable structured authoring and reuse',
      'Design content for omnichannel delivery using the Create Once Publish Everywhere (COPE) approach with modular, channel-agnostic content blocks',
      'Establish a content governance framework with ownership roles (creators, reviewers, approvers), review cadences, and sunset policies',
      'Create editorial workflows and content calendars that coordinate cross-functional teams: product, marketing, legal, and support',
      'Define content quality metrics: readability scores (Flesch-Kincaid), findability rates, content freshness ratios, and user feedback loops',
    ],
  },
  {
    slug: 'cs-seo-content-strategy',
    title: 'SEO & Content Discoverability',
    description:
      'Integrate search engine optimization into content strategy — keyword research, search intent alignment, content structure for featured snippets, and technical SEO fundamentals that drive organic visibility.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Conduct keyword research using search volume, competition, and intent analysis to identify content opportunities',
      'Align content with search intent types: informational, navigational, commercial, and transactional queries',
      'Structure content for featured snippets and rich results using headings, lists, tables, and schema markup',
      'Apply on-page SEO best practices: title tags, meta descriptions, internal linking, and URL structure optimization',
      'Measure content discoverability using organic traffic, keyword rankings, click-through rates, and search console data',
    ],
  },
  {
    slug: 'cs-content-design-process',
    title: 'Content Design & Collaborative Workflows',
    description:
      'Practice content design as a collaborative discipline — pairing with product designers, researchers, and engineers to create content that solves user problems through words, structure, and interaction patterns.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply the content design process: research, define, ideate, draft, test, iterate — embedded within the product design lifecycle',
      'Collaborate with product designers using content-first wireframes that establish information hierarchy before visual design',
      'Run content testing methods: cloze tests, highlight tests, and A/B copy tests to validate content effectiveness with real users',
      'Create content pair-writing sessions where content designers and product designers co-create interface text in real time',
      'Build content design artifacts: content matrices, decision trees, and conversation flows that document content logic',
    ],
  },

  // ── Advanced ──────────────────────────────────────────────────────────
  {
    slug: 'cs-content-ops-and-measurement',
    title: 'Content Operations & Strategic Measurement',
    description:
      'Build content operations infrastructure that scales — content management systems, localization pipelines, personalization strategies, and measurement frameworks that prove content ROI.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design a content operations tech stack: CMS selection criteria, headless vs coupled CMS tradeoffs, and integration with design systems',
      'Build a localization and internationalization pipeline covering translation management, cultural adaptation, and right-to-left language support',
      'Implement content personalization strategies using audience segmentation, behavioral triggers, and progressive profiling while respecting privacy',
      'Create a content measurement framework mapping content KPIs (engagement, conversion, satisfaction) to business outcomes with attribution modeling',
      'Develop a content debt reduction plan: prioritize migration, consolidation, and retirement of legacy content using impact and effort scoring',
    ],
  },
  {
    slug: 'cs-ai-content-strategy',
    title: 'AI-Assisted Content & Conversational Design',
    description:
      'Navigate the intersection of AI and content strategy — leveraging AI for content creation and optimization, designing conversational interfaces, and establishing governance for AI-generated content quality.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design content workflows that integrate AI assistance for drafting, editing, and optimization while maintaining brand voice and accuracy',
      'Create conversation design patterns for chatbots and voice assistants: personality definition, dialog flows, error handling, and escalation paths',
      'Establish editorial standards and review processes for AI-generated content covering accuracy verification, bias detection, and tone alignment',
      'Design prompt templates and content briefs that produce consistent, high-quality AI outputs across content types and channels',
      'Evaluate the ethical implications of AI content generation: transparency with users, attribution, misinformation risk, and content authenticity',
    ],
  },
  {
    slug: 'cs-content-strategy-leadership',
    title: 'Content Strategy Leadership & Organizational Impact',
    description:
      'Lead content strategy at the organizational level — building content teams, defining content vision, measuring strategic impact, and advocating for content as a core business capability.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Build and structure a content team with defined roles: content strategists, UX writers, content designers, and content operations specialists',
      'Create an organizational content strategy that aligns content vision with business goals, user needs, and brand positioning',
      "Design content maturity assessments that evaluate an organization's content capabilities across strategy, process, people, and technology",
      'Build executive-level content business cases using metrics that connect content investment to revenue, retention, support deflection, and brand equity',
      'Develop a multi-year content roadmap that phases capability building, tool adoption, governance maturity, and team growth',
    ],
  },
  {
    slug: 'cs-accessible-plain-language',
    title: 'Accessible & Plain-Language Content',
    description:
      'Write content that meets WCAG 2.2 success criteria and plain-language standards so it is usable by people with disabilities, low literacy, and limited time, while knowing when readability scores mislead.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply WCAG 2.2 content-relevant criteria (3.1.5 Reading Level, 2.4.6 Headings and Labels, 1.1.1 Non-text Content) to evaluate and remediate copy',
      'Rewrite dense content using plain-language techniques from the Federal Plain Language Guidelines: short sentences, common words, active voice, and one idea per paragraph',
      'Write meaningful alt text and link text that conveys purpose out of context, distinguishing decorative from informative images',
      'Judge when readability metrics like Flesch-Kincaid mislead — technical audiences, jargon-required domains, or localized text — and not optimize for the score alone',
      'Test content accessibility with screen reader walkthroughs and comprehension testing with representative users rather than relying solely on automated checkers',
    ],
  },
  {
    slug: 'cs-information-architecture-taxonomy',
    title: 'Information Architecture & Content Taxonomy',
    description:
      'Organize, label, and structure content collections using taxonomies, metadata, and navigation models so users can find what they need, validated through card sorting and tree testing.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      "Design a content taxonomy and controlled vocabulary, distinguishing flat tags, hierarchical categories, and faceted classification per Rosenfeld and Morville's IA model",
      'Run open and closed card sorting to derive user mental models, and interpret similarity matrices and dendrograms to inform grouping',
      'Validate navigation labels and hierarchy with tree testing, measuring success rate, directness, and time to locate target content',
      'Define a metadata schema and governance rules that keep tags consistent and support filtering, search, and content reuse',
      'Decide when to invest in formal IA versus lightweight tagging based on content volume, findability complaints, and search log evidence',
    ],
  },
];
