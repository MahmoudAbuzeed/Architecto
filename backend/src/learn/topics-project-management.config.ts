import type { TopicConfig } from './topics.config';

export const PROJECT_MANAGEMENT_TOPICS: TopicConfig[] = [
  {
    slug: 'pm-fundamentals',
    title: 'Project Management Fundamentals',
    description:
      'Understand the core disciplines of project management — scope, time, cost, and the project lifecycle.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Describe the 5 project management process groups: Initiating, Planning, Executing, Monitoring & Controlling, Closing',
      'Apply the triple constraint: Scope, Time, Cost',
      'Distinguish project from program and portfolio management',
      'Understand the project charter and its role in project authorization',
      "Identify the PM's accountability for delivering project objectives",
    ],
  },
  {
    slug: 'pm-project-charter',
    title: 'Project Charter & Initiation',
    description:
      'Launch projects on the right foundation with a clear project charter, stakeholder alignment, and defined success criteria.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Write a project charter with objectives, scope, stakeholders, and constraints',
      'Define SMART project objectives and measurable success criteria',
      'Identify project sponsor, key stakeholders, and their roles',
      'Conduct a project kickoff meeting with all key stakeholders',
      'Document project assumptions and initial known risks',
    ],
  },
  {
    slug: 'pm-work-breakdown-structure',
    title: 'Work Breakdown Structure (WBS)',
    description:
      'Decompose project scope into manageable work packages using a Work Breakdown Structure.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Create a WBS that decomposes project deliverables to work package level',
      'Apply the 100% rule: WBS must capture all project work',
      'Distinguish WBS from project schedule and task list',
      'Assign work packages to responsible owners (RACI)',
      'Use the WBS as the basis for effort estimation and scheduling',
    ],
  },
  {
    slug: 'pm-scheduling',
    title: 'Project Scheduling',
    description:
      'Build realistic project schedules using critical path, dependencies, and resource constraints.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create a project schedule from a WBS with task dependencies',
      'Identify the critical path and understand its significance',
      'Apply Gantt charts for schedule visualization and stakeholder communication',
      'Calculate float/slack for non-critical tasks',
      'Use schedule compression techniques: crashing and fast-tracking',
    ],
  },
  {
    slug: 'pm-stakeholder-management',
    title: 'Stakeholder Management',
    description:
      'Identify, analyze, and engage stakeholders to ensure project success and minimize resistance.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Identify all project stakeholders and their interests',
      'Build a stakeholder register and power/interest grid',
      'Design a stakeholder engagement strategy for each group',
      'Manage stakeholder expectations through regular, tailored communication',
      'Handle resistant or difficult stakeholders constructively',
    ],
  },
  {
    slug: 'pm-risk-management',
    title: 'Risk Management',
    description:
      'Identify, analyze, and respond to project risks before they become problems.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Conduct a risk identification workshop using brainstorming and checklists',
      'Assess risks using probability × impact matrix',
      'Apply 4 risk response strategies: Avoid, Transfer, Mitigate, Accept',
      'Distinguish risk (uncertainty) from issue (materialized risk)',
      'Maintain a risk register and review it regularly throughout the project',
    ],
  },
  {
    slug: 'pm-scope-change-control',
    title: 'Scope Management & Change Control',
    description:
      'Define project scope, prevent scope creep, and manage change requests through a formal change control process.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write a project scope statement with deliverables and exclusions',
      'Define scope creep and explain how it kills projects',
      'Design a change control process: request, impact analysis, approval, implementation',
      'Calculate the cost and schedule impact of scope changes',
      'Apply integrated change control across scope, time, and cost',
    ],
  },
  {
    slug: 'pm-earned-value',
    title: 'Earned Value Management',
    description:
      'Use Earned Value Management (EVM) to objectively measure project health on scope, schedule, and cost simultaneously.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Calculate Planned Value (PV), Earned Value (EV), and Actual Cost (AC)',
      'Calculate Schedule Variance (SV) and Cost Variance (CV)',
      'Calculate Schedule Performance Index (SPI) and Cost Performance Index (CPI)',
      'Forecast Estimate at Completion (EAC) from current CPI',
      'Use EVM data to make go/no-go decisions and course corrections',
    ],
  },
  {
    slug: 'pm-communication-management',
    title: 'Project Communication Management',
    description:
      'Design and execute a communication plan that keeps stakeholders informed and engaged.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 20,
    learningObjectives: [
      'Create a communications management plan with audience, content, frequency, and channel',
      'Design project status reports that communicate the right level of detail',
      'Apply the push-pull-interactive communication model',
      'Facilitate effective project meetings: agenda, timekeeping, action items',
      'Manage information overload and communication noise in large projects',
    ],
  },
  {
    slug: 'pm-quality-management',
    title: 'Project Quality Management',
    description:
      'Plan and control project quality to ensure deliverables meet requirements and stakeholder expectations.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define quality standards and acceptance criteria for project deliverables',
      'Apply quality planning: identify standards, determine compliance approach',
      'Perform quality assurance: audit processes to prevent defects',
      'Perform quality control: inspect deliverables against acceptance criteria',
      'Apply the cost of quality: prevention, appraisal, and failure costs',
    ],
  },
  {
    slug: 'pm-agile-hybrid',
    title: 'Agile-Waterfall Hybrid Projects',
    description:
      'Manage hybrid projects that combine Agile delivery with traditional governance, reporting, and contracts.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Identify when a hybrid approach is appropriate vs pure Agile or Waterfall',
      'Map Agile Sprints to a traditional project schedule and milestones',
      'Manage fixed-price contracts with Agile delivery teams',
      'Report Agile progress using EVM-compatible metrics for PMO dashboards',
      'Facilitate the interface between Agile teams and waterfall governance',
    ],
  },
  {
    slug: 'pm-program-management',
    title: 'Program Management',
    description:
      'Manage a program of related projects to deliver outcomes that individual projects cannot achieve alone.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Distinguish project from program from portfolio management',
      'Define a program roadmap aligned with strategic objectives',
      'Manage inter-project dependencies and shared resources',
      'Apply benefits realization management: track benefits delivery post-project',
      'Design a program governance structure with steering committee and reporting',
    ],
  },
  {
    slug: 'pm-crisis-management',
    title: 'Project Recovery & Crisis Management',
    description:
      'Diagnose failing projects and apply recovery techniques to get them back on track.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Diagnose a failing project: assess scope, schedule, cost, risk, and team health',
      'Conduct a rapid project health assessment and create a recovery plan',
      'Reset stakeholder expectations after a project goes off track',
      'Apply schedule and cost recovery techniques: scope reduction, resource addition, fast-tracking',
      'Know when to recommend project cancellation over continued investment',
    ],
  },
  {
    slug: 'pm-pmp-preparation',
    title: 'PMP Certification Preparation',
    description:
      'Prepare for the PMI Project Management Professional (PMP) exam — domains, processes, and exam strategy.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 35,
    learningObjectives: [
      'Understand the PMP exam structure: 3 domains (People, Process, Business Environment)',
      'Review the PMBOK Guide 7th edition performance domains',
      'Apply predictive, Agile, and hybrid project approaches in exam scenarios',
      'Practice PMP-style situational judgment questions',
      'Create a 6-week PMP exam study plan with milestone checkpoints',
    ],
  },
];
