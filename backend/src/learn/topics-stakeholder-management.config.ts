import type { TopicConfig } from './topics.config';

export const STAKEHOLDER_MANAGEMENT_TOPICS: TopicConfig[] = [
  {
    slug: 'stm-communication-plans',
    title: 'Stakeholder Communication Plans',
    description:
      'Build a structured communication plan that keeps stakeholders informed, engaged, and aligned — mapping stakeholders by influence and interest, and tailoring communication frequency and format to each group.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Map stakeholders using a power/interest grid to categorize them into manage closely, keep satisfied, keep informed, and monitor groups',
      'Create a communication plan that defines audience, message, channel, frequency, and responsible person for each stakeholder group',
      'Tailor communication style for different audiences: executive summaries for leadership, detailed reports for sponsors, and visual dashboards for cross-functional partners',
      'Schedule regular stakeholder touchpoints including sprint reviews, steering committees, and informal check-ins',
      'Identify communication breakdowns early by tracking stakeholder engagement and responsiveness patterns',
    ],
  },
  {
    slug: 'stm-stakeholder-identification',
    title: 'Stakeholder Identification & Analysis',
    description:
      'Systematically identify all stakeholders who affect or are affected by your project, and analyze their needs, concerns, and potential impact on project success.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply stakeholder identification techniques — organizational charts, process maps, brainstorming, and influence diagrams — to build a comprehensive stakeholder register',
      'Classify stakeholders by type: sponsors, customers, users, regulators, internal teams, and external partners',
      'Conduct stakeholder interviews to uncover needs, concerns, success criteria, and potential resistance',
      'Create a stakeholder register that documents each stakeholder role, interest level, influence level, and preferred communication channel',
    ],
  },
  {
    slug: 'stm-sprint-reviews',
    title: 'Effective Sprint Reviews for Stakeholders',
    description:
      'Transform sprint reviews from status update meetings into engaging stakeholder collaboration sessions that gather feedback, validate direction, and build trust in the Agile process.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Structure a sprint review that demonstrates working software, gathers stakeholder feedback, and adjusts the product backlog accordingly',
      'Prepare stakeholders for sprint reviews by setting expectations about what will be shown, what feedback is needed, and how it will be used',
      'Facilitate interactive demos that invite stakeholder participation rather than passive observation',
      'Capture and prioritize stakeholder feedback during the review and communicate how it will be incorporated into future sprints',
    ],
  },
  {
    slug: 'stm-building-trust',
    title: 'Building Trust with Stakeholders',
    description:
      'Establish and maintain trust with stakeholders through transparency, reliability, and consistent delivery. Learn how trust accelerates decision-making and reduces micromanagement.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 20,
    learningObjectives: [
      'Apply the trust equation (credibility + reliability + intimacy / self-orientation) to assess and improve stakeholder relationships',
      'Demonstrate reliability by consistently meeting commitments, delivering on sprint goals, and following through on action items',
      'Practice radical transparency by sharing progress, risks, and impediments proactively rather than waiting for stakeholders to ask',
      'Recover from trust-damaging events — missed deadlines, quality issues, or communication gaps — using acknowledgment, root cause analysis, and corrective action',
    ],
  },
  {
    slug: 'stm-expectation-management',
    title: 'Managing Stakeholder Expectations',
    description:
      'Proactively manage stakeholder expectations around scope, timelines, and quality — handle scope creep, negotiate tradeoffs, and say no constructively without damaging relationships.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the iron triangle (scope, time, cost) and quality tradeoffs to negotiate realistic commitments with stakeholders',
      'Use transparency techniques — burnup charts, risk registers, and impediment logs — to prevent surprise escalations',
      'Handle scope creep by redirecting new requests through backlog prioritization rather than absorbing them mid-sprint',
      'Deliver bad news early using the situation-impact-recommendation framework to maintain stakeholder trust',
      'Facilitate prioritization conversations using MoSCoW, WSJF, or cost-of-delay analysis to help stakeholders make informed tradeoff decisions',
    ],
  },
  {
    slug: 'stm-conflict-resolution',
    title: 'Stakeholder Conflict Resolution',
    description:
      'Navigate and resolve conflicts between stakeholders with competing priorities, different agendas, or misaligned expectations using structured negotiation and facilitation techniques.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Identify the root causes of stakeholder conflicts — resource competition, priority disagreements, unclear ownership, and misaligned incentives',
      'Apply the Thomas-Kilmann conflict resolution modes — competing, collaborating, compromising, avoiding, and accommodating — to choose the right approach for each situation',
      'Facilitate structured negotiation sessions where competing stakeholders reach consensus using objective criteria and shared data',
      'Escalate unresolvable conflicts constructively by presenting the tradeoffs clearly and requesting a decision from the appropriate authority level',
      'Design governance structures — RACI matrices, decision rights frameworks, and escalation paths — that prevent recurring conflicts',
    ],
  },
  {
    slug: 'stm-feedback-loops',
    title: 'Stakeholder Feedback Loops',
    description:
      'Design continuous feedback loops that keep stakeholders engaged throughout the delivery cycle, ensuring the product evolves based on real stakeholder input rather than assumptions.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design multi-channel feedback loops using sprint reviews, user testing sessions, surveys, and advisory boards',
      'Apply techniques to gather honest feedback from stakeholders who are reluctant to critique — anonymous surveys, structured interviews, and A/B preference testing',
      'Prioritize and triage stakeholder feedback using impact analysis and alignment with product vision and roadmap',
      'Close the feedback loop by communicating back to stakeholders what was heard, what will be acted on, and what was deferred and why',
      'Measure feedback loop effectiveness using stakeholder satisfaction scores, feedback response time, and feature adoption rates',
    ],
  },
  {
    slug: 'stm-reporting-and-influence',
    title: 'Agile Reporting & Stakeholder Influence',
    description:
      'Design executive-level Agile reports that tell the story of value delivery, and apply influence techniques to build organizational support for Agile practices without positional authority.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design an executive Agile dashboard that highlights outcomes (value delivered, risks mitigated) over outputs (stories completed, velocity)',
      'Apply the Cialdini principles of influence — reciprocity, commitment, social proof, authority, liking, and scarcity — to build stakeholder buy-in',
      'Create a stakeholder engagement strategy for resistant stakeholders by identifying their concerns, demonstrating quick wins, and building trust incrementally',
      'Facilitate a quarterly business review that connects Agile delivery metrics to strategic business objectives and ROI',
      'Navigate organizational politics by building alliances, understanding hidden agendas, and positioning Agile improvements as solutions to stakeholder pain points',
    ],
  },
  {
    slug: 'stm-change-management',
    title: 'Stakeholder-Centric Change Management',
    description:
      'Lead organizational change by engaging stakeholders as advocates, managing resistance, and building coalitions that sustain transformation through the adoption curve.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply Kotter eight-step change model to plan and execute stakeholder-centric organizational changes',
      'Identify and engage change champions — influential stakeholders who can model new behaviors and advocate for the transformation',
      'Manage resistance to change by understanding stakeholder concerns, addressing fears, and demonstrating early wins',
      'Design a stakeholder adoption strategy that addresses each segment of the adoption curve: innovators, early adopters, early majority, late majority, and laggards',
      'Measure change adoption using leading indicators (training completion, tool adoption, behavior change) alongside lagging indicators (productivity, satisfaction, retention)',
    ],
  },
  {
    slug: 'stm-executive-alignment',
    title: 'Executive Stakeholder Alignment',
    description:
      'Engage C-level and executive stakeholders effectively by connecting Agile delivery to strategic objectives, speaking the language of business value, and securing sustained executive sponsorship.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Translate Agile delivery metrics into business language — revenue impact, cost savings, time-to-market advantage, and risk reduction',
      'Structure executive briefings using the pyramid principle: lead with the conclusion, support with key findings, and provide details on request',
      'Secure and maintain executive sponsorship by aligning Agile initiatives with the executive strategic agenda and demonstrating measurable ROI',
      'Navigate executive stakeholder dynamics — board priorities, budget cycles, and competing strategic initiatives — to time requests and proposals effectively',
      'Design an executive engagement cadence that keeps leadership informed and supportive without requiring excessive meeting time',
    ],
  },
  {
    slug: 'stm-stakeholder-salience',
    title: 'Stakeholder Salience & Dynamic Prioritization',
    description:
      'Decide whose claims get attention first when stakeholders compete for limited time and capital, and re-prioritize as power, urgency, and legitimacy shift across project phases.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the Mitchell-Agle-Wood salience model to classify stakeholders by power, legitimacy, and urgency into definitive, dominant, dependent, and dormant types',
      'Re-score salience at phase gates because a stakeholder\'s power and urgency shift between discovery, delivery, and launch rather than staying fixed',
      'Distinguish legitimate claims that deserve engagement from loud-but-low-legitimacy demands, and decide when NOT to escalate a vocal stakeholder',
      'Combine the salience model with a power/interest grid to avoid over-investing in dormant stakeholders who hold power but have no current stake',
      'Set explicit re-prioritization triggers — reorgs, budget cuts, regulatory changes, executive turnover — that force a salience re-assessment',
    ],
  },
  {
    slug: 'stm-external-vendor-stakeholders',
    title: 'Managing External & Vendor Stakeholders',
    description:
      'Engage stakeholders you do not control — vendors, partners, regulators, and customer organizations — where contracts, SLAs, and misaligned incentives replace shared reporting lines.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Map external stakeholder incentives using a RACI plus contractual-obligation lens to surface where vendor SLAs and your delivery goals diverge',
      'Negotiate joint working agreements and escalation paths with vendors before delivery starts, not after the first SLA breach',
      'Apply the Kraljic matrix to segment suppliers by supply risk and spend, and decide when to invest in partnership versus arms-length management',
      'Manage regulator and compliance stakeholders by documenting decisions for audit and engaging early rather than seeking forgiveness later',
      'Recognize when an external relationship should be exited or re-contracted rather than salvaged, using objective performance and trust criteria',
    ],
  },
];
