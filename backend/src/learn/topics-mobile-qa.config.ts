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
  {
    slug: 'mqa-security-testing',
    title: 'Mobile Security & Privacy Testing',
    description:
      'Validate mobile app security — insecure storage, TLS pinning bypass, and permission abuse against the OWASP MASVS standard.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Inspect on-device data at rest for secrets leaked in SharedPreferences, NSUserDefaults, and SQLite',
      'Bypass certificate pinning with Frida and objection to verify pinning is correctly enforced',
      'Audit runtime permission requests and detect over-broad scopes that violate least privilege',
      'Run static and dynamic analysis with MobSF and map findings to OWASP MASVS controls',
      'Detect insecure inter-process communication via exported Android components and iOS URL scheme handlers',
    ],
  },
  {
    slug: 'mqa-deeplink-state-testing',
    title: 'Deep Link & App State Testing',
    description:
      'Test deep links, universal links, and app-state transitions including process death, configuration changes, and cold-start restoration.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Trigger Android App Links and iOS Universal Links via adb and xcrun to verify routing and association files',
      'Reproduce process death with the "Don\'t keep activities" setting and validate saved-instance-state restoration',
      'Verify state survival across configuration changes such as rotation, locale, and dark-mode switches',
      'Test foreground, background, and warm/cold-start transitions for data consistency and re-authentication',
      'Diagnose navigation back-stack corruption when entering the app from a deep link versus the launcher',
    ],
  },
  {
    slug: 'mqa-crash-observability',
    title: 'Crash Reporting & Mobile Observability',
    description:
      'Instrument and triage production mobile failures using crash reporters, symbolication, and release-health metrics.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Integrate Firebase Crashlytics or Sentry to capture native crashes, ANRs, and unhandled exceptions',
      'Symbolicate stack traces by uploading dSYM and ProGuard/R8 mapping files for readable reports',
      'Define and monitor release-health metrics such as crash-free sessions and crash-free users per build',
      'Correlate crashes with breadcrumbs, device attributes, and OS versions to isolate root cause',
      'Gate staged rollouts on crash-rate thresholds and trigger automated halt or rollback on regression',
    ],
  },
];
