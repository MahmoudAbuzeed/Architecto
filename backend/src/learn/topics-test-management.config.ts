import type { TopicConfig } from './topics.config';

export const TEST_MANAGEMENT_TOPICS: TopicConfig[] = [
  {
    slug: 'tmgmt-process',
    title: 'QA Process & SDLC Integration',
    description:
      'Understand where QA fits in Agile, waterfall, and modern development processes.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      "Explain QA's role in waterfall vs Agile SDLC",
      'Describe shift-left and shift-right testing',
      "Define QA's responsibilities vs developer's testing responsibilities",
      'Understand the cost of defects found late',
      'Map QA activities to each phase of the SDLC',
    ],
  },
  {
    slug: 'tmgmt-estimation',
    title: 'Test Estimation',
    description:
      'Estimate testing effort accurately with work breakdown, analogy, and three-point estimation.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply work breakdown structure for test estimation',
      'Use analogous estimation from past similar projects',
      'Apply three-point estimation (optimistic, realistic, pessimistic)',
      'Account for test setup, execution, and reporting time',
      'Communicate estimation uncertainty to stakeholders',
    ],
  },
  {
    slug: 'tmgmt-strategy',
    title: 'Test Strategy Development',
    description:
      'Create test strategies that align testing effort with project risk and business goals.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Distinguish test strategy from test plan',
      'Define the testing scope, approach, and risk coverage',
      'Select appropriate test types for the project',
      'Define quality gates and release criteria',
      'Align the test strategy with business priorities',
    ],
  },
  {
    slug: 'tmgmt-reporting',
    title: 'Test Reporting & Communication',
    description:
      'Report test progress and quality status effectively to stakeholders and management.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Write clear test summary reports for management',
      'Create test dashboards with execution and defect metrics',
      'Communicate quality risk when insufficient testing was done',
      'Report on escape rate and defects found in production',
      'Present QA metrics in business terms, not just test counts',
    ],
  },
  {
    slug: 'tmgmt-release-criteria',
    title: 'Release Readiness & Go/No-Go',
    description:
      'Define and evaluate release criteria — when is the software ready to ship?',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define measurable release criteria (exit criteria)',
      'Conduct a pre-release quality assessment',
      'Facilitate a go/no-go decision meeting',
      'Document known issues and acceptable risks at release',
      'Create release notes and known defects documentation',
    ],
  },
  {
    slug: 'tmgmt-defect-lifecycle',
    title: 'Defect Lifecycle Management',
    description:
      'Manage defects from discovery to closure — triage, prioritization, and resolution tracking.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define defect severity and priority correctly',
      'Lead defect triage meetings effectively',
      'Track defect aging and resolution SLAs',
      'Apply root cause analysis to recurring defect patterns',
      'Measure defect removal efficiency across test phases',
    ],
  },
  {
    slug: 'tmgmt-qms',
    title: 'Quality Management Systems',
    description:
      'Implement QMS practices — process audits, quality improvement, and ISO/CMMI compliance.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain QMS principles: plan, do, check, act (PDCA)',
      'Conduct process audits and identify improvement opportunities',
      'Apply root cause analysis to process failures',
      'Understand ISO 9001 and ISO 25010 for software quality',
      'Measure process maturity with CMMI levels',
    ],
  },
  {
    slug: 'tmgmt-team-leadership',
    title: 'QA Team Leadership',
    description:
      'Lead and develop a high-performing QA team — hiring, mentoring, and career development.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define QA roles and career ladders (QA Analyst → Senior → Lead → Manager)',
      'Interview and assess QA candidates effectively',
      'Mentor junior QA engineers on technical and soft skills',
      'Define and measure QA team OKRs',
      'Foster a culture of quality across the engineering organization',
    ],
  },
  {
    slug: 'tmgmt-automation-strategy',
    title: 'Test Automation Strategy',
    description:
      'Define a strategic automation roadmap — what to automate, which tools, and ROI measurement.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Evaluate automation ROI: breakeven point analysis',
      'Choose automation tools based on team skills and application type',
      'Define automation coverage targets by risk level',
      'Manage automation maintenance and flakiness budget',
      'Report automation effectiveness to leadership',
    ],
  },
  {
    slug: 'tmgmt-quality-culture',
    title: 'Embedding Quality Culture',
    description:
      "Create a culture where quality is everyone's responsibility — not just QA's.",
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the quality advocate model: QA as coach, not gatekeeper',
      'Embed testing in developer workflows (TDD, developer testing)',
      'Run quality retrospectives to improve team practices',
      'Measure and communicate quality improvements over time',
      'Align quality metrics with business outcomes (revenue impact, churn reduction)',
    ],
  },
];
