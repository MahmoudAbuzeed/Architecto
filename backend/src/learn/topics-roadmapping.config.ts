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
];
