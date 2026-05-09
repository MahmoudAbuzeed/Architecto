import type { TopicConfig } from './topics.config';

export const UI_DESIGN_TOPICS: TopicConfig[] = [
  // ── Beginner ──────────────────────────────────────────────────────
  {
    slug: 'uid-visual-design-principles',
    title: 'Visual Design Principles',
    description:
      'Learn the foundational principles of visual design including balance, contrast, emphasis, movement, pattern, rhythm, and unity.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 35,
    learningObjectives: [
      'Understand the 7 principles of visual design',
      'Apply contrast and hierarchy to guide user attention',
      'Recognize good vs poor visual balance in interfaces',
      'Create designs that communicate clearly through visual language',
    ],
  },
  {
    slug: 'uid-typography-fundamentals',
    title: 'Typography Fundamentals',
    description:
      'Master the art of selecting, pairing, and sizing typefaces for digital interfaces to ensure readability and visual appeal.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Distinguish between serif, sans-serif, and monospace families',
      'Apply typographic scale and vertical rhythm',
      'Choose appropriate line-height and letter-spacing for readability',
      'Pair typefaces effectively for heading and body text',
    ],
  },
  {
    slug: 'uid-color-theory',
    title: 'Color Theory & Palettes',
    description:
      'Understand color relationships, build harmonious palettes, and apply color strategically to convey meaning and emotion in UI.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Use the color wheel to create complementary and analogous palettes',
      'Understand color psychology and cultural associations',
      'Build accessible color combinations meeting WCAG contrast ratios',
      'Create semantic color systems for UI states (success, error, warning)',
    ],
  },
  {
    slug: 'uid-layout-grid-systems',
    title: 'Layout & Grid Systems',
    description:
      'Learn how to use grid systems, spacing scales, and alignment to create organized, consistent, and visually pleasing layouts.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement 12-column and flexible grid systems',
      'Use an 8px spacing scale for consistent margins and padding',
      'Align elements using baseline grids',
      'Design layouts that adapt across breakpoints',
    ],
  },
  {
    slug: 'uid-iconography-imagery',
    title: 'Iconography & Imagery',
    description:
      'Select and use icons, illustrations, and photography effectively to enhance comprehension and delight users.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Choose between outline, filled, and duotone icon styles',
      'Maintain icon consistency across an interface',
      'Select imagery that supports brand and content goals',
      'Optimize image assets for web and mobile performance',
    ],
  },
  {
    slug: 'uid-responsive-design',
    title: 'Responsive Design Basics',
    description:
      'Design interfaces that adapt gracefully to different screen sizes using fluid grids, flexible images, and media queries.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design for common breakpoints (mobile, tablet, desktop)',
      'Understand fluid vs fixed vs adaptive layout strategies',
      'Apply responsive typography techniques',
      'Test designs across devices and orientations',
    ],
  },
  {
    slug: 'uid-mobile-first-design',
    title: 'Mobile-First Design',
    description:
      'Learn the mobile-first design approach, starting with the smallest screen and progressively enhancing for larger viewports.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Prioritize content for small screen experiences',
      'Apply progressive enhancement to add complexity for larger screens',
      'Design touch-friendly tap targets and spacing',
      'Understand mobile platform conventions (iOS vs Android)',
    ],
  },

  // ── Intermediate ──────────────────────────────────────────────────
  {
    slug: 'uid-accessible-visual-design',
    title: 'Designing for Accessibility',
    description:
      'Apply accessibility principles to visual design, ensuring interfaces are usable by people with visual, motor, and cognitive disabilities.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 40,
    learningObjectives: [
      'Design color-blind-friendly interfaces',
      'Ensure sufficient contrast ratios for all text and interactive elements',
      'Use visual cues beyond color alone to communicate state',
      'Design focus indicators and keyboard-navigable interfaces',
    ],
  },
  {
    slug: 'uid-advanced-typography',
    title: 'Advanced Typography',
    description:
      'Master variable fonts, responsive type scales, OpenType features, and advanced typographic techniques for polished interfaces.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Use variable fonts for performance and flexibility',
      'Implement fluid typography with clamp() and viewport units',
      'Apply OpenType features for refined typographic details',
      'Design multi-language type systems with proper script support',
    ],
  },
  {
    slug: 'uid-motion-visual-hierarchy',
    title: 'Motion & Visual Hierarchy',
    description:
      'Use motion, depth, and elevation to guide attention, communicate relationships, and create layered visual experiences.',
    level: 'INTERMEDIATE',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply Material Design elevation and shadow principles',
      'Use motion to reinforce hierarchy and spatial relationships',
      'Design focus and attention patterns using visual weight',
      'Balance decorative motion with functional feedback',
    ],
  },
  {
    slug: 'uid-dark-mode-theming',
    title: 'Dark Mode & Theming',
    description:
      'Design robust theming systems that support light mode, dark mode, and custom brand themes while maintaining readability and contrast.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design dark mode palettes that reduce eye strain',
      'Handle image and illustration adaptation for dark backgrounds',
      'Build theme-aware component designs',
      'Test theme consistency across all UI states',
    ],
  },
  {
    slug: 'uid-cross-platform-consistency',
    title: 'Cross-Platform Visual Consistency',
    description:
      "Maintain visual coherence across web, iOS, Android, and desktop while respecting each platform's design language.",
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 35,
    learningObjectives: [
      'Balance brand identity with platform conventions',
      'Adapt navigation and interaction patterns per platform',
      'Create platform-specific design specs from a shared system',
      'Manage design parity vs platform-native experiences',
    ],
  },
  {
    slug: 'uid-brand-identity-systems',
    title: 'Brand Identity in UI',
    description:
      'Translate brand guidelines into digital experiences, ensuring that visual design reinforces brand recognition and values.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Map brand attributes to UI design decisions',
      'Create brand-consistent component libraries',
      'Balance brand expression with usability',
      'Design branded micro-interactions and illustrations',
    ],
  },

  // ── Advanced ──────────────────────────────────────────────────────
  {
    slug: 'uid-data-visualization-design',
    title: 'Data Visualization Design',
    description:
      'Design clear, accurate, and beautiful data visualizations for dashboards, reports, and analytical interfaces.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 45,
    learningObjectives: [
      'Choose the right chart type for different data stories',
      "Apply Tufte's principles of data-ink ratio and chartjunk avoidance",
      'Design interactive data exploration interfaces',
      'Ensure accessibility in charts and graphs',
    ],
  },
  {
    slug: 'uid-design-critique',
    title: 'Design Critique & Feedback',
    description:
      'Learn structured approaches to giving and receiving design feedback that improves outcomes and builds team culture.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use structured critique frameworks (likes, wishes, what-ifs)',
      'Give actionable, specific, and kind design feedback',
      'Facilitate productive design reviews with stakeholders',
      'Build a culture of continuous design improvement',
    ],
  },
  {
    slug: 'uid-design-leadership',
    title: 'Design Leadership & Strategy',
    description:
      'Lead design teams, set design direction, and influence product strategy through the lens of visual excellence.',
    level: 'ADVANCED',
    order: 16,
    estimatedMinutes: 40,
    learningObjectives: [
      'Define design vision and principles for a product',
      'Mentor and grow designers through skill development',
      'Present design rationale to executive stakeholders',
      'Measure design quality and its impact on business metrics',
    ],
  },
  {
    slug: 'uid-emerging-visual-trends',
    title: 'Emerging Visual Trends',
    description:
      'Explore cutting-edge visual design trends including 3D interfaces, glassmorphism, variable fonts, and generative design.',
    level: 'ADVANCED',
    order: 17,
    estimatedMinutes: 35,
    learningObjectives: [
      'Evaluate when to adopt vs ignore design trends',
      'Implement glassmorphism and neumorphism thoughtfully',
      'Use 3D elements and spatial design in 2D interfaces',
      'Explore AI-generated and generative design approaches',
    ],
  },
];
