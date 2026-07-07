import type { TopicConfig } from './topics.config';

export const MOTION_DESIGN_TOPICS: TopicConfig[] = [
  // ── Beginner ──────────────────────────────────────────────────────────
  {
    slug: 'md-animation-principles',
    title: 'Animation Principles for UI',
    description:
      'Learn the foundational principles of motion design applied to user interfaces — timing, easing, purpose-driven animation, and how motion guides user attention and communicates state changes.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      "Apply Disney's 12 principles of animation to UI contexts: ease-in/ease-out, anticipation, follow-through, and staging",
      'Distinguish functional animation (feedback, transitions, orientation) from decorative animation and know when each is appropriate',
      'Choose correct easing curves — ease-out for entrances, ease-in for exits, ease-in-out for state changes — and explain why linear feels robotic',
      'Define appropriate animation durations: 100-200ms for micro-interactions, 200-500ms for transitions, and why exceeding 500ms feels sluggish',
      'Identify motion anti-patterns: excessive bounce, simultaneous competing animations, and motion that blocks user progress',
    ],
  },
  {
    slug: 'md-css-animation-basics',
    title: 'CSS Animations & Transitions',
    description:
      'Implement animations using CSS transitions, keyframes, and transforms — the building blocks for performant web animations that run smoothly across browsers and devices.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create CSS transitions using transition-property, duration, timing-function, and delay for smooth state changes on hover, focus, and active states',
      'Build keyframe animations with @keyframes for multi-step sequences including fade-ins, slide-ups, and pulsing indicators',
      'Apply CSS transforms (translate, scale, rotate, skew) to animate elements without triggering layout recalculations',
      'Combine multiple CSS animations using animation shorthand and coordinate timing for entrance sequences',
      'Debug animation issues using browser DevTools animation inspector to visualize timing curves and keyframe states',
    ],
  },
  {
    slug: 'md-motion-vocabulary',
    title: 'Motion Design Vocabulary & Patterns',
    description:
      'Build a shared language for describing motion in UI — common animation patterns for entrances, exits, emphasis, feedback, and state changes that teams can reference consistently.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Classify motion patterns by purpose: entrance, exit, emphasis, feedback, transition, and loading',
      'Apply standard entrance patterns (fade-in, slide-in, scale-up, expand) and match each to appropriate use cases',
      'Design feedback animations for user actions: button press, toggle switch, form submission, and error states',
      'Document motion decisions using storyboards or motion specs that communicate timing, easing, and sequence to developers',
    ],
  },
  {
    slug: 'md-spatial-motion-hierarchy',
    title: 'Spatial Motion & Visual Hierarchy',
    description:
      'Use motion to establish spatial relationships between UI elements — creating a sense of depth, origin, and directional continuity that helps users understand where they are within an interface.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design motion that communicates spatial relationships: new content slides from its source, dismissed content returns to its origin',
      'Apply z-axis motion (elevation changes, shadow animations) to convey depth hierarchy in material-style interfaces',
      'Create directional consistency in navigation transitions: forward goes right/up, backward goes left/down',
      'Use motion to establish visual hierarchy by animating primary elements first and secondary elements with staggered delays',
    ],
  },

  // ── Intermediate ──────────────────────────────────────────────────────
  {
    slug: 'md-micro-interactions-transitions',
    title: 'Micro-Interactions & Page Transitions',
    description:
      'Design purposeful micro-interactions for buttons, toggles, and notifications, plus smooth page transitions that maintain spatial context and reduce cognitive load during navigation.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      "Design micro-interaction loops with four stages: trigger, rules, feedback, and loops/modes following Dan Saffer's framework",
      'Implement shared-element transitions that connect views by animating common elements between source and destination screens',
      'Create loading state animations — skeleton screens, progressive reveals, and optimistic UI — that reduce perceived wait time',
      'Apply the FLIP technique (First, Last, Invert, Play) for performant layout animations that run at 60fps',
      'Design notification and toast animations with appropriate entrance, attention, and dismissal choreography',
    ],
  },
  {
    slug: 'md-javascript-animation-libraries',
    title: 'JavaScript Animation Libraries & APIs',
    description:
      'Go beyond CSS with JavaScript animation tools — Web Animations API, Framer Motion, GSAP, and Lottie — for complex sequences, physics-based motion, and interactive animations.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use the Web Animations API to create programmatic animations with JavaScript-controlled playback, timing, and cancellation',
      'Implement spring-based physics animations using Framer Motion for natural-feeling interactions like drag, swipe, and bounce',
      'Build complex animation timelines with GSAP (GreenSock) for sequenced, staggered, and scroll-triggered animations',
      'Integrate Lottie animations exported from After Effects for high-fidelity vector animations with small file sizes',
      'Compare animation library tradeoffs: bundle size, performance, learning curve, and React/framework integration',
    ],
  },
  {
    slug: 'md-scroll-driven-animations',
    title: 'Scroll-Driven & Gesture-Based Animations',
    description:
      'Create animations driven by user input — scroll position, drag gestures, pinch, and swipe — that respond fluidly to user interaction and create engaging, interactive experiences.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement scroll-triggered animations using Intersection Observer and CSS scroll-driven animations for reveal-on-scroll patterns',
      'Design parallax scrolling effects that add depth without causing motion sickness or performance degradation',
      'Build drag-and-drop animations with physics-based momentum, snap points, and haptic-style feedback using gesture libraries',
      'Create pull-to-refresh and swipe-to-dismiss animations with rubberband resistance and velocity-based thresholds',
      'Apply progressive enhancement so scroll and gesture animations degrade gracefully on unsupported browsers and devices',
    ],
  },

  // ── Advanced ──────────────────────────────────────────────────────────
  {
    slug: 'md-performance-choreography',
    title: 'Motion Choreography & Performance Optimization',
    description:
      'Orchestrate complex multi-element animations, build motion design systems for consistency, and optimize animation performance across devices using GPU-accelerated properties and will-change hints.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Choreograph staggered entrance animations for lists and grids using consistent delay intervals and directional flow',
      'Build a motion design token system defining duration scales, easing curves, and animation patterns as reusable design system primitives',
      'Optimize animation performance by restricting animations to compositor-only properties (transform, opacity) and using will-change strategically',
      'Implement prefers-reduced-motion media queries to respect user accessibility preferences while maintaining functional communication',
      'Profile animation performance using Chrome DevTools Performance panel to identify jank, forced reflows, and paint bottlenecks',
    ],
  },
  {
    slug: 'md-motion-design-systems',
    title: 'Motion Design Systems & Team Standards',
    description:
      'Create a comprehensive motion design system that ensures animation consistency across a product — defining motion tokens, pattern libraries, and documentation that bridges design and engineering.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define a motion token architecture with duration scales (quick, moderate, slow), easing presets, and distance scales tied to spacing units',
      'Build a motion pattern library documenting standard animations for common components: modals, dropdowns, tooltips, page transitions, and toasts',
      'Create motion specification documents that communicate animation intent to developers using timing diagrams, easing curves, and code snippets',
      'Establish motion design review criteria for evaluating whether new animations align with system principles and performance budgets',
      'Audit an existing product for motion inconsistencies and create a migration plan to unify animations under the design system',
    ],
  },
  {
    slug: 'md-advanced-animation-techniques',
    title: 'Advanced Animation Techniques & Emerging Patterns',
    description:
      'Explore cutting-edge motion techniques — View Transitions API, layout animations, 3D transforms, animated illustrations, and adaptive motion that responds to device capabilities and user preferences.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement the View Transitions API for seamless cross-document and same-document page transitions with morphing elements',
      'Build layout animations using the FLIP pattern for smooth list reordering, grid shuffling, and shared-element transitions',
      'Design 3D transform animations with perspective, rotateX/Y/Z, and preserve-3d for card flips, carousels, and spatial interfaces',
      'Create adaptive motion strategies that adjust animation complexity based on device performance, battery level, and data-saver mode',
      'Evaluate emerging motion standards and browser APIs to assess readiness for production use and progressive enhancement strategies',
    ],
  },
  {
    slug: 'md-accessible-inclusive-motion',
    title: 'Accessible & Inclusive Motion',
    description:
      'Design motion that respects vestibular disorders, attention sensitivities, and assistive technology — meeting WCAG requirements while preserving the functional value animation provides.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply WCAG 2.1 success criteria 2.3.3 (Animation from Interactions) and 2.2.2 (Pause, Stop, Hide) to decide which animations require a user-controllable off switch',
      'Map prefers-reduced-motion to a tiered strategy — remove vestibular triggers (parallax, zoom, large translation) while keeping non-triggering fades and color cues that still convey state',
      'Distinguish motion that triggers vestibular disorders (scaling, spinning, parallax) from motion that is generally safe, and explain why blanket "disable all motion" is the wrong default',
      'Audit animations against the WCAG 2.3.1 three-flashes threshold and identify flashing or strobing content that risks photosensitive seizures',
      'Test motion with screen readers and reduced-motion OS settings to confirm state changes remain perceivable when animation is suppressed',
    ],
  },
  {
    slug: 'md-measuring-motion-impact',
    title: 'Measuring & Validating Motion Impact',
    description:
      'Treat motion as a testable design decision — define metrics, run experiments, and use evidence to justify or remove animations rather than relying on subjective polish.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define measurable hypotheses for motion changes tied to metrics like task completion time, error rate, perceived performance, and feature discovery',
      'Design A/B and multivariate tests for animation variants, choosing sample size and duration so results reach statistical significance before shipping',
      'Apply the perception-of-performance research (Doherty Threshold of 400ms, skeleton vs spinner studies) to decide when motion should mask latency versus get out of the way',
      'Instrument motion with analytics and session-replay to detect rage interactions, abandoned flows, and animations users skip or interrupt',
      'Build a decision framework for retiring animations — when motion adds measured friction or fails to move a metric, remove it rather than defending it on aesthetics',
    ],
  },
];
