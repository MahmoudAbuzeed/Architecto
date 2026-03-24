import type { LearningTrack } from '@/types';

export interface TrackInfo {
  value: LearningTrack;
  label: string;
  description: string;
  icon: string; // lucide icon name
  color: string; // tailwind color class
  branches: string[]; // CATEGORY_BRANCHES slugs this track maps to
}

export const LEARNING_TRACKS: TrackInfo[] = [
  {
    value: 'SYSTEM_DESIGN',
    label: 'System Design',
    description: 'Distributed systems, microservices, databases, and scalable architecture',
    icon: 'Component',
    color: 'blue',
    branches: ['architecture'],
  },
  {
    value: 'WEB_DEVELOPMENT',
    label: 'Web Development',
    description: 'Frontend, backend, fullstack, React, TypeScript, and web performance',
    icon: 'Globe',
    color: 'pink',
    branches: ['web-dev'],
  },
  {
    value: 'MOBILE_DEVELOPMENT',
    label: 'Mobile Development',
    description: 'iOS, Android, React Native, Flutter, and cross-platform apps',
    icon: 'Smartphone',
    color: 'purple',
    branches: ['mobile-dev'],
  },
  {
    value: 'DATA_AI',
    label: 'Data & AI',
    description: 'Machine learning, data engineering, NLP, and generative AI',
    icon: 'BarChart3',
    color: 'amber',
    branches: ['data-ai'],
  },
  {
    value: 'INFRASTRUCTURE',
    label: 'Infrastructure & DevOps',
    description: 'Kubernetes, Docker, CI/CD, cloud platforms, and SRE',
    icon: 'Cloud',
    color: 'indigo',
    branches: ['infrastructure'],
  },
  {
    value: 'QUALITY_TESTING',
    label: 'Quality & Testing',
    description: 'TDD, automation, performance testing, and QA strategy',
    icon: 'FlaskConical',
    color: 'violet',
    branches: ['quality'],
  },
  {
    value: 'AGILE_PROCESS',
    label: 'Agile & Scrum',
    description: 'Scrum mastery, Kanban, sprint planning, and agile coaching',
    icon: 'RefreshCw',
    color: 'emerald',
    branches: ['agile'],
  },
  {
    value: 'PRODUCT_MANAGEMENT',
    label: 'Product Management',
    description: 'Product strategy, roadmapping, analytics, and growth',
    icon: 'LayoutDashboard',
    color: 'violet',
    branches: ['product'],
  },
  {
    value: 'UX_DESIGN',
    label: 'UX & Design',
    description: 'UX research, UI design, design systems, and interaction design',
    icon: 'Palette',
    color: 'fuchsia',
    branches: ['ux-design'],
  },
  {
    value: 'FUNDAMENTALS',
    label: 'CS Fundamentals',
    description: 'Data structures, algorithms, OOP, design patterns, and clean code',
    icon: 'BookOpen',
    color: 'orange',
    branches: ['fundamentals'],
  },
];

export function getTrackInfo(track: LearningTrack): TrackInfo {
  return LEARNING_TRACKS.find((t) => t.value === track) ?? LEARNING_TRACKS[0];
}

export function getTrackByBranch(branchSlug: string): TrackInfo | undefined {
  return LEARNING_TRACKS.find((t) => t.branches.includes(branchSlug));
}
