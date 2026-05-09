import type { TopicConfig } from './topics.config';

export const INTERACTION_DESIGN_TOPICS: TopicConfig[] = [
  // ── Beginner ──────────────────────────────────────────────────────
  {
    slug: 'ixd-fundamentals',
    title: 'Interaction Design Fundamentals',
    description:
      'Learn the core concepts of interaction design: affordances, signifiers, feedback, mapping, and conceptual models.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define affordances, signifiers, and constraints in UI',
      "Apply Don Norman's principles of interaction design",
      'Identify poor interaction patterns and propose improvements',
      'Understand the relationship between mental models and interface design',
    ],
  },
  {
    slug: 'ixd-navigation-patterns',
    title: 'Navigation Patterns',
    description:
      'Master common navigation patterns including tab bars, sidebars, breadcrumbs, and hamburger menus across web and mobile.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Choose appropriate navigation patterns for content structure',
      'Design clear wayfinding and orientation cues',
      'Implement breadcrumbs, tabs, and hierarchical navigation',
      'Handle deep navigation hierarchies gracefully',
    ],
  },
  {
    slug: 'ixd-form-design',
    title: 'Form Design & Validation',
    description:
      'Design intuitive forms with clear labels, smart defaults, inline validation, and error recovery that minimize user frustration.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Structure forms with logical grouping and progressive disclosure',
      'Implement inline validation with helpful error messages',
      'Design accessible form labels and help text',
      'Reduce form friction with smart defaults and autofill',
    ],
  },
  {
    slug: 'ixd-feedback-affordances',
    title: 'Feedback & Affordances',
    description:
      'Design clear system feedback through visual, auditory, and haptic cues that keep users informed and in control.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply the visibility of system status heuristic',
      'Design confirmation, progress, and completion feedback',
      'Use visual affordances to communicate interactivity',
      'Balance feedback frequency to avoid overwhelming users',
    ],
  },
  {
    slug: 'ixd-touch-gestures',
    title: 'Touch & Gesture Patterns',
    description:
      'Design for touch interfaces with appropriate gesture patterns, hit targets, and haptic feedback for mobile and tablet devices.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design touch-friendly targets (minimum 44x44pt)',
      'Implement common gesture patterns (swipe, pinch, long-press)',
      'Handle gesture conflicts and provide fallback interactions',
      'Design for one-handed mobile usage ergonomics',
    ],
  },

  // ── Intermediate ──────────────────────────────────────────────────
  {
    slug: 'ixd-micro-interactions',
    title: 'Micro-Interactions',
    description:
      'Design purposeful micro-interactions that provide feedback, guide tasks, and add personality to digital products.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 35,
    learningObjectives: [
      'Identify the four parts of a micro-interaction (trigger, rules, feedback, loops)',
      'Design toggle, like, and loading micro-interactions',
      'Balance delight with utility in micro-interaction design',
      'Specify micro-interactions for developer handoff',
    ],
  },
  {
    slug: 'ixd-animation-principles',
    title: 'Animation Principles for UI',
    description:
      "Apply Disney's animation principles and material motion guidelines to create meaningful, performant UI animations.",
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 40,
    learningObjectives: [
      'Apply easing curves and timing functions appropriately',
      'Use animation to communicate spatial relationships',
      'Design enter, exit, and shared-element transitions',
      'Optimize animations for 60fps performance',
    ],
  },
  {
    slug: 'ixd-state-transitions',
    title: 'State Transitions & Continuity',
    description:
      'Design smooth transitions between UI states that maintain context, reduce cognitive load, and prevent disorientation.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Map all possible states for interactive components',
      'Design transitions that preserve spatial continuity',
      'Handle intermediate and error states gracefully',
      'Use shared-element transitions to maintain context',
    ],
  },
  {
    slug: 'ixd-multi-step-flows',
    title: 'Multi-Step Flows & Wizards',
    description:
      'Design complex multi-step workflows with clear progress indication, save states, and flexible navigation.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design clear progress indicators and step navigation',
      'Handle branching logic in multi-step flows',
      'Implement save-and-resume for long workflows',
      'Validate and summarize before final submission',
    ],
  },
  {
    slug: 'ixd-error-handling-ux',
    title: 'Error Handling UX',
    description:
      'Design error prevention, detection, and recovery experiences that help users understand and fix problems quickly.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Prevent errors through constraints and confirmations',
      'Write helpful, actionable error messages',
      'Design error recovery flows that preserve user work',
      'Handle network errors and offline states gracefully',
    ],
  },
  {
    slug: 'ixd-loading-skeleton-patterns',
    title: 'Loading & Skeleton Patterns',
    description:
      'Design loading experiences using skeleton screens, progressive content loading, and optimistic UI that reduce perceived wait times.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Choose between spinners, skeleton screens, and progress bars',
      'Implement optimistic UI for instant-feeling interactions',
      'Design progressive content loading and lazy rendering',
      'Handle timeout and slow-connection scenarios',
    ],
  },

  // ── Advanced ──────────────────────────────────────────────────────
  {
    slug: 'ixd-voice-conversational-ui',
    title: 'Voice & Conversational UI',
    description:
      'Design voice interfaces, chatbots, and conversational flows that feel natural and handle ambiguity gracefully.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 40,
    learningObjectives: [
      'Design conversational flows with branching and context',
      'Handle speech recognition errors and disambiguation',
      'Design multimodal interactions combining voice and visual',
      'Apply conversational design principles to chatbot interfaces',
    ],
  },
  {
    slug: 'ixd-ar-vr-interaction',
    title: 'AR/VR Interaction Design',
    description:
      'Design spatial interactions for augmented and virtual reality including gaze, gesture, and controller-based input.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 45,
    learningObjectives: [
      'Design for 3D spatial navigation and object manipulation',
      'Handle gaze-based and hand-tracking input patterns',
      'Prevent motion sickness through interaction design choices',
      'Design comfortable AR overlays that blend with the real world',
    ],
  },
  {
    slug: 'ixd-accessible-interactions',
    title: 'Accessible Interaction Design',
    description:
      'Design interactions that work for users with motor, cognitive, and sensory disabilities, going beyond visual accessibility.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design for keyboard-only and switch-device navigation',
      'Reduce cognitive load through simplified interaction patterns',
      'Support screen reader interaction with ARIA live regions',
      'Design for users with motor impairments (tremors, limited dexterity)',
    ],
  },
  {
    slug: 'ixd-ai-driven-interfaces',
    title: 'Designing for AI-Driven Interfaces',
    description:
      'Design interactions for AI-powered features including suggestions, predictions, autonomous actions, and explainability.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 40,
    learningObjectives: [
      'Design transparent AI confidence and uncertainty indicators',
      'Create user controls for AI-driven suggestions and automation',
      'Handle AI errors and unexpected outputs gracefully',
      'Design progressive trust-building with AI features',
    ],
  },
];
