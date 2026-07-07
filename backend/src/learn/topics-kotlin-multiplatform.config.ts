import type { TopicConfig } from './topics.config';

export const KOTLIN_MULTIPLATFORM_TOPICS: TopicConfig[] = [
  {
    slug: 'kmp-intro',
    title: 'KMP: Introduction & Architecture',
    description:
      'Understand Kotlin Multiplatform — what it shares, what stays native, and how it compares to Flutter/RN.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the KMP philosophy: share business logic, native UI',
      'Compare KMP with Flutter and React Native approaches',
      'Set up a KMP project with Android, iOS, and shared modules',
      'Understand the expect/actual mechanism',
      'Identify what to share: data, network, business logic',
    ],
  },
  {
    slug: 'kmp-expect-actual',
    title: 'Expect/Actual Mechanism',
    description:
      'Use expect/actual declarations to write platform-specific implementations for shared interfaces.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write expect declarations in the commonMain module',
      'Provide actual implementations for Android and iOS',
      'Use actual for platform APIs: Date, File, UUID',
      'Apply expect/actual for platform-specific network clients',
      'Test expect/actual code across platforms',
    ],
  },
  {
    slug: 'kmp-ktor',
    title: 'Networking with Ktor Client',
    description:
      'Build type-safe, cross-platform HTTP clients with Ktor for shared networking in KMP.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure Ktor Client in commonMain',
      'Make HTTP requests with Ktor (GET, POST, etc.)',
      'Serialize JSON with kotlinx.serialization',
      'Handle errors and timeouts in Ktor',
      'Test Ktor client code with mock engines',
    ],
  },
  {
    slug: 'kmp-sqldelight',
    title: 'Local Storage with SQLDelight',
    description:
      'Persist data across platforms with SQLDelight — shared SQL schemas and type-safe queries.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define SQL schemas shared across platforms with SQLDelight',
      'Generate type-safe Kotlin queries from SQL',
      'Run SQLDelight on Android (SQLite) and iOS (SQLite)',
      'Implement reactive queries with coroutines Flow',
      'Migrate SQLDelight schemas',
    ],
  },
  {
    slug: 'kmp-coroutines',
    title: 'Kotlin Coroutines in KMP',
    description:
      'Use Kotlin Coroutines and Flow for async operations in shared KMP business logic.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use suspend functions in commonMain shared code',
      'Apply Flow for reactive data streams in KMP',
      'Handle coroutine cancellation and error handling',
      'Use viewModelScope on Android and CoroutineScope on iOS',
      'Expose coroutines to iOS using SKIE or KMP-NativeCoroutines',
    ],
  },
  {
    slug: 'kmp-ios-integration',
    title: 'Integrating KMP in iOS Apps',
    description:
      'Use the shared KMP framework in Swift — CocoaPods, SPM, and calling Kotlin from Swift.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Integrate KMP framework via CocoaPods or SPM',
      'Call Kotlin classes and functions from Swift',
      'Handle Kotlin sealed classes and enums in Swift',
      'Use SKIE for better Swift interop (async, sealed classes)',
      'Debug KMP code on iOS with lldb',
    ],
  },
  {
    slug: 'kmp-compose-multiplatform',
    title: 'Compose Multiplatform',
    description:
      'Share UI across Android, iOS, desktop, and web with Compose Multiplatform.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 35,
    learningObjectives: [
      'Set up Compose Multiplatform for Android and iOS',
      'Share Composable functions across platforms',
      'Handle platform-specific UI with expect/actual in Compose',
      'Build navigation with Voyager or Decompose for CMP',
      'Understand the current state and limitations of CMP',
    ],
  },
  {
    slug: 'kmp-architecture',
    title: 'KMP Architecture Patterns',
    description:
      'Structure KMP projects with Clean Architecture, MVI, and dependency injection.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply Clean Architecture in a KMP shared module',
      'Implement MVI (Model-View-Intent) with Kotlin',
      'Use Koin for dependency injection in KMP',
      'Organize a large KMP project into feature modules',
      'Share ViewModels between Android and iOS',
    ],
  },
  {
    slug: 'kmp-testing',
    title: 'Testing KMP Code',
    description: 'Write and run tests for shared KMP code across all targets.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write unit tests in commonTest',
      'Use kotlin.test for platform-agnostic assertions',
      'Mock dependencies with MockK in KMP',
      'Run tests on Android with Robolectric',
      'Run tests on iOS simulator with Kotlin/Native tests',
    ],
  },
  {
    slug: 'kmp-production',
    title: 'KMP in Production',
    description:
      'Lessons from shipping KMP in production — challenges, solutions, and team organization.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Manage binary size overhead from KMP shared code',
      'Handle KMP Xcode build performance',
      'Set up CI/CD for KMP apps (Android + iOS)',
      'Organize teams for shared KMP code ownership',
      'Evaluate KMP ROI and long-term maintenance',
    ],
  },
  {
    slug: 'kmp-native-memory',
    title: 'Kotlin/Native Memory Management',
    description:
      'Understand the Kotlin/Native memory model and garbage collector that backs KMP on iOS, and how object freezing was replaced by the new concurrent GC.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Contrast the legacy frozen-object model with the new memory manager and its tracing GC',
      'Diagnose InvalidMutabilityException and FreezingException failures from the legacy model',
      'Tune the Kotlin/Native GC via gc.targetUtilization and runtime GC scheduling flags',
      'Detect and break retain cycles spanning Kotlin objects and Swift ARC references',
      'Profile native heap usage and GC pauses with Xcode Instruments on iOS',
    ],
  },
  {
    slug: 'kmp-gradle-build',
    title: 'Gradle Build Configuration for KMP',
    description:
      'Configure the Kotlin Multiplatform Gradle plugin — target hierarchy, source sets, and the cinterop tool for binding native C/Objective-C libraries.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Declare targets and the default hierarchy template to wire intermediate source sets',
      'Resolve commonMain/iosMain/androidMain dependency scoping and platform-specific artifacts',
      'Generate Objective-C and C bindings with the cinterop tool and .def files',
      'Configure XCFramework output and the embedAndSignAppleFrameworkForXcode task',
      'Speed up builds with Gradle configuration cache and Kotlin/Native compiler caches',
    ],
  },
  {
    slug: 'kmp-wasm-js-target',
    title: 'Targeting Web with Wasm and JS',
    description:
      'Extend a KMP project to the browser using the Kotlin/Wasm and Kotlin/JS backends, and understand their interop and tooling trade-offs.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Compare the Kotlin/Wasm (wasmJs) and Kotlin/JS (IR) backends and their runtime targets',
      'Configure the wasmJs and js targets with browser and nodejs execution environments',
      'Call JavaScript APIs from Kotlin using external declarations and @JsFun interop',
      'Run Compose Multiplatform UI in the browser on the Kotlin/Wasm canvas renderer',
      'Weigh bundle size, browser support, and debugging trade-offs of Wasm versus JS output',
    ],
  },
];
