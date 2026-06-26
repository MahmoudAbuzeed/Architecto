import type { TopicConfig } from './topics.config';

export const MOBILE_ARCHITECTURE_TOPICS: TopicConfig[] = [
  {
    slug: 'ma-mvvm',
    title: 'MVVM Architecture Pattern',
    description:
      'Implement the Model-View-ViewModel pattern for testable, maintainable mobile apps.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the MVVM layers: Model, View, ViewModel',
      'Use ViewModel for business logic and state on Android',
      'Bind ViewModel state to UI with StateFlow/LiveData',
      'Test ViewModels in isolation without UI',
      'Apply MVVM in both Android (Jetpack) and iOS (Combine)',
    ],
  },
  {
    slug: 'ma-clean-architecture',
    title: 'Clean Architecture for Mobile',
    description:
      'Structure mobile apps with Clean Architecture — separating data, domain, and presentation layers.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      "Explain Clean Architecture's dependency rule for mobile",
      'Define Use Cases / Interactors for business logic',
      'Implement Repository interface in the domain layer',
      'Provide concrete Repository implementations in the data layer',
      'Connect Clean Architecture to MVVM presentation layer',
    ],
  },
  {
    slug: 'ma-dependency-injection',
    title: 'Dependency Injection in Mobile',
    description:
      'Use DI containers (Hilt, Koin, Swinject) to manage dependencies and improve testability.',
    level: 'INTERMEDIATE',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply constructor injection for testable classes',
      'Set up Hilt for Android dependency injection',
      'Configure Koin for KMP or Android DI',
      'Use Swinject for iOS dependency injection',
      'Test classes with injected mock dependencies',
    ],
  },
  {
    slug: 'ma-modular-architecture',
    title: 'Modular App Architecture',
    description:
      'Split large mobile apps into feature modules for faster builds, team isolation, and dynamic delivery.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define a modular architecture with :app, :core, :feature modules',
      'Apply the "core library" pattern for shared utilities',
      'Use dynamic feature modules for on-demand delivery (Android)',
      'Manage navigation between feature modules',
      'Measure and improve modular build times',
    ],
  },
  {
    slug: 'ma-mvi',
    title: 'MVI: Model-View-Intent',
    description:
      'Implement unidirectional data flow with MVI for predictable, debuggable state management.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the MVI cycle: Intent → State → View',
      'Implement MVI with sealed class states and events',
      'Handle side effects (navigation, toasts) in MVI',
      'Apply MVI in Android with Orbit or MVIKotlin',
      'Test MVI state machines thoroughly',
    ],
  },
  {
    slug: 'ma-offline-first',
    title: 'Offline-First Mobile Architecture',
    description:
      'Design mobile apps that work reliably without internet — local-first with sync when online.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design a local-first data model with conflict resolution',
      'Implement optimistic UI updates with rollback',
      'Sync local changes to server when connectivity returns',
      'Handle sync conflicts with timestamps or CRDTs',
      'Test offline scenarios on Android and iOS',
    ],
  },
  {
    slug: 'ma-repository-pattern',
    title: 'Repository & Data Layer Patterns',
    description:
      'Implement the Repository pattern to abstract data sources — remote, local, and in-memory.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Define a Repository interface in the domain layer',
      'Implement a remote data source (Retrofit, Ktor)',
      'Implement a local data source (Room, SQLDelight)',
      'Combine remote and local sources with an offline-first strategy',
      'Test repositories with mock data sources',
    ],
  },
  {
    slug: 'ma-navigation-architecture',
    title: 'Navigation Architecture',
    description:
      'Design scalable navigation for complex apps — deep linking, shared element transitions, and nested graphs.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design a navigation graph for a complex multi-flow app',
      'Implement deep linking with Navigation Compose',
      'Pass arguments type-safely with Safe Args or Compose destinations',
      'Handle back stack management for complex flows',
      'Implement shared element transitions with Compose',
    ],
  },
  {
    slug: 'ma-scalable-architecture',
    title: 'Scaling Mobile Architecture',
    description:
      'Evolve a mobile codebase from a simple app to a platform used by multiple teams.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply the strangler fig pattern to incrementally modernize architecture',
      'Implement a plugin architecture for third-party extensions',
      'Create a feature flag system for safe rollouts',
      'Enforce architecture rules with ArchUnit or Danger',
      'Document architecture decisions with ADRs',
    ],
  },
  {
    slug: 'ma-kmp-shared-core',
    title: 'Kotlin Multiplatform Shared Core',
    description:
      'Architect a shared business-logic core with Kotlin Multiplatform, exposing it to native Android and iOS UIs via expect/actual and platform interop.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Partition code into commonMain shared logic and platform-specific actual implementations',
      'Bridge KMP coroutines and Flow to Swift via SKIE or suspend wrappers',
      'Configure CocoaPods or XCFramework packaging for the iOS consumer',
      'Resolve platform APIs (storage, networking) through expect/actual declarations',
      'Evaluate trade-offs of KMP versus full-native or Flutter for a given team',
    ],
  },
  {
    slug: 'ma-startup-performance',
    title: 'App Startup & Launch Performance',
    description:
      'Diagnose and optimize cold, warm, and hot start latency by deferring initialization, controlling the dependency graph, and measuring time-to-first-frame.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Distinguish cold, warm, and hot starts and their measurement on Android and iOS',
      'Defer non-critical work using Android App Startup, lazy DI, and background dispatch',
      'Profile launch traces with Macrobenchmark, Perfetto, or Instruments Time Profiler',
      'Apply Baseline Profiles and dex layout to reduce JIT and class-load cost',
      'Set and monitor startup SLOs to catch regressions in CI and production',
    ],
  },
  {
    slug: 'ma-networking-resilience',
    title: 'Resilient Networking Layer',
    description:
      'Build a fault-tolerant network layer with retries, exponential backoff, circuit breakers, request coalescing, and disciplined timeout and cancellation handling.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement exponential backoff with jitter to avoid retry thundering herds',
      'Add a circuit breaker to fail fast when an endpoint is degraded',
      'Coalesce and deduplicate concurrent identical requests in flight',
      'Configure connection, read, and call timeouts with structured cancellation',
      'Layer interceptors for auth-token refresh, logging, and offline detection',
    ],
  },
  {
    slug: 'ma-secure-storage',
    title: 'Secure Storage & Key Management',
    description:
      'Protect secrets and tokens on-device using the platform Keychain and Keystore, hardware-backed keys, and biometric gating against rooted or jailbroken threats.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Store credentials in iOS Keychain and Android Keystore with appropriate access controls',
      'Generate hardware-backed keys via the Secure Enclave or StrongBox',
      'Gate sensitive operations behind biometric authentication with key invalidation',
      'Assess threats from rooted, jailbroken, and reverse-engineered builds',
      'Mitigate token theft with short-lived tokens, attestation, and certificate pinning',
    ],
  },
];
