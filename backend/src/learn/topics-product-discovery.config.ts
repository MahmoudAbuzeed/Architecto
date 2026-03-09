import type { TopicConfig } from './topics.config';

export const PRODUCT_DISCOVERY_TOPICS: TopicConfig[] = [
  {
    slug: 'pd-customer-interviews',
    title: 'Customer Interview Techniques',
    description:
      'Learn the art and science of conducting effective customer interviews. Understand how to ask open-ended questions, avoid leading bias, and extract genuine insights about customer needs, pain points, and jobs-to-be-done.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Design a customer interview script using the "Mom Test" principles to avoid biased feedback',
      'Identify the right participants for discovery interviews based on target persona and segment',
      'Practice active listening techniques and follow-up probing to uncover root causes',
      'Synthesize interview notes into actionable themes using affinity mapping',
      'Avoid common pitfalls such as leading questions, confirmation bias, and solution-first thinking',
    ],
  },
  {
    slug: 'pd-opportunity-solution-trees',
    title: 'Opportunity Solution Trees',
    description:
      'Master Teresa Torres\'s Opportunity Solution Tree (OST) framework for continuous product discovery. Learn how to map desired outcomes to opportunities, generate multiple solution ideas, and design assumption tests to validate them rapidly.',
    level: 'INTERMEDIATE',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Construct an Opportunity Solution Tree starting from a clear desired business outcome',
      'Decompose broad opportunities into specific, addressable sub-opportunities',
      'Generate multiple solution ideas per opportunity to avoid fixating on a single approach',
      'Identify the riskiest assumptions behind each solution using assumption mapping',
      'Design lightweight experiments (prototypes, concierge tests, Wizard of Oz) to validate assumptions',
    ],
  },
  {
    slug: 'pd-assumption-mapping',
    title: 'Assumption Mapping & Rapid Validation',
    description:
      'Deep dive into systematic assumption identification and validation. Learn how to categorize assumptions by risk, design minimum-cost experiments, and build a continuous discovery cadence that reduces product risk before committing engineering resources.',
    level: 'ADVANCED',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Categorize product assumptions into desirability, viability, feasibility, and usability risks',
      'Plot assumptions on a risk-vs-evidence matrix to prioritize which to test first',
      'Design one-week validation sprints with clear success criteria and kill metrics',
      'Apply Lean Startup build-measure-learn loops with disciplined pivot-or-persevere decisions',
      'Establish a continuous discovery cadence integrating weekly customer touchpoints with sprint planning',
    ],
  },
];
