import type { TopicConfig } from './topics.config';

export const PRIORITIZATION_TOPICS: TopicConfig[] = [
  {
    slug: 'pri-rice-and-ice',
    title: 'RICE & ICE Scoring Frameworks',
    description:
      'Learn the RICE (Reach, Impact, Confidence, Effort) and ICE (Impact, Confidence, Ease) scoring frameworks for objectively prioritizing product initiatives. Understand when to use each framework and how to avoid common scoring pitfalls.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Calculate a RICE score by estimating Reach, Impact, Confidence, and Effort for a product initiative',
      'Apply the ICE framework as a lighter-weight alternative when rapid prioritization is needed',
      'Define consistent scoring scales and calibration methods to ensure team-wide alignment',
      'Recognize common pitfalls such as inflated confidence scores and inconsistent effort estimates',
      'Compare RICE and ICE results to validate prioritization decisions and surface hidden biases',
    ],
  },
  {
    slug: 'pri-moscow-and-kano',
    title: 'MoSCoW & Kano Model Prioritization',
    description:
      'Explore qualitative prioritization frameworks including MoSCoW (Must, Should, Could, Won\'t) for scope negotiation and the Kano Model for understanding how features drive customer satisfaction. Learn to combine both for well-rounded prioritization.',
    level: 'INTERMEDIATE',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply MoSCoW categorization to negotiate scope boundaries with stakeholders during planning',
      'Classify features using the Kano Model into must-be, one-dimensional, attractive, indifferent, and reverse categories',
      'Design and administer a Kano questionnaire to gather customer preference data systematically',
      'Combine MoSCoW and Kano insights to create a prioritized backlog that balances stakeholder needs and customer delight',
      'Adapt prioritization framework choice based on product maturity stage (early-stage vs. growth vs. mature)',
    ],
  },
  {
    slug: 'pri-weighted-scoring-and-opportunity',
    title: 'Weighted Scoring & Opportunity Scoring',
    description:
      'Master advanced quantitative prioritization using weighted scoring models and the Opportunity Scoring method (importance vs. satisfaction). Learn to build custom scoring matrices, handle multi-stakeholder input, and make defensible priority trade-offs.',
    level: 'ADVANCED',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Build a weighted scoring model with custom criteria, weights, and normalized scales tailored to your product context',
      'Apply Opportunity Scoring by plotting features on an importance-vs-satisfaction matrix to find underserved needs',
      'Aggregate input from multiple stakeholders using weighted voting or Delphi-style estimation rounds',
      'Sensitivity-test your prioritization model by varying weights and assumptions to identify fragile rankings',
      'Present prioritization rationale to leadership with transparent methodology that invites constructive challenge',
    ],
  },
];
