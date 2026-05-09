import type { TopicConfig } from './topics.config';

export const MOBILE_QA_TOPICS: TopicConfig[] = [
  {
    slug: 'mqa-fundamentals',
    title: 'Mobile Testing Fundamentals',
    description:
      'Understand the unique challenges of mobile testing — device fragmentation, OS versions, and mobile-specific test types.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Identify mobile testing challenges: device fragmentation, OS diversity',
      'Distinguish native, hybrid, and web app testing approaches',
      'Define mobile-specific test types: installation, upgrade, device compatibility',
      'Understand mobile gestures and how to test them',
      'Plan device coverage strategy across OS versions',
    ],
  },
  {
    slug: 'mqa-android-testing',
    title: 'Android Testing',
    description:
      'Test Android apps with Android Espresso, UIAutomator, and the Android testing stack.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write Espresso UI tests for Android activities',
      'Apply UIAutomator for system-level interactions',
      'Run tests on Android emulators and physical devices',
      'Use Android Debug Bridge (adb) for device control',
      'Capture logs with adb logcat during test execution',
    ],
  },
  {
    slug: 'mqa-ios-testing',
    title: 'iOS Testing',
    description:
      "Test iOS apps with XCTest and XCUITest — Apple's built-in testing frameworks.",
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write XCTest unit tests for iOS logic',
      'Create XCUITest UI automation tests',
      'Use the Xcode test recorder for test creation',
      'Run tests on simulators and physical devices',
      'Capture network traffic on iOS with Charles Proxy',
    ],
  },
  {
    slug: 'mqa-appium',
    title: 'Appium Cross-Platform Mobile Testing',
    description:
      'Write cross-platform mobile automation tests with Appium for both iOS and Android.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Configure Appium capabilities for Android and iOS',
      'Apply mobile-specific locators: accessibility ID, UiAutomator, class chain',
      'Handle device rotation, background, and push notifications',
      'Apply implicit and explicit waits for mobile element synchronization',
      'Structure mobile tests with Page Object Model',
    ],
  },
  {
    slug: 'mqa-device-farms',
    title: 'Cloud Device Farms',
    description:
      'Scale mobile testing across real devices with Firebase Test Lab, BrowserStack, and Sauce Labs.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Run tests on Firebase Test Lab with Robo test and instrumented tests',
      'Execute Appium tests on BrowserStack real devices',
      'Configure device selection strategies for maximum coverage',
      'Analyze test results from cloud device farm runs',
      'Integrate device farm execution in CI/CD pipelines',
    ],
  },
  {
    slug: 'mqa-performance-mobile',
    title: 'Mobile Performance Testing',
    description:
      'Test mobile app performance — startup time, frame rates, memory, and battery usage.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Measure app startup time (cold start, warm start)',
      'Profile frame rendering with Android Profiler and Instruments',
      'Monitor memory usage to detect leaks on mobile',
      'Test battery consumption with battery historian',
      'Measure network performance under different network conditions',
    ],
  },
  {
    slug: 'mqa-accessibility-mobile',
    title: 'Mobile Accessibility Testing',
    description:
      'Test mobile apps for accessibility — VoiceOver, TalkBack, and WCAG mobile guidelines.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 20,
    learningObjectives: [
      'Test with VoiceOver on iOS for screen reader accessibility',
      'Test with TalkBack on Android for screen reader support',
      'Verify touch target sizes (minimum 44×44pt / 48×48dp)',
      'Check color contrast ratios in mobile UI',
      'Apply Apple and Google accessibility guidelines',
    ],
  },
  {
    slug: 'mqa-network-conditions',
    title: 'Network Condition Testing',
    description:
      'Test mobile apps under degraded network conditions — 2G, 3G, offline, and high latency.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 20,
    learningObjectives: [
      'Simulate network conditions with Android Network Profiler',
      'Use Charles Proxy to throttle network speed',
      'Test offline mode and data sync on reconnection',
      'Test app behavior with intermittent connectivity',
      'Validate graceful degradation under poor network conditions',
    ],
  },
  {
    slug: 'mqa-beta-distribution',
    title: 'Beta Testing & Distribution',
    description:
      'Manage beta testing programs with TestFlight and Firebase App Distribution.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 20,
    learningObjectives: [
      'Distribute beta builds with TestFlight for iOS',
      'Use Firebase App Distribution for cross-platform beta testing',
      'Set up feedback collection from beta testers',
      'Manage beta tester groups and staged rollouts',
      'Analyze beta feedback to prioritize bug fixes',
    ],
  },
  {
    slug: 'mqa-ci-mobile',
    title: 'Mobile CI/CD for QA',
    description:
      'Integrate mobile testing in CI/CD with Fastlane, Bitrise, and GitHub Actions.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure Fastlane for automated build and test workflows',
      'Run mobile tests in Bitrise or GitHub Actions CI',
      'Automate TestFlight/Play Store distribution from CI',
      'Set up flakiness detection for mobile test suites',
      'Implement parallel test sharding for faster mobile CI',
    ],
  },
];
