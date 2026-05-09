import type { TopicConfig } from './topics.config';

// ═══════════════════════════════════════════════════════════════════════
// MOBILE — BEGINNER: Mobile development fundamentals.
// ═══════════════════════════════════════════════════════════════════════

const MOBILE_BEGINNER: TopicConfig[] = [
  {
    slug: 'mob-mobile-ecosystem',
    title: 'The Mobile Ecosystem',
    description:
      'Understand the mobile development landscape: iOS vs Android, native vs cross-platform, app distribution, and the development lifecycle from idea to App Store.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Compare iOS and Android platform differences and market share',
      'Evaluate native, cross-platform (React Native, Flutter), and PWA approaches',
      'Understand the app review and distribution process for App Store and Play Store',
      'Set up a React Native development environment with Expo',
      'Understand mobile constraints: battery, memory, connectivity, and screen size',
    ],
  },
  {
    slug: 'mob-react-native-basics',
    title: 'React Native Basics',
    description:
      'Build native mobile apps with React Native. Learn core components, StyleSheet, flexbox layout, and how React Native bridges JavaScript to native platform APIs.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the React Native bridge and how JS runs on mobile',
      'Use core components: View, Text, Image, ScrollView, FlatList',
      'Apply StyleSheet and flexbox for mobile layouts',
      'Handle platform differences with Platform.OS and platform-specific files',
      'Use Expo managed workflow for rapid development',
    ],
  },
  {
    slug: 'mob-mobile-navigation',
    title: 'Mobile Navigation Patterns',
    description:
      'Navigation is the backbone of any app. Learn stack navigation, tab navigation, drawer navigation, and deep linking with React Navigation.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up React Navigation with a stack, tab, and drawer navigator',
      'Pass parameters between screens and read navigation state',
      'Implement deep linking for universal links and URL schemes',
      'Apply platform-appropriate navigation patterns (iOS back swipe, Android back button)',
      'Animate screen transitions with native stack and shared element transitions',
    ],
  },
  {
    slug: 'mob-mobile-state-management',
    title: 'State Management for Mobile',
    description:
      'Mobile apps have unique state challenges: offline data, background sync, and device-specific state. Learn Zustand, Redux Toolkit, and async state patterns.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Manage local UI state with useState and useReducer',
      'Share global state across screens with Zustand or Redux Toolkit',
      'Persist state across app launches with AsyncStorage or MMKV',
      'Handle async data with React Query and network error states',
      'Synchronize local state with server state efficiently',
    ],
  },
  {
    slug: 'mob-mobile-networking',
    title: 'Networking & API Integration',
    description:
      'Mobile apps communicate over unreliable networks. Learn fetch, Axios, network state detection, request cancellation, and handling offline scenarios gracefully.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Make API requests with Axios and handle mobile-specific network errors',
      'Detect network connectivity with NetInfo and update UI accordingly',
      'Cancel in-flight requests when a component unmounts',
      'Implement retry logic with exponential backoff for failed requests',
      'Show meaningful offline states and error messages to users',
    ],
  },
  {
    slug: 'mob-mobile-ui-fundamentals',
    title: 'Mobile UI Fundamentals',
    description:
      'Great mobile UIs feel native and intuitive. Learn design guidelines (HIG, Material), touch targets, gestures, keyboard handling, and platform UI conventions.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply Apple HIG and Material Design guidelines to mobile UI',
      'Design touch targets that meet accessibility size requirements (44pt minimum)',
      'Handle keyboard appearance: adjusting scroll and avoiding keyboard overlap',
      'Implement gestures with React Native Gesture Handler',
      'Use platform-native components for a natural feel',
    ],
  },
  {
    slug: 'mob-device-apis',
    title: 'Device APIs & Permissions',
    description:
      'Harness device hardware in your apps. Learn how to access the camera, location, contacts, biometrics, and how to handle permissions on iOS and Android.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Request and handle permissions for camera, location, and notifications',
      'Capture photos and videos with expo-camera or react-native-vision-camera',
      'Access GPS location with expo-location for maps and proximity features',
      'Authenticate users with biometrics: Face ID and fingerprint',
      'Use the device clipboard, vibration, and haptic feedback APIs',
    ],
  },
  {
    slug: 'mob-local-storage',
    title: 'Local Data Storage',
    description:
      'Apps need to store data on device. Learn AsyncStorage, MMKV, SQLite (Expo SQLite), and secure storage for tokens and sensitive user data.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Store key-value data with AsyncStorage and understand its limitations',
      'Use MMKV for high-performance synchronous key-value storage',
      'Store relational data with Expo SQLite',
      'Persist sensitive data like tokens with expo-secure-store',
      'Implement a cache-first data strategy for offline support',
    ],
  },
  {
    slug: 'mob-push-notifications',
    title: 'Push Notifications',
    description:
      'Re-engage users with push notifications. Learn Expo Notifications, APNS, FCM, notification permissions, deep linking from notifications, and notification UX.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Register for push notifications and obtain a device token',
      'Send local and remote notifications with Expo Notifications',
      'Handle notifications in foreground, background, and killed states',
      'Deep link to specific app screens from notification taps',
      'Apply notification UX best practices to maximize engagement without annoyance',
    ],
  },
  {
    slug: 'mob-mobile-forms',
    title: 'Forms & User Input',
    description:
      'Mobile form UX is different from the web. Learn TextInput, keyboard types, form validation, autocomplete, and building multi-step forms for small screens.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Build performant forms with React Hook Form and Zod on mobile',
      'Configure TextInput with proper keyboard types and returnKeyType',
      'Handle focus flow between inputs and auto-advance on completion',
      'Show inline validation errors without disrupting the keyboard',
      'Design multi-step forms with progress indicators for small screens',
    ],
  },
  {
    slug: 'mob-app-icon-splash',
    title: 'App Icons, Splash Screens & Assets',
    description:
      'First impressions matter. Learn how to configure app icons, splash screens, and adaptive icons for all screen densities and OS versions.',
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 20,
    learningObjectives: [
      'Generate app icons at all required resolutions with expo-image-picker and app.json',
      'Configure splash screens for iOS and Android with proper scaling',
      'Understand asset density: 1x, 2x, 3x, and @2x file naming',
      'Use adaptive icons for Android to support themed icons',
      'Optimize image assets for app size with WebP conversion',
    ],
  },
  {
    slug: 'mob-debugging-basics',
    title: 'Debugging Mobile Apps',
    description:
      'Mobile debugging is different from the web. Learn React Native DevTools, Flipper, crash reporting with Sentry, logging, and how to debug on physical devices.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use React Native DevTools for component inspection and network debugging',
      'Debug native crashes with device logs (Xcode Console, adb logcat)',
      'Set up Sentry for production crash reporting with source maps',
      'Add logging with react-native-logs and filter by severity',
      'Test on physical devices for accurate performance and behavior',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// MOBILE — INTERMEDIATE
// ═══════════════════════════════════════════════════════════════════════

const MOBILE_INTERMEDIATE: TopicConfig[] = [
  {
    slug: 'mob-mobile-performance',
    title: 'Mobile Performance Optimization',
    description:
      'Performance is critical on mobile. Learn the React Native renderer, Hermes engine, list virtualization, image optimization, and JS bundle optimization.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 40,
    learningObjectives: [
      'Profile React Native apps with the Hermes profiler and Flashlight',
      'Optimize FlatList with getItemLayout, keyExtractor, and windowSize',
      'Reduce JS bundle size with tree shaking and metro config',
      'Move heavy computations to native modules or React Native threads',
      'Measure app startup time and reduce it with deferred initialization',
    ],
  },
  {
    slug: 'mob-animations',
    title: 'Mobile Animations',
    description:
      'Animations make mobile apps feel premium. Learn React Native Animated, Reanimated 3, Gesture Handler, and how to achieve 60fps animations on the UI thread.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 40,
    learningObjectives: [
      'Build fluid animations with React Native Reanimated 3 running on the UI thread',
      'Combine gestures and animations with Gesture Handler integration',
      'Implement swipe-to-dismiss, drag-to-reorder, and pull-to-refresh',
      'Create shared element transitions between screens',
      'Optimize animations to avoid dropped frames with useAnimatedStyle',
    ],
  },
  {
    slug: 'mob-offline-first',
    title: 'Offline-First Architecture',
    description:
      'Mobile networks are unreliable. Build apps that work offline and sync when connected. Learn optimistic updates, conflict resolution, and background sync.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 40,
    learningObjectives: [
      'Design a local-first data architecture with WatermelonDB or Expo SQLite',
      'Implement optimistic updates for instant UI feedback',
      'Sync local changes to the server with conflict resolution strategies',
      'Queue mutations in background sync when offline',
      'Test offline behavior with airplane mode simulation',
    ],
  },
  {
    slug: 'mob-testing-mobile',
    title: 'Testing Mobile Apps',
    description:
      'Mobile testing requires multiple layers. Learn unit testing with Jest, component testing with RNTL, and end-to-end testing with Detox or Maestro.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 35,
    learningObjectives: [
      'Unit test utilities and hooks with Jest in a React Native project',
      'Test components with React Native Testing Library (RNTL)',
      'Mock native modules for testing camera, location, and AsyncStorage',
      'Write end-to-end tests with Maestro for critical user flows',
      'Run mobile tests in CI/CD with simulators on GitHub Actions',
    ],
  },
  {
    slug: 'mob-native-modules',
    title: 'Native Modules & Turbo Modules',
    description:
      'Access platform capabilities beyond the JS layer. Learn how to write native modules in Swift/Kotlin and integrate them with the new React Native Architecture.',
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 45,
    learningObjectives: [
      'Explain the React Native new architecture: JSI, Turbo Modules, Fabric',
      'Write a Turbo Module in Swift (iOS) and Kotlin (Android)',
      'Bridge native UI components to JavaScript with Fabric',
      'Use Codegen to auto-generate native bindings',
      'Debug cross-language data type mismatches between JS and native',
    ],
  },
  {
    slug: 'mob-app-store-deployment',
    title: 'App Store Deployment & CI/CD',
    description:
      'Getting your app to users is as important as building it. Learn signing, certificates, provisioning profiles, EAS Build, and automated App Store submissions.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 35,
    learningObjectives: [
      'Configure code signing certificates and provisioning profiles for iOS',
      'Set up EAS Build for cloud-based builds without local Xcode/Android Studio',
      'Automate App Store and Play Store submissions with EAS Submit',
      'Configure over-the-air updates with EAS Update for instant delivery',
      'Set up a CI/CD pipeline for automated testing and deployment',
    ],
  },
  {
    slug: 'mob-maps-location',
    title: 'Maps & Location Services',
    description:
      'Location-aware apps need maps. Learn react-native-maps, MapBox, geofencing, tracking user location, and building apps like Uber and Airbnb.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 35,
    learningObjectives: [
      'Display maps with react-native-maps or MapboxGL with custom markers',
      'Track user location in foreground and background with proper permissions',
      'Implement geofencing to trigger actions when entering/leaving an area',
      'Reverse geocode coordinates to human-readable addresses',
      'Optimize battery usage for continuous location tracking',
    ],
  },
  {
    slug: 'mob-in-app-purchases',
    title: 'In-App Purchases & Subscriptions',
    description:
      'Monetize your app with IAP. Learn react-native-purchases (RevenueCat), subscription management, receipt validation, and App Store/Play Store billing policies.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement consumable, non-consumable, and subscription purchases with RevenueCat',
      'Validate receipts server-side to prevent fraud',
      'Restore purchases and handle subscription status changes',
      'Navigate App Store and Play Store billing policies and review guidelines',
      'A/B test paywalls to optimize conversion rates',
    ],
  },
  {
    slug: 'mob-security-mobile',
    title: 'Mobile Security',
    description:
      'Mobile apps face unique security challenges. Learn secure storage, certificate pinning, jailbreak/root detection, obfuscation, and transport security.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 35,
    learningObjectives: [
      'Store tokens and secrets securely in the platform keychain',
      'Implement certificate pinning to prevent man-in-the-middle attacks',
      'Detect jailbroken (iOS) or rooted (Android) devices and respond appropriately',
      'Apply code obfuscation to protect intellectual property',
      'Enable App Transport Security (ATS) and Android Network Security Config',
    ],
  },
  {
    slug: 'mob-accessibility',
    title: 'Mobile Accessibility',
    description:
      'Build apps that everyone can use. Learn VoiceOver (iOS), TalkBack (Android), semantic accessibility props, and how to test mobile accessibility.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 30,
    learningObjectives: [
      'Add accessibility props: accessibilityLabel, accessibilityHint, accessibilityRole',
      'Test with VoiceOver on iOS and TalkBack on Android',
      'Ensure proper focus order and logical navigation for screen readers',
      'Support Dynamic Type (iOS) and font scaling (Android) for large text',
      'Audit accessibility with Accessibility Inspector and axe-mobile',
    ],
  },
  {
    slug: 'mob-analytics-monitoring',
    title: 'Mobile Analytics & Monitoring',
    description:
      'Understand how users use your app. Learn analytics integration, funnel analysis, crash monitoring, and performance monitoring in production.',
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 30,
    learningObjectives: [
      'Instrument app events with Segment, Mixpanel, or Amplitude',
      'Track screen views, user flows, and conversion funnels',
      'Monitor crashes and ANRs in production with Sentry or Firebase Crashlytics',
      'Set up performance monitoring for slow screens and API calls',
      'Analyze retention, DAU, and engagement metrics to inform decisions',
    ],
  },
  {
    slug: 'mob-universal-links',
    title: 'Universal Links & Deep Linking',
    description:
      'Connect your app to the web with Universal Links (iOS) and App Links (Android). Enable deep linking from emails, websites, and QR codes into specific app screens.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 30,
    learningObjectives: [
      'Configure Apple Associated Domains for Universal Links',
      'Set up Digital Asset Links for Android App Links',
      'Handle deep link navigation to specific screens on cold and warm start',
      'Test deep links across multiple entry points: email, Safari, QR codes',
      'Implement deferred deep links for post-install attribution',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// MOBILE — ADVANCED
// ═══════════════════════════════════════════════════════════════════════

const MOBILE_ADVANCED: TopicConfig[] = [
  {
    slug: 'mob-rn-new-architecture',
    title: 'React Native New Architecture',
    description:
      'Deep dive into the React Native new architecture. Learn JSI, the Fabric renderer, Turbo Modules, and how the new arch eliminates bridge bottlenecks.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 50,
    learningObjectives: [
      'Explain the old bridge architecture vs the new JSI-based architecture',
      'Build synchronous native modules with JSI',
      'Implement a Fabric native component with platform views',
      'Profile JSI performance improvements vs bridge calls',
      'Migrate a production app from the old architecture to the new one',
    ],
  },
  {
    slug: 'mob-ml-on-device',
    title: 'ML & AI on Device',
    description:
      'Run machine learning models directly on the device for privacy and low latency. Learn Core ML, TensorFlow Lite, and vision frameworks.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 50,
    learningObjectives: [
      'Run TensorFlow Lite models on Android with hardware acceleration',
      'Use Core ML for iOS with Vision framework for image recognition',
      'Implement real-time object detection in camera previews',
      'Optimize model size with quantization and pruning',
      'Compare on-device vs cloud inference for accuracy, latency, and privacy',
    ],
  },
  {
    slug: 'mob-real-time-collaboration',
    title: 'Real-Time & Collaborative Features',
    description:
      'Build real-time collaboration features like shared drawing, live cursors, and multiplayer games. Learn WebSockets on mobile and CRDT-based synchronization.',
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 45,
    learningObjectives: [
      'Manage WebSocket connections reliably across foreground/background lifecycle',
      'Implement presence indicators and live cursors for collaborative features',
      'Apply CRDTs for conflict-free real-time data synchronization',
      'Handle connection loss gracefully with automatic reconnection',
      'Optimize battery usage for persistent WebSocket connections',
    ],
  },
  {
    slug: 'mob-ar-vr',
    title: 'AR & Spatial Computing',
    description:
      'Augmented Reality is the next frontier. Learn ARKit (iOS) and ARCore (Android), plane detection, object anchoring, and the future of spatial computing.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 50,
    learningObjectives: [
      'Set up ARKit (iOS) and ARCore (Android) for augmented reality',
      'Detect planes, anchors, and feature points in the physical environment',
      'Place 3D objects in AR with realistic occlusion and shadows',
      'Implement image tracking for marker-based AR experiences',
      'Design UX for AR that feels natural and intuitive',
    ],
  },
  {
    slug: 'mob-monorepo-mobile',
    title: 'Mobile Monorepos & Code Sharing',
    description:
      'Share code between web and mobile in a monorepo. Learn Turborepo + Expo, shared design systems, universal components, and team-scale mobile development.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 40,
    learningObjectives: [
      'Set up a Turborepo monorepo with Expo and Next.js apps',
      'Share UI components and business logic between web and mobile',
      'Build a universal component library with platform-specific overrides',
      'Manage shared types, utilities, and API clients across platforms',
      'Configure CI/CD to test and deploy web and mobile from a single repo',
    ],
  },
  {
    slug: 'mob-app-clip-widget',
    title: 'App Clips, Widgets & Extensions',
    description:
      'Extend your app beyond its boundaries. Learn iOS App Clips, Widgets (WidgetKit), Today Extensions, Share Extensions, and Android Widgets.',
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 40,
    learningObjectives: [
      'Build an iOS App Clip for instant app experiences without full install',
      'Create a WidgetKit widget with timeline and SwiftUI views',
      'Implement a Share Extension to accept content from other apps',
      'Build an Android App Widget with RemoteViews',
      'Design seamless handoffs between extensions and the main app',
    ],
  },
  {
    slug: 'mob-performance-advanced',
    title: 'Advanced Mobile Performance',
    description:
      'Achieve Spotify and Airbnb-level performance. Learn the Hermes engine internals, Fabric rendering pipeline, startup time optimization, and measuring with Flashlight.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 50,
    learningObjectives: [
      "Analyze the Hermes JS engine's bytecode compilation and execution",
      'Optimize app startup time to under 500ms with deferred loading',
      'Profile the Fabric rendering pipeline to eliminate layout jank',
      'Use RAM bundles to load only the code needed at startup',
      'Establish performance regression detection in CI with Flashlight',
    ],
  },
  {
    slug: 'mob-cross-platform-architecture',
    title: 'Cross-Platform Architecture Design',
    description:
      'Design apps that run everywhere: iOS, Android, web, and desktop. Learn abstraction layers, platform divergence management, and universal architecture patterns.',
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 45,
    learningObjectives: [
      'Design an abstraction layer that isolates platform-specific implementations',
      'Manage platform divergence with feature flags and platform files',
      'Share 80%+ of code while maintaining platform-native UX',
      'Build a cross-platform design system with Tamagui or Nativewind',
      'Measure and optimize shared code ratio vs platform-specific overhead',
    ],
  },
  {
    slug: 'mob-enterprise-mobile',
    title: 'Enterprise Mobile Development',
    description:
      'Mobile apps in enterprise environments have unique requirements. Learn MDM, SSO, enterprise distributions, secure containerization, and compliance.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 40,
    learningObjectives: [
      'Integrate enterprise SSO with SAML 2.0 or OIDC authentication',
      'Support MDM policies for remote wipe and configuration management',
      'Distribute apps internally via Apple Business Manager or Google Managed Play',
      'Implement app-level VPN and data containerization policies',
      'Meet SOC 2 and HIPAA compliance requirements for mobile apps',
    ],
  },
  {
    slug: 'mob-app-store-optimization',
    title: 'App Store Optimization & Growth',
    description:
      'Build a great app and get discovered. Learn ASO, keyword strategy, screenshots, A/B testing store listings, and mobile growth engineering.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply App Store Optimization (ASO) techniques for better discoverability',
      'A/B test app icons, screenshots, and descriptions with App Store Connect',
      'Implement referral programs and viral loops within the app',
      'Analyze user acquisition funnels with attribution tools (AppsFlyer, Adjust)',
      'Optimize App Store ratings with smart review request timing',
    ],
  },
  {
    slug: 'mob-mobile-architecture',
    title: 'Mobile Architecture Patterns',
    description:
      'Architect mobile apps that scale with your team. Learn MVVM, MVI, Clean Architecture, and the Composable Architecture pattern for React Native.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 50,
    learningObjectives: [
      'Implement MVVM with React Native and observable state management',
      'Apply Clean Architecture to separate UI, domain, and data layers',
      'Use the Model-View-Intent (MVI) pattern for unidirectional data flow',
      'Design a testable architecture with dependency injection',
      'Migrate a spaghetti codebase to a clean architecture incrementally',
    ],
  },
  {
    slug: 'mob-case-study',
    title: 'Mobile Architecture Case Study',
    description:
      'Design a full-featured mobile app architecture from scratch. Synthesize performance, security, offline support, and scalability into a production-ready design.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 50,
    learningObjectives: [
      'Design a ride-sharing app architecture handling real-time location at scale',
      'Define offline strategy, sync protocol, and conflict resolution approach',
      'Plan performance targets: cold start, rendering, and network P99 latency',
      'Document the architecture with platform-specific trade-offs',
      'Present the design to a simulated team and defend architectural choices',
    ],
  },
];

export const MOBILE_TOPICS: TopicConfig[] = [
  ...MOBILE_BEGINNER,
  ...MOBILE_INTERMEDIATE,
  ...MOBILE_ADVANCED,
];
