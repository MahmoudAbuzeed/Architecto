import type { TopicConfig } from './topics.config';

export const AB_TESTING_TOPICS: TopicConfig[] = [
  {
    slug: 'abt-hypothesis-design',
    title: 'Hypothesis Design for A/B Tests',
    description:
      'Learn how to formulate strong, testable hypotheses for A/B experiments. Understand the structure of a good hypothesis, how to connect it to business metrics, and how to define clear success criteria before running any test.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Write a structured hypothesis using the "If [change], then [effect], because [rationale]" format',
      'Select a primary metric (e.g., conversion rate, retention) and guardrail metrics to prevent unintended harm',
      'Define minimum detectable effect (MDE) size based on practical business significance, not just statistical significance',
      'Identify the unit of randomization (user, session, device) appropriate for each experiment type',
      'Document pre-experiment assumptions and predicted outcomes to enable honest post-test learning',
    ],
  },
  {
    slug: 'abt-statistical-significance',
    title: 'Statistical Significance & Sample Size',
    description:
      'Understand the statistical foundations of A/B testing: p-values, confidence intervals, power analysis, and sample size calculation. Learn how to avoid common statistical mistakes that lead to false conclusions and wasted engineering effort.',
    level: 'INTERMEDIATE',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain Type I (false positive) and Type II (false negative) errors and their practical impact on product decisions',
      'Calculate required sample size given baseline conversion rate, minimum detectable effect, and desired statistical power',
      'Interpret p-values and confidence intervals correctly without falling into the "p < 0.05 means truth" trap',
      'Apply sequential testing and peeking corrections (e.g., alpha spending) to avoid inflated false positive rates',
      'Decide when to use frequentist vs. Bayesian approaches based on organizational context and decision speed requirements',
    ],
  },
  {
    slug: 'abt-multivariate-and-advanced',
    title: 'Multivariate Tests & Advanced Experimentation',
    description:
      'Go beyond simple A/B tests to multivariate testing, factorial designs, and multi-armed bandits. Learn how to test multiple variables simultaneously, handle interaction effects, and use adaptive algorithms to optimize allocation during the experiment.',
    level: 'ADVANCED',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a multivariate test (MVT) that isolates the impact of multiple variables and their interaction effects',
      'Calculate the dramatically larger sample sizes required for full factorial MVT designs and apply fractional factorial alternatives',
      'Implement multi-armed bandit strategies (epsilon-greedy, Thompson sampling) for continuous optimization scenarios',
      'Analyze experiment results for network effects, novelty effects, and Simpson\'s paradox that can distort conclusions',
      'Build an experimentation culture with a review board, shared experiment repositories, and organizational learning loops',
    ],
  },
];
