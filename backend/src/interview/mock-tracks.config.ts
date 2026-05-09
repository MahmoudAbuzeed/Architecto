import {
  MockInterviewRole,
  MockInterviewLevel,
  MockInterviewPhaseType,
} from '@prisma/client';

// ─── Phase Config ──────────────────────────────────────────────────

export interface MockPhaseConfig {
  phaseType: MockInterviewPhaseType;
  durationMinutes: number;
  weight: number; // scoring weight (higher = more important)
}

export interface MockTrackConfig {
  role: MockInterviewRole;
  label: string;
  category: 'engineering' | 'management' | 'product_agile' | 'design_ux';
  description: string;
  validLevels: MockInterviewLevel[];
  phases: MockPhaseConfig[];
}

// ─── Duration Multiplier by Level ──────────────────────────────────

export const LEVEL_DURATION_MULTIPLIER: Record<MockInterviewLevel, number> = {
  [MockInterviewLevel.JUNIOR]: 0.8,
  [MockInterviewLevel.MID_LEVEL]: 1.0,
  [MockInterviewLevel.SENIOR]: 1.0,
  [MockInterviewLevel.STAFF]: 1.2,
  [MockInterviewLevel.LEAD]: 1.2,
  [MockInterviewLevel.DIRECTOR]: 1.3,
};

// ─── Level Labels ──────────────────────────────────────────────────

export const LEVEL_LABELS: Record<MockInterviewLevel, string> = {
  [MockInterviewLevel.JUNIOR]: 'Junior',
  [MockInterviewLevel.MID_LEVEL]: 'Mid-Level',
  [MockInterviewLevel.SENIOR]: 'Senior',
  [MockInterviewLevel.STAFF]: 'Staff',
  [MockInterviewLevel.LEAD]: 'Lead',
  [MockInterviewLevel.DIRECTOR]: 'Director',
};

// ─── Track Definitions ─────────────────────────────────────────────

const ENGINEERING_LEVELS: MockInterviewLevel[] = [
  MockInterviewLevel.JUNIOR,
  MockInterviewLevel.MID_LEVEL,
  MockInterviewLevel.SENIOR,
  MockInterviewLevel.STAFF,
  MockInterviewLevel.LEAD,
];

const MANAGEMENT_LEVELS: MockInterviewLevel[] = [
  MockInterviewLevel.SENIOR,
  MockInterviewLevel.LEAD,
  MockInterviewLevel.DIRECTOR,
];

const PRODUCT_AGILE_LEVELS: MockInterviewLevel[] = [
  MockInterviewLevel.JUNIOR,
  MockInterviewLevel.MID_LEVEL,
  MockInterviewLevel.SENIOR,
  MockInterviewLevel.LEAD,
];

const DESIGN_LEVELS: MockInterviewLevel[] = [
  MockInterviewLevel.JUNIOR,
  MockInterviewLevel.MID_LEVEL,
  MockInterviewLevel.SENIOR,
  MockInterviewLevel.LEAD,
];

export const MOCK_TRACKS: MockTrackConfig[] = [
  // ─── Engineering ───────────────────────────────────────────────
  {
    role: MockInterviewRole.FRONTEND_ENGINEER,
    label: 'Frontend Engineer',
    category: 'engineering',
    description:
      'React, TypeScript, CSS, browser APIs, web performance, accessibility',
    validLevels: ENGINEERING_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.SYSTEM_DESIGN,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CODING,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.PORTFOLIO_REVIEW,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.BACKEND_ENGINEER,
    label: 'Backend Engineer',
    category: 'engineering',
    description:
      'APIs, databases, microservices, caching, concurrency, system design',
    validLevels: ENGINEERING_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.SYSTEM_DESIGN,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CODING,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.ARCHITECTURE_REVIEW,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.FULLSTACK_ENGINEER,
    label: 'Fullstack Engineer',
    category: 'engineering',
    description:
      'End-to-end development, frontend + backend, deployment, full product thinking',
    validLevels: ENGINEERING_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.SYSTEM_DESIGN,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CODING,
        durationMinutes: 20,
        weight: 2,
      },
    ],
  },
  {
    role: MockInterviewRole.MOBILE_ENGINEER,
    label: 'Mobile Engineer',
    category: 'engineering',
    description:
      'iOS, Android, React Native, Flutter, mobile architecture, performance',
    validLevels: ENGINEERING_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.SYSTEM_DESIGN,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CODING,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.ARCHITECTURE_REVIEW,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.DEVOPS_ENGINEER,
    label: 'DevOps Engineer',
    category: 'engineering',
    description:
      'CI/CD, infrastructure as code, containers, monitoring, incident response',
    validLevels: ENGINEERING_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.SYSTEM_DESIGN,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.PROCESS_METHODOLOGY,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.SRE,
    label: 'Site Reliability Engineer',
    category: 'engineering',
    description:
      'Reliability, observability, SLOs/SLIs, incident management, automation',
    validLevels: ENGINEERING_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.SYSTEM_DESIGN,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.PROCESS_METHODOLOGY,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.PLATFORM_ENGINEER,
    label: 'Platform Engineer',
    category: 'engineering',
    description:
      'Internal developer platforms, tooling, infrastructure abstraction, developer experience',
    validLevels: ENGINEERING_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.SYSTEM_DESIGN,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.ARCHITECTURE_REVIEW,
        durationMinutes: 15,
        weight: 2,
      },
    ],
  },
  {
    role: MockInterviewRole.CLOUD_ENGINEER,
    label: 'Cloud Engineer',
    category: 'engineering',
    description:
      'AWS, GCP, Azure, cloud architecture, networking, security, cost optimization',
    validLevels: ENGINEERING_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.SYSTEM_DESIGN,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 15,
        weight: 2,
      },
    ],
  },
  {
    role: MockInterviewRole.DATA_ENGINEER,
    label: 'Data Engineer',
    category: 'engineering',
    description:
      'Data pipelines, ETL, data modeling, warehousing, streaming, SQL',
    validLevels: ENGINEERING_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.SYSTEM_DESIGN,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CODING,
        durationMinutes: 20,
        weight: 2,
      },
    ],
  },
  {
    role: MockInterviewRole.ML_AI_ENGINEER,
    label: 'ML/AI Engineer',
    category: 'engineering',
    description:
      'Machine learning, deep learning, MLOps, model training, feature engineering',
    validLevels: ENGINEERING_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.SYSTEM_DESIGN,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CODING,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.SECURITY_ENGINEER,
    label: 'Security Engineer',
    category: 'engineering',
    description:
      'Application security, threat modeling, penetration testing, security architecture',
    validLevels: ENGINEERING_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.SYSTEM_DESIGN,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.ARCHITECTURE_REVIEW,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.QA_SDET,
    label: 'QA / SDET',
    category: 'engineering',
    description:
      'Test strategy, automation, CI/CD testing, performance testing, quality processes',
    validLevels: ENGINEERING_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CODING,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.PROCESS_METHODOLOGY,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },

  // ─── Management ────────────────────────────────────────────────
  {
    role: MockInterviewRole.ENGINEERING_MANAGER,
    label: 'Engineering Manager',
    category: 'management',
    description:
      'People management, delivery, technical strategy, team building, hiring',
    validLevels: MANAGEMENT_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 15,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.LEADERSHIP,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.PROCESS_METHODOLOGY,
        durationMinutes: 15,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.STRATEGY,
        durationMinutes: 15,
        weight: 2,
      },
    ],
  },
  {
    role: MockInterviewRole.TEAM_LEAD,
    label: 'Team Lead',
    category: 'management',
    description:
      'Technical leadership, mentoring, architecture decisions, team coordination',
    validLevels: [MockInterviewLevel.SENIOR, MockInterviewLevel.LEAD],
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.LEADERSHIP,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.SYSTEM_DESIGN,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.VP_ENGINEERING,
    label: 'VP of Engineering',
    category: 'management',
    description:
      'Organizational strategy, scaling teams, cross-functional alignment, executive presence',
    validLevels: [MockInterviewLevel.DIRECTOR],
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 15,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.STRATEGY,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.LEADERSHIP,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.STAKEHOLDER_SCENARIO,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.ARCHITECTURE_REVIEW,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.CTO,
    label: 'CTO',
    category: 'management',
    description:
      'Technical vision, business strategy, innovation, technology roadmap, board-level communication',
    validLevels: [MockInterviewLevel.DIRECTOR],
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 15,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.STRATEGY,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.ARCHITECTURE_REVIEW,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.LEADERSHIP,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 15,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.DIRECTOR_ENGINEERING,
    label: 'Director of Engineering',
    category: 'management',
    description:
      'Multi-team leadership, org design, technical strategy, delivery excellence',
    validLevels: [MockInterviewLevel.LEAD, MockInterviewLevel.DIRECTOR],
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 15,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.LEADERSHIP,
        durationMinutes: 20,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.STRATEGY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.PROCESS_METHODOLOGY,
        durationMinutes: 15,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.STAKEHOLDER_SCENARIO,
        durationMinutes: 15,
        weight: 2,
      },
    ],
  },

  // ─── Product & Agile ───────────────────────────────────────────
  {
    role: MockInterviewRole.PRODUCT_OWNER,
    label: 'Product Owner',
    category: 'product_agile',
    description:
      'Backlog management, stakeholder alignment, user stories, sprint planning, delivery',
    validLevels: PRODUCT_AGILE_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.STAKEHOLDER_SCENARIO,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.PROCESS_METHODOLOGY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.STRATEGY,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.PRODUCT_MANAGER,
    label: 'Product Manager',
    category: 'product_agile',
    description:
      'Product strategy, user research, roadmapping, metrics, growth, market analysis',
    validLevels: PRODUCT_AGILE_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.STRATEGY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.STAKEHOLDER_SCENARIO,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.PROCESS_METHODOLOGY,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.SCRUM_MASTER,
    label: 'Scrum Master',
    category: 'product_agile',
    description:
      'Scrum framework, facilitation, impediment removal, team coaching, agile metrics',
    validLevels: PRODUCT_AGILE_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.PROCESS_METHODOLOGY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.STAKEHOLDER_SCENARIO,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.LEADERSHIP,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.AGILE_COACH,
    label: 'Agile Coach',
    category: 'product_agile',
    description:
      'Agile transformation, coaching, organizational change, multiple frameworks, mentoring',
    validLevels: [MockInterviewLevel.SENIOR, MockInterviewLevel.LEAD],
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.PROCESS_METHODOLOGY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.LEADERSHIP,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.STRATEGY,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.PROJECT_MANAGER,
    label: 'Project Manager',
    category: 'product_agile',
    description:
      'Project planning, risk management, resource allocation, stakeholder communication, delivery',
    validLevels: PRODUCT_AGILE_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.PROCESS_METHODOLOGY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.STAKEHOLDER_SCENARIO,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.STRATEGY,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },

  // ─── Design & UX ──────────────────────────────────────────────
  {
    role: MockInterviewRole.UI_DESIGNER,
    label: 'UI Designer',
    category: 'design_ux',
    description:
      'Visual design, design systems, typography, color theory, prototyping, accessibility',
    validLevels: DESIGN_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.PORTFOLIO_REVIEW,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.SYSTEM_DESIGN,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.UX_DESIGNER,
    label: 'UX Designer',
    category: 'design_ux',
    description:
      'User experience, interaction design, user flows, wireframing, usability testing',
    validLevels: DESIGN_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.PORTFOLIO_REVIEW,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.SYSTEM_DESIGN,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.UX_RESEARCHER,
    label: 'UX Researcher',
    category: 'design_ux',
    description:
      'User research methods, study design, data analysis, insights synthesis, presentations',
    validLevels: DESIGN_LEVELS,
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.TECHNICAL_DEEP_DIVE,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.CASE_STUDY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.STAKEHOLDER_SCENARIO,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.PROCESS_METHODOLOGY,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
  {
    role: MockInterviewRole.DESIGN_LEAD,
    label: 'Design Lead',
    category: 'design_ux',
    description:
      'Design vision, team leadership, design systems, strategic design, cross-functional',
    validLevels: [MockInterviewLevel.SENIOR, MockInterviewLevel.LEAD],
    phases: [
      {
        phaseType: MockInterviewPhaseType.BEHAVIORAL,
        durationMinutes: 10,
        weight: 1,
      },
      {
        phaseType: MockInterviewPhaseType.STRATEGY,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.LEADERSHIP,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.PORTFOLIO_REVIEW,
        durationMinutes: 15,
        weight: 2,
      },
      {
        phaseType: MockInterviewPhaseType.SYSTEM_DESIGN,
        durationMinutes: 10,
        weight: 1,
      },
    ],
  },
];

// ─── Helpers ───────────────────────────────────────────────────────

export function getTrackConfig(
  role: MockInterviewRole,
): MockTrackConfig | undefined {
  return MOCK_TRACKS.find((t) => t.role === role);
}

export function getTracksByCategory(
  category: MockTrackConfig['category'],
): MockTrackConfig[] {
  return MOCK_TRACKS.filter((t) => t.category === category);
}

export function isValidRoleLevel(
  role: MockInterviewRole,
  level: MockInterviewLevel,
): boolean {
  const track = getTrackConfig(role);
  return track ? track.validLevels.includes(level) : false;
}

export function getPhaseLabel(phaseType: MockInterviewPhaseType): string {
  const labels: Record<MockInterviewPhaseType, string> = {
    [MockInterviewPhaseType.BEHAVIORAL]: 'Behavioral',
    [MockInterviewPhaseType.TECHNICAL_DEEP_DIVE]: 'Technical Deep Dive',
    [MockInterviewPhaseType.SYSTEM_DESIGN]: 'System Design',
    [MockInterviewPhaseType.CODING]: 'Coding',
    [MockInterviewPhaseType.ARCHITECTURE_REVIEW]: 'Architecture Review',
    [MockInterviewPhaseType.LEADERSHIP]: 'Leadership',
    [MockInterviewPhaseType.CASE_STUDY]: 'Case Study',
    [MockInterviewPhaseType.STRATEGY]: 'Strategy',
    [MockInterviewPhaseType.PROCESS_METHODOLOGY]: 'Process & Methodology',
    [MockInterviewPhaseType.STAKEHOLDER_SCENARIO]: 'Stakeholder Scenario',
    [MockInterviewPhaseType.PORTFOLIO_REVIEW]: 'Portfolio Review',
  };
  return labels[phaseType];
}

export function getTotalDuration(
  phases: MockPhaseConfig[],
  level: MockInterviewLevel,
): number {
  const multiplier = LEVEL_DURATION_MULTIPLIER[level];
  return phases.reduce(
    (sum, p) => sum + Math.round(p.durationMinutes * multiplier),
    0,
  );
}
