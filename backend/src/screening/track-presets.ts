export interface TrackPreset {
  key: string;
  label: string;
  description: string;
}

export const ENGINEERING_TRACK_PRESETS: TrackPreset[] = [
  {
    key: 'backend',
    label: 'Backend',
    description:
      'Server-side engineers building APIs, services, and data layers.',
  },
  {
    key: 'frontend',
    label: 'Frontend',
    description:
      'Engineers building web UIs, design systems, and client-side state.',
  },
  {
    key: 'fullstack',
    label: 'Full-Stack',
    description:
      'Engineers comfortable across the full request path, frontend to database.',
  },
  {
    key: 'mobile',
    label: 'Mobile',
    description: 'iOS, Android, or cross-platform mobile engineers.',
  },
  {
    key: 'ai-ml',
    label: 'AI / ML',
    description:
      'Applied ML, LLM systems, model evaluation, and inference engineering.',
  },
  {
    key: 'data',
    label: 'Data',
    description: 'Data engineers, analytics engineers, and pipeline owners.',
  },
  {
    key: 'devops-sre',
    label: 'DevOps / SRE',
    description: 'Infra, reliability, deploys, and production operations.',
  },
  {
    key: 'qa',
    label: 'QA',
    description: 'Test engineering, automation, and release quality.',
  },
];
