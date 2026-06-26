import type { TopicConfig } from './topics.config';

export const MOBILE_CI_CD_TOPICS: TopicConfig[] = [
  {
    slug: 'mcd-code-signing',
    title: 'iOS & Android Code Signing',
    description:
      'Master iOS certificates, provisioning profiles, and Android keystore management for secure app distribution.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Understand iOS signing: certificates, provisioning profiles, app IDs',
      'Create and manage iOS certificates in Xcode and App Store Connect',
      'Generate and manage Android keystore files securely',
      'Configure code signing for debug and release builds',
      'Rotate expired certificates without breaking CI',
    ],
  },
  {
    slug: 'mcd-fastlane-basics',
    title: 'Fastlane for Mobile Automation',
    description:
      'Automate iOS and Android builds, testing, and distribution with Fastlane.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up Fastlane with a Fastfile and lanes',
      'Use gym for iOS builds and gradle for Android builds',
      'Distribute to TestFlight with deliver',
      'Distribute to Firebase App Distribution',
      'Use Fastlane supply for Google Play submissions',
    ],
  },
  {
    slug: 'mcd-github-actions',
    title: 'GitHub Actions for Mobile CI',
    description:
      'Build iOS and Android apps in GitHub Actions — managing credentials, build agents, and caching.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up GitHub Actions workflow for Android builds',
      'Configure GitHub Actions for iOS builds on macOS runners',
      'Cache Gradle dependencies and CocoaPods for faster builds',
      'Store signing credentials in GitHub Secrets',
      'Trigger builds on PR and push events',
    ],
  },
  {
    slug: 'mcd-testflight-play',
    title: 'App Store & Play Store Distribution',
    description:
      'Distribute beta and production builds to TestFlight and Google Play using automated pipelines.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up TestFlight for internal and external beta testing',
      'Configure Google Play Internal Testing and beta tracks',
      'Automate version bumping and changelog generation',
      'Submit to App Store Connect with App Store Connect API',
      'Use Google Play API for automated releases',
    ],
  },
  {
    slug: 'mcd-firebase-distribution',
    title: 'Firebase App Distribution',
    description:
      'Distribute test builds to QA teams and stakeholders with Firebase App Distribution.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 20,
    learningObjectives: [
      'Set up Firebase App Distribution for iOS and Android',
      'Automate distribution with the Firebase CLI',
      'Manage tester groups and release notes',
      'Integrate Firebase Distribution in CI/CD pipelines',
      'Track crash rates after new distribution with Crashlytics',
    ],
  },
  {
    slug: 'mcd-ota-updates',
    title: 'OTA (Over-the-Air) Updates',
    description:
      'Deploy JavaScript bundle updates instantly with Expo EAS Update, CodePush, and Capgo.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement EAS Update for Expo apps',
      'Use CodePush for React Native apps',
      'Apply Capgo for Capacitor apps',
      'Design OTA update rollout strategies (percentage rollouts)',
      'Handle OTA update failures with rollback',
    ],
  },
  {
    slug: 'mcd-automated-testing-ci',
    title: 'Automated Testing in Mobile CI',
    description:
      'Run unit, UI, and E2E tests in CI pipelines for both iOS and Android.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Run Android unit and instrumented tests in GitHub Actions',
      'Run iOS unit tests with xcodebuild on CI',
      'Use Firebase Test Lab for device farm testing',
      'Use BrowserStack Automate for E2E test execution',
      'Fail builds on test failures and report results',
    ],
  },
  {
    slug: 'mcd-feature-flags',
    title: 'Feature Flags for Mobile',
    description:
      'Use feature flags to decouple deployments from releases — gradual rollouts and remote configuration.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement feature flags with Firebase Remote Config',
      'Use LaunchDarkly or Unleash for advanced flag management',
      'Apply A/B testing with flag variants',
      'Design gradual rollouts with percentage-based flags',
      'Manage technical debt from stale feature flags',
    ],
  },
  {
    slug: 'mcd-monitoring-production',
    title: 'Monitoring & Crash Reporting',
    description:
      'Monitor mobile app health in production with crash reporting, analytics, and performance monitoring.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up Firebase Crashlytics for crash reporting',
      'Configure Sentry for React Native error tracking',
      'Monitor app performance with Firebase Performance Monitoring',
      'Track business metrics with Firebase Analytics or Amplitude',
      'Create alerting for crash rate spikes after releases',
    ],
  },
  {
    slug: 'mcd-release-management',
    title: 'Mobile Release Management',
    description:
      'Manage complex mobile release cycles — release trains, phased rollouts, and expedited patches.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement a release train model for regular cadence',
      'Use phased rollouts on Google Play and App Store',
      'Manage hotfixes and expedited store reviews',
      'Apply semantic versioning for mobile apps',
      'Coordinate mobile releases with backend API versioning',
    ],
  },
  {
    slug: 'mcd-managed-ci-platforms',
    title: 'Managed Mobile CI Platforms',
    description:
      'Compare hosted mobile CI services like Bitrise, Xcode Cloud, and Expo EAS Build against self-hosted macOS runners on cost, throughput, and maintenance.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Map the trade-offs between Bitrise, Xcode Cloud, EAS Build, and self-hosted macOS runners on cost, concurrency, and OS-image lock-in',
      "Provision macOS hardware (Mac mini fleets, MacStadium) and explain Apple's per-device virtualization licensing limits",
      'Configure ephemeral vs. persistent build agents and reason about cache warmth versus state-leakage failure modes',
      'Tune build-queue concurrency and runner pools to bound p95 pipeline latency under bursty PR load',
      'Migrate a workflow off a managed platform by externalizing signing, caching, and secrets to avoid vendor lock-in',
    ],
  },
  {
    slug: 'mcd-fastlane-match-secrets',
    title: 'Signing Secrets at Scale with Fastlane Match',
    description:
      'Use Fastlane match to store iOS certificates and provisioning profiles in an encrypted git or cloud-storage repo, enabling reproducible signing across a CI fleet.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain how match centralizes certificates and profiles in an encrypted git, S3, or Google Cloud Storage backend with a shared passphrase',
      'Compare match (shared certificates) against App Store Connect API cloud-managed signing on revocation blast radius and team scaling',
      'Inject the match decryption passphrase and App Store Connect API key into CI without leaking them in logs or build artifacts',
      'Diagnose signing failures from certificate-limit exhaustion, profile drift, and concurrent match nuke operations',
      'Design a credential-rotation and least-privilege key-scoping strategy that rotates leaked secrets without breaking running pipelines',
    ],
  },
  {
    slug: 'mcd-build-time-optimization',
    title: 'Mobile Build-Time Optimization',
    description:
      'Profile and shrink iOS and Android build times in CI using remote caching, module-level incremental compilation, and parallelization.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Profile Gradle builds with build scans and Xcode builds with build-timing reports to locate critical-path bottlenecks',
      'Configure Gradle remote build cache and configuration cache, and reason about cache-key correctness versus stale-artifact risk',
      'Apply module decomposition and parallel task execution to exploit multi-core runners while avoiding task-dependency races',
      'Speed iOS builds with precompiled CocoaPods/Carthage binaries, derived-data caching, and incremental Swift compilation trade-offs',
      'Quantify the cost-versus-speed trade-off of larger runners, sharded test matrices, and cache hit-rate targets for a CI budget',
    ],
  },
];
