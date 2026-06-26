import type { TopicConfig } from './topics.config';

export const REACT_NATIVE_TOPICS: TopicConfig[] = [
  {
    slug: 'rn-fundamentals',
    title: 'React Native Fundamentals',
    description:
      'Build mobile apps with React Native — core components, styles, and the bridge architecture.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up React Native CLI and Expo development environments',
      'Use core components: View, Text, Image, ScrollView, FlatList',
      'Apply StyleSheet for React Native styles (Flexbox-based)',
      'Handle touch events with TouchableOpacity and Pressable',
      'Understand the JavaScript bridge architecture',
    ],
  },
  {
    slug: 'rn-navigation',
    title: 'Navigation with React Navigation',
    description:
      'Implement stack, tab, drawer, and modal navigation with React Navigation.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up React Navigation with native stack and tab navigators',
      'Pass params between screens type-safely',
      'Implement tab bar navigation with icons',
      'Build a drawer navigation for side menus',
      'Handle deep links and universal links',
    ],
  },
  {
    slug: 'rn-expo',
    title: 'Expo & EAS',
    description:
      'Use Expo for rapid development — managed workflow, EAS Build, EAS Submit, and OTA updates.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up Expo with Expo Go and development builds',
      'Use Expo SDK modules (camera, location, notifications)',
      'Configure EAS Build for iOS and Android',
      'Submit to App Store and Google Play with EAS Submit',
      'Deploy OTA updates with EAS Update',
    ],
  },
  {
    slug: 'rn-state-management',
    title: 'State Management in React Native',
    description:
      'Manage state in React Native apps with Zustand, Redux Toolkit, and React Query.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use Zustand for global state in React Native',
      'Apply Redux Toolkit with React Native',
      'Fetch and cache server state with React Query (TanStack)',
      'Persist state with AsyncStorage or MMKV',
      'Handle offline state with react-query persistence',
    ],
  },
  {
    slug: 'rn-new-architecture',
    title: 'React Native New Architecture',
    description:
      'Understand and migrate to the React Native New Architecture — TurboModules, Fabric, and JSI.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the old vs new React Native architecture',
      "Understand JSI (JavaScript Interface) and why it's faster",
      'Use TurboModules for synchronous native calls',
      'Apply the Fabric renderer for improved UI performance',
      'Migrate an existing RN app to the New Architecture',
    ],
  },
  {
    slug: 'rn-native-modules',
    title: 'Native Modules & Bridging',
    description:
      'Write native iOS/Android modules and bridge them to JavaScript for hardware access.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 35,
    learningObjectives: [
      'Create a native module in Swift (iOS)',
      'Create a native module in Kotlin (Android)',
      'Expose native functionality as JavaScript APIs',
      'Use callbacks, promises, and event emitters in native modules',
      'Publish a React Native library to npm',
    ],
  },
  {
    slug: 'rn-performance',
    title: 'React Native Performance',
    description:
      'Optimize React Native apps for speed — Hermes engine, Reanimated, and render optimization.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Enable and understand the Hermes JS engine',
      'Use React Native Reanimated for 60fps animations',
      'Apply FlatList and SectionList optimizations',
      'Use FlashList for ultra-fast list rendering',
      'Profile JS and native thread performance with Flipper',
    ],
  },
  {
    slug: 'rn-testing',
    title: 'Testing React Native Apps',
    description:
      'Write unit, component, and E2E tests for React Native apps with Jest, RNTL, and Detox.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Test React Native components with React Native Testing Library',
      'Mock native modules in Jest tests',
      'Write E2E tests with Detox for critical user flows',
      'Set up Maestro for lightweight E2E testing',
      'Run tests on physical devices with AWS Device Farm',
    ],
  },
  {
    slug: 'rn-security',
    title: 'React Native App Security',
    description:
      'Secure React Native apps — certificate pinning, keychain storage, obfuscation, and secure storage.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Store sensitive data in iOS Keychain and Android Keystore',
      'Implement certificate pinning for API security',
      'Obfuscate JavaScript bundles to prevent reverse engineering',
      'Apply root/jailbreak detection',
      'Implement biometric authentication (Face ID, fingerprint)',
    ],
  },
  {
    slug: 'rn-ci-cd',
    title: 'React Native CI/CD Pipeline',
    description:
      'Automate React Native builds, testing, and distribution with GitHub Actions and fastlane.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up GitHub Actions for React Native CI',
      'Configure fastlane for iOS and Android builds',
      'Automate App Store and Play Store submissions',
      'Implement automated testing in CI',
      'Manage code signing and certificates in CI',
    ],
  },
  {
    slug: 'rn-monorepo',
    title: 'React Native in a Monorepo',
    description:
      'Structure React Native apps in a monorepo with shared code between web and mobile.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up React Native in a Turborepo monorepo',
      'Share TypeScript types and utilities with web apps',
      'Configure Metro bundler for monorepo workspace resolution',
      'Share React components with react-native-web',
      'Manage platform-specific code with .native.ts files',
    ],
  },
  {
    slug: 'rn-gestures-worklets',
    title: 'Gestures & Worklets on the UI Thread',
    description:
      'Build interruptible, 60fps gesture interactions with Gesture Handler and Reanimated worklets that run entirely on the UI thread.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Compose pan, pinch, and simultaneous gestures with the Gesture Handler v2 API',
      'Explain how Reanimated worklets execute on the UI thread to avoid bridge round-trips',
      'Drive shared values with useAnimatedStyle and physics-based withSpring/withDecay',
      'Marshal data across threads safely with runOnJS and runOnUI, avoiding stale closures',
      'Diagnose dropped-frame and JS-thread-blocking failure modes with the Reanimated performance monitor',
    ],
  },
  {
    slug: 'rn-offline-sync',
    title: 'Offline-First Data Sync',
    description:
      'Design a local-first React Native data layer that queues mutations offline and reconciles with the server, handling conflicts and network transitions.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 32,
    learningObjectives: [
      'Persist a normalized local store with WatermelonDB or MMKV-backed caches',
      'Queue and replay write mutations with TanStack Query offline mutation persistence',
      'Implement last-write-wins and CRDT-based conflict resolution and compare their trade-offs',
      "Detect connectivity transitions with NetInfo and trigger background sync on reconnect",
      'Reproduce and handle partial-sync failure modes such as duplicate replays and orphaned records',
    ],
  },
];
