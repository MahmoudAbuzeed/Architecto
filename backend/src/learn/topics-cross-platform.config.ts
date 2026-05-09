import type { TopicConfig } from './topics.config';

// ═══════════════════════════════════════════════════════════════════════
// CROSS-PLATFORM — BEGINNER: Fundamentals of cross-platform development
// ═══════════════════════════════════════════════════════════════════════

const CROSS_PLATFORM_BEGINNER: TopicConfig[] = [
  {
    slug: 'xplat-landscape',
    title: 'The Cross-Platform Landscape',
    description:
      'Understand the cross-platform ecosystem: React Native, Flutter, Kotlin Multiplatform, Capacitor, and PWAs. Learn when to choose each approach.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Compare React Native, Flutter, KMP, and hybrid frameworks',
      'Understand the trade-offs between code sharing and native performance',
      'Evaluate cross-platform frameworks for different project requirements',
      'Identify when native development is still the better choice',
      'Map business requirements to framework selection criteria',
    ],
  },
  {
    slug: 'xplat-react-native-intro',
    title: 'React Native Fundamentals',
    description:
      'Build native mobile apps with React Native. Learn core components, JSX, StyleSheet, and how JavaScript bridges to native platform APIs.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the React Native architecture and JS bridge',
      'Use core components: View, Text, Image, ScrollView, FlatList',
      'Apply StyleSheet and flexbox for responsive mobile layouts',
      'Handle platform differences with Platform.OS and platform files',
      'Set up a React Native project with Expo or bare workflow',
    ],
  },
  {
    slug: 'xplat-flutter-intro',
    title: 'Flutter Fundamentals',
    description:
      'Build beautiful apps with Flutter and Dart. Learn widgets, hot reload, Material and Cupertino design systems, and the Skia rendering engine.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Understand the Flutter rendering engine and widget tree',
      'Build UIs with StatelessWidget and StatefulWidget',
      'Apply Material Design and Cupertino widgets appropriately',
      'Use hot reload for rapid development iteration',
      'Structure a Flutter project with proper folder organization',
    ],
  },
  {
    slug: 'xplat-navigation',
    title: 'Cross-Platform Navigation',
    description:
      'Navigation is the backbone of mobile apps. Learn stack, tab, and drawer navigation in React Native and Flutter with deep linking.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement stack navigation with React Navigation and GoRouter',
      'Build tab and drawer navigators with proper animations',
      'Pass parameters between screens safely with type checking',
      'Configure deep linking for both platforms',
      'Handle navigation state persistence across app restarts',
    ],
  },
  {
    slug: 'xplat-state-management',
    title: 'Cross-Platform State Management',
    description:
      'Manage complex app state across platforms. Learn Redux Toolkit, Zustand, Riverpod, Bloc, and when to use each pattern.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Manage local state with hooks (RN) and StatefulWidget (Flutter)',
      'Implement global state with Redux Toolkit or Zustand',
      'Use Riverpod or Bloc for Flutter state management',
      'Handle async state with React Query or flutter_hooks',
      'Persist state across app sessions with secure storage',
    ],
  },
  {
    slug: 'xplat-networking',
    title: 'Networking & API Integration',
    description:
      'Connect your app to backend services. Learn HTTP clients, error handling, authentication, and offline-first data strategies.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Make API requests with Axios (RN) and Dio (Flutter)',
      'Handle network errors gracefully with user feedback',
      'Implement token-based authentication with refresh logic',
      'Cache API responses for offline access',
      'Retry failed requests with exponential backoff',
    ],
  },
  {
    slug: 'xplat-ui-components',
    title: 'Building Reusable UI Components',
    description:
      'Create a cross-platform component library. Learn design tokens, theming, responsive layouts, and building components that feel native.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Build reusable components with props/parameters for customization',
      'Implement theming with design tokens for colors and typography',
      'Create responsive layouts that adapt to different screen sizes',
      'Apply platform-adaptive styling for native look and feel',
      'Document components with Storybook or Widgetbook',
    ],
  },
  {
    slug: 'xplat-forms',
    title: 'Forms & User Input',
    description:
      'Build performant forms on mobile. Learn form validation, keyboard handling, accessibility, and multi-step form patterns.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Build forms with React Hook Form (RN) or flutter_form_builder',
      'Validate input with Zod or built-in validators',
      'Handle keyboard appearance without layout shifts',
      'Implement accessible form labels and error messages',
      'Design multi-step forms with progress indicators',
    ],
  },
  {
    slug: 'xplat-device-apis',
    title: 'Device APIs & Permissions',
    description:
      'Access device features: camera, location, biometrics, notifications. Learn permission handling for both iOS and Android.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Request and handle runtime permissions on both platforms',
      'Access camera and photo library with proper error handling',
      'Get device location with GPS and network positioning',
      'Implement biometric authentication (Face ID, fingerprint)',
      'Send local notifications with scheduling and actions',
    ],
  },
  {
    slug: 'xplat-local-storage',
    title: 'Local Data Storage',
    description:
      'Store data on device: key-value storage, SQLite, secure storage for tokens. Build offline-capable apps.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Store key-value data with AsyncStorage (RN) or SharedPreferences/Hive',
      'Use SQLite for relational data with Drift or Expo SQLite',
      'Secure sensitive data with Keychain/Keystore wrappers',
      'Implement data migrations when schema changes',
      'Build a cache layer for API responses',
    ],
  },
  {
    slug: 'xplat-debugging',
    title: 'Debugging Cross-Platform Apps',
    description:
      'Debug effectively across platforms. Learn DevTools, Flipper, Flutter Inspector, crash reporting, and logging strategies.',
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use React Native DevTools and Flutter DevTools effectively',
      'Inspect network requests and component trees',
      'Set up crash reporting with Sentry or Firebase Crashlytics',
      'Add structured logging with log levels and filters',
      'Debug on physical devices with remote debugging',
    ],
  },
  {
    slug: 'xplat-testing-basics',
    title: 'Testing Cross-Platform Apps',
    description:
      'Test your cross-platform apps: unit tests, widget tests, and snapshot testing. Build confidence with automated testing.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write unit tests for business logic with Jest or test package',
      'Test components/widgets with React Native Testing Library or widget_test',
      'Mock native modules and platform APIs',
      'Use snapshot testing for UI regression detection',
      'Set up CI to run tests on every pull request',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// CROSS-PLATFORM — INTERMEDIATE
// ═══════════════════════════════════════════════════════════════════════

const CROSS_PLATFORM_INTERMEDIATE: TopicConfig[] = [
  {
    slug: 'xplat-performance',
    title: 'Cross-Platform Performance',
    description:
      'Optimize performance on both platforms. Learn profiling, list virtualization, image optimization, and reducing bridge overhead.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 40,
    learningObjectives: [
      'Profile apps with Hermes Profiler and Flutter DevTools',
      'Optimize list rendering with virtualization and lazy loading',
      'Reduce image sizes with proper formats and caching',
      'Minimize JS/native bridge crossings in React Native',
      'Identify and fix memory leaks with profiling tools',
    ],
  },
  {
    slug: 'xplat-animations',
    title: 'Cross-Platform Animations',
    description:
      'Create fluid 60fps animations. Learn Reanimated, Flutter animations, gesture-driven animations, and shared element transitions.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 40,
    learningObjectives: [
      'Build performant animations with Reanimated 3 or AnimatedBuilder',
      'Combine gestures and animations for interactive UIs',
      'Implement shared element transitions between screens',
      'Create physics-based animations with springs and decay',
      'Optimize animations to run on the UI thread',
    ],
  },
  {
    slug: 'xplat-offline-first',
    title: 'Offline-First Architecture',
    description:
      'Build apps that work without internet. Learn local-first data, sync protocols, conflict resolution, and background sync.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 40,
    learningObjectives: [
      'Design a local-first data layer with optimistic updates',
      'Implement sync protocols for eventual consistency',
      'Resolve conflicts with last-write-wins or CRDTs',
      'Queue mutations for background sync when offline',
      'Test offline scenarios with network simulation',
    ],
  },
  {
    slug: 'xplat-native-modules',
    title: 'Native Modules & Platform Channels',
    description:
      'Access platform capabilities beyond the framework. Write native modules in Swift/Kotlin and bridge them to your app.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 45,
    learningObjectives: [
      'Write a native module for React Native with Turbo Modules',
      'Implement a Flutter plugin with platform channels',
      'Bridge async native operations to JavaScript/Dart',
      'Handle data type conversions between languages',
      'Publish native modules as reusable packages',
    ],
  },
  {
    slug: 'xplat-ci-cd',
    title: 'CI/CD for Cross-Platform Apps',
    description:
      'Automate builds and deployments. Learn EAS Build, Fastlane, Codemagic, and publishing to App Store and Play Store.',
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 35,
    learningObjectives: [
      'Set up CI/CD with EAS Build, Codemagic, or Bitrise',
      'Automate code signing for iOS and Android',
      'Deploy to TestFlight and Play Console for beta testing',
      'Implement over-the-air updates with EAS Update or Shorebird',
      'Create release pipelines for production deployments',
    ],
  },
  {
    slug: 'xplat-push-notifications',
    title: 'Push Notifications',
    description:
      'Re-engage users with push notifications. Learn FCM, APNS, rich notifications, and notification handling across app states.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 30,
    learningObjectives: [
      'Configure FCM and APNS for both platforms',
      'Handle notifications in foreground, background, and terminated states',
      'Implement rich notifications with images and actions',
      'Deep link from notification taps to specific screens',
      'Track notification open rates and optimize engagement',
    ],
  },
  {
    slug: 'xplat-maps-location',
    title: 'Maps & Location Services',
    description:
      'Build location-aware apps. Learn maps integration, geofencing, background location, and battery-efficient tracking.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 35,
    learningObjectives: [
      'Integrate Google Maps and Apple Maps in your app',
      'Display custom markers, polylines, and overlays',
      'Track location in foreground and background efficiently',
      'Implement geofencing for location-based triggers',
      'Optimize battery usage for continuous tracking',
    ],
  },
  {
    slug: 'xplat-in-app-purchases',
    title: 'In-App Purchases & Subscriptions',
    description:
      'Monetize your app with IAP. Learn RevenueCat integration, subscription management, and store compliance.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement IAP with RevenueCat or in_app_purchase',
      'Handle consumable, non-consumable, and subscription products',
      'Validate receipts server-side for security',
      'Manage subscription lifecycle and cancellation',
      'Navigate App Store and Play Store billing policies',
    ],
  },
  {
    slug: 'xplat-accessibility',
    title: 'Cross-Platform Accessibility',
    description:
      'Build apps everyone can use. Learn VoiceOver, TalkBack, semantic labels, and accessibility testing on both platforms.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 30,
    learningObjectives: [
      'Add accessibility labels and hints to all interactive elements',
      'Test with VoiceOver (iOS) and TalkBack (Android)',
      'Ensure proper focus order for screen reader navigation',
      'Support Dynamic Type and font scaling',
      'Audit accessibility with automated tools',
    ],
  },
  {
    slug: 'xplat-security',
    title: 'Cross-Platform Security',
    description:
      'Secure your app on both platforms. Learn secure storage, certificate pinning, jailbreak detection, and code obfuscation.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 35,
    learningObjectives: [
      'Store secrets securely in Keychain/Keystore',
      'Implement certificate pinning for API security',
      'Detect jailbroken/rooted devices and respond appropriately',
      'Obfuscate code to protect intellectual property',
      'Secure inter-process communication and deep links',
    ],
  },
  {
    slug: 'xplat-analytics',
    title: 'Analytics & Crash Reporting',
    description:
      'Understand user behavior and fix crashes. Learn analytics integration, event tracking, and production monitoring.',
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 30,
    learningObjectives: [
      'Integrate analytics with Segment, Amplitude, or Firebase',
      'Track custom events and user properties',
      'Set up crash reporting with source maps/symbols',
      'Monitor app performance in production',
      'Build dashboards for key metrics and retention',
    ],
  },
  {
    slug: 'xplat-e2e-testing',
    title: 'End-to-End Testing',
    description:
      'Test complete user flows across platforms. Learn Detox, Maestro, integration_test, and running E2E tests in CI.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 35,
    learningObjectives: [
      'Write E2E tests with Detox, Maestro, or integration_test',
      'Test critical user journeys: signup, purchase, core features',
      'Run E2E tests on simulators in CI/CD pipelines',
      'Handle test flakiness and improve reliability',
      'Generate test reports and screenshots on failure',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// CROSS-PLATFORM — ADVANCED
// ═══════════════════════════════════════════════════════════════════════

const CROSS_PLATFORM_ADVANCED: TopicConfig[] = [
  {
    slug: 'xplat-new-architecture',
    title: 'React Native New Architecture',
    description:
      'Master the new React Native architecture. Learn JSI, Fabric renderer, Turbo Modules, and Codegen for maximum performance.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 50,
    learningObjectives: [
      'Understand JSI and synchronous native access',
      'Build Turbo Modules for high-performance native code',
      'Implement Fabric native components',
      'Use Codegen for type-safe native bindings',
      'Migrate existing apps to the new architecture',
    ],
  },
  {
    slug: 'xplat-kotlin-multiplatform',
    title: 'Kotlin Multiplatform Mobile',
    description:
      'Share business logic with Kotlin Multiplatform. Learn KMP architecture, expect/actual, and integrating with native UIs.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 45,
    learningObjectives: [
      'Set up a Kotlin Multiplatform project structure',
      'Share business logic between iOS and Android',
      'Use expect/actual for platform-specific implementations',
      'Integrate KMP with native SwiftUI and Jetpack Compose',
      'Evaluate KMP vs React Native vs Flutter for your use case',
    ],
  },
  {
    slug: 'xplat-code-sharing',
    title: 'Code Sharing Architecture',
    description:
      'Share code between web, iOS, and Android. Learn monorepo setup, universal components, and maximizing code reuse.',
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 45,
    learningObjectives: [
      'Structure a monorepo with shared packages',
      'Build universal components with platform overrides',
      'Share types, utilities, and API clients across platforms',
      'Configure build systems for web and native targets',
      'Measure and optimize code sharing percentage',
    ],
  },
  {
    slug: 'xplat-design-system',
    title: 'Cross-Platform Design Systems',
    description:
      'Build a unified design system across platforms. Learn Tamagui, Nativewind, and creating consistent UX everywhere.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 40,
    learningObjectives: [
      'Design tokens that work across web and native',
      'Build components with Tamagui or Nativewind',
      'Handle platform-specific design patterns gracefully',
      'Create documentation and component showcases',
      'Maintain consistency while respecting platform conventions',
    ],
  },
  {
    slug: 'xplat-ml-on-device',
    title: 'ML & AI on Device',
    description:
      'Run machine learning locally. Learn TensorFlow Lite, Core ML, and integrating AI features in cross-platform apps.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 45,
    learningObjectives: [
      'Integrate TensorFlow Lite models in React Native/Flutter',
      'Use Core ML for iOS-specific optimizations',
      'Implement real-time image classification and object detection',
      'Optimize model size and inference speed',
      'Balance on-device vs cloud inference trade-offs',
    ],
  },
  {
    slug: 'xplat-real-time',
    title: 'Real-Time Features',
    description:
      'Build real-time collaborative features. Learn WebSockets on mobile, presence, live cursors, and multiplayer sync.',
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 40,
    learningObjectives: [
      'Manage WebSocket connections across app lifecycle',
      'Implement presence and typing indicators',
      'Build collaborative features with operational transforms or CRDTs',
      'Handle reconnection and message ordering',
      'Optimize battery for persistent connections',
    ],
  },
  {
    slug: 'xplat-ar-features',
    title: 'AR & Camera Features',
    description:
      'Add augmented reality to your app. Learn ARKit/ARCore integration from cross-platform frameworks.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 45,
    learningObjectives: [
      'Integrate AR capabilities with ViroReact or ar_flutter_plugin',
      'Detect planes and place 3D objects',
      'Implement image tracking for marker-based AR',
      'Build camera features with ML overlay',
      'Handle device capability detection and fallbacks',
    ],
  },
  {
    slug: 'xplat-widgets-extensions',
    title: 'Widgets & App Extensions',
    description:
      'Extend beyond your main app. Learn iOS widgets, Android widgets, Share extensions, and Today extensions.',
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 40,
    learningObjectives: [
      'Build iOS widgets with WidgetKit integration',
      'Create Android app widgets with RemoteViews',
      'Implement Share extensions for content sharing',
      'Share data between main app and extensions',
      'Design effective widget UX within size constraints',
    ],
  },
  {
    slug: 'xplat-enterprise',
    title: 'Enterprise Cross-Platform Development',
    description:
      'Cross-platform apps in enterprise. Learn MDM, SSO, enterprise distribution, and compliance requirements.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 40,
    learningObjectives: [
      'Integrate enterprise SSO with SAML/OIDC',
      'Support MDM policies and managed configuration',
      'Distribute via Apple Business Manager and managed Play',
      'Implement data containerization and DLP policies',
      'Meet SOC 2 and HIPAA compliance requirements',
    ],
  },
  {
    slug: 'xplat-performance-advanced',
    title: 'Advanced Performance Optimization',
    description:
      'Achieve top-tier performance. Learn startup optimization, memory profiling, and architecture for scale.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 45,
    learningObjectives: [
      'Optimize cold start time to under 500ms',
      'Implement code splitting and lazy loading',
      'Profile and fix memory issues',
      'Design architecture for large-scale apps',
      'Set up performance regression testing in CI',
    ],
  },
  {
    slug: 'xplat-architecture',
    title: 'Cross-Platform Architecture Patterns',
    description:
      'Architect apps that scale with your team. Learn Clean Architecture, MVVM, MVI, and choosing the right pattern.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 45,
    learningObjectives: [
      'Apply Clean Architecture to cross-platform apps',
      'Implement MVVM with reactive state management',
      'Use MVI for predictable state transitions',
      'Design for testability with dependency injection',
      'Scale architecture for multi-team development',
    ],
  },
  {
    slug: 'xplat-case-study',
    title: 'Cross-Platform Architecture Case Study',
    description:
      'Design a complete cross-platform app architecture. Synthesize all patterns into a production-ready design.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 50,
    learningObjectives: [
      'Design an e-commerce app with offline support',
      'Plan code sharing strategy between platforms',
      'Define performance targets and testing approach',
      'Document architecture decisions and trade-offs',
      'Present and defend architectural choices',
    ],
  },
];

export const CROSS_PLATFORM_TOPICS: TopicConfig[] = [
  ...CROSS_PLATFORM_BEGINNER,
  ...CROSS_PLATFORM_INTERMEDIATE,
  ...CROSS_PLATFORM_ADVANCED,
];
