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
      "Analyze experiment results for network effects, novelty effects, and Simpson's paradox that can distort conclusions",
      'Build an experimentation culture with a review board, shared experiment repositories, and organizational learning loops',
    ],
  },
  {
    slug: 'abt-metrics-selection',
    title: 'Experiment Metrics & Measurement Strategy',
    description:
      'Learn how to select the right metrics for A/B tests, distinguish between primary, secondary, and guardrail metrics, and build a measurement strategy that captures both short-term impact and long-term effects of product changes.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Distinguish between primary metrics (what you optimize for), secondary metrics (additional insights), and guardrail metrics (do no harm)',
      'Select metrics that are sensitive enough to detect meaningful changes within realistic experiment durations',
      'Identify proxy metrics that serve as leading indicators when long-term outcome metrics take too long to observe',
      'Define a metric hierarchy that connects experiment-level metrics to product-level and business-level KPIs',
    ],
  },
  {
    slug: 'abt-experiment-design',
    title: 'Experiment Design & Setup',
    description:
      'Master the practical aspects of designing and setting up A/B experiments. Learn about control and treatment groups, randomization strategies, experiment duration planning, and the technical considerations for implementing experiments cleanly.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design control and treatment groups with proper randomization to eliminate selection bias',
      'Calculate experiment duration based on traffic volume, baseline conversion, and desired statistical power',
      'Implement feature flags and experiment assignment logic that ensures consistent user experience',
      'Plan for edge cases including new users entering mid-experiment, cross-device behavior, and bot traffic filtering',
    ],
  },
  {
    slug: 'abt-results-analysis',
    title: 'Analyzing & Interpreting Experiment Results',
    description:
      'Learn how to analyze A/B test results rigorously and translate statistical outputs into clear product decisions. Understand how to check for data quality issues, segment results, and communicate findings to non-technical stakeholders.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Perform pre-analysis checks including sample ratio mismatch, data quality validation, and novelty effect detection',
      'Interpret experiment results using both statistical significance and practical significance lenses',
      'Segment experiment results by user cohort, platform, and geography to identify heterogeneous treatment effects',
      'Communicate experiment outcomes to stakeholders with clear recommendations and honest uncertainty disclosure',
    ],
  },
  {
    slug: 'abt-bayesian-testing',
    title: 'Bayesian A/B Testing',
    description:
      'Explore the Bayesian approach to A/B testing as an alternative to traditional frequentist methods. Learn how to set priors, compute posterior distributions, interpret credible intervals, and make decisions based on probability of improvement.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the key differences between Bayesian and frequentist approaches to experiment analysis',
      'Set appropriate prior distributions based on historical data and domain knowledge',
      'Compute and interpret posterior distributions and credible intervals for experiment outcomes',
      'Use probability of improvement and expected loss metrics to make ship/no-ship decisions',
      'Apply Bayesian methods to reach faster decisions when sample sizes are limited or traffic is low',
    ],
  },
  {
    slug: 'abt-experimentation-pitfalls',
    title: 'Common Experimentation Pitfalls & Anti-Patterns',
    description:
      'Identify and avoid the most common mistakes that invalidate A/B test results. Learn about peeking problems, multiple comparison errors, survivorship bias, interference effects, and other pitfalls that lead teams to make incorrect product decisions.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Identify the peeking problem and apply corrections (sequential testing, alpha spending) to maintain validity',
      'Recognize and correct for multiple comparison errors when testing many variants or metrics simultaneously',
      'Detect interference effects (network effects, shared resources) that violate the independence assumption',
      'Avoid survivorship bias by analyzing intent-to-treat populations rather than only users who completed the experiment',
      'Build pre-experiment checklists that catch common design flaws before launching tests',
    ],
  },
  {
    slug: 'abt-experimentation-platform',
    title: 'Building an Experimentation Platform',
    description:
      'Design and build the technical infrastructure needed for reliable, scalable A/B testing. Learn about experiment assignment systems, event tracking pipelines, statistical analysis engines, and experiment management dashboards.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design an experiment assignment system with consistent hashing, mutual exclusion layers, and holdout groups',
      'Build event tracking pipelines that capture experiment exposure and outcome events with reliable attribution',
      'Implement automated statistical analysis including sample ratio mismatch detection and multiple testing corrections',
      'Create experiment management dashboards that surface results, alert on anomalies, and track experiment lifecycle',
      'Evaluate build-vs-buy decisions for experimentation platforms (LaunchDarkly, Optimizely, Statsig, in-house)',
    ],
  },
  {
    slug: 'abt-experimentation-culture',
    title: 'Building an Experimentation Culture',
    description:
      'Transform your organization from shipping features based on opinions to making data-driven decisions through experimentation. Learn how to evangelize testing, establish governance, train teams, and create a culture where every product change is an opportunity to learn.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      "Assess your organization's experimentation maturity and create a roadmap for improvement",
      'Establish an experiment review process with clear roles, quality standards, and approval workflows',
      'Train product, engineering, and design teams on experiment design, interpretation, and decision-making',
      'Build a shared experiment repository that captures institutional learning and prevents repeated mistakes',
      'Measure experimentation program health using metrics like test velocity, decision rate, and cumulative impact',
    ],
  },
  {
    slug: 'abt-experiment-prioritization',
    title: 'Prioritizing the Experiment Backlog',
    description:
      'Learn how to decide which experiments to run first when ideas outnumber traffic and engineering capacity. Apply scoring frameworks to rank a backlog and protect statistical power by limiting concurrent tests.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Score and rank a backlog using ICE (Impact, Confidence, Ease), PIE, and RICE frameworks, and explain where each fits',
      'Estimate the traffic budget an experiment consumes and decide how many tests can run concurrently without starving sample size',
      'Recognize when prioritization scores are false precision and should defer to strategic bets or qualitative evidence instead',
      'Sequence dependent experiments so that learnings from one test feed the design of the next rather than running them in parallel',
      'Balance the portfolio across quick wins, big-bet swings, and risk-reduction tests to sustain both momentum and learning',
    ],
  },
  {
    slug: 'abt-alternatives-to-ab-testing',
    title: 'When Not to A/B Test: Alternatives & Quasi-Experiments',
    description:
      'Many changes cannot be cleanly randomized or do not justify a controlled test. Learn to recognize those situations and choose quasi-experimental and qualitative methods that still produce trustworthy evidence.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Identify situations where A/B testing is inappropriate: low traffic, one-way-door decisions, strong network effects, or ethical concerns',
      'Apply difference-in-differences and interrupted time series analysis to estimate impact when randomization is impossible',
      'Use switchback and geo-based experiments to handle marketplace and two-sided network interference',
      'Combine long-running holdout groups with synthetic control methods to measure cumulative and long-term effects',
      "Decide when qualitative methods (usability tests, surveys) beat a statistically underpowered experiment that can't reach significance",
    ],
  },
];
