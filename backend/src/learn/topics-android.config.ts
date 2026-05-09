import type { TopicConfig } from './topics.config';

const BEGINNER_TOPICS: TopicConfig[] = [
  {
    slug: 'android-kotlin-fundamentals',
    title: 'Kotlin Language Fundamentals',
    description:
      'Kotlin syntax, null safety, data classes, extension functions, lambdas, and coroutines basics — the language of modern Android.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 30,
    learningObjectives: [
      'Declare variables with val/var and understand Kotlin type system',
      'Use null safety operators: ?, !!, ?., ?:',
      'Write data classes, sealed classes, and enums',
      'Create extension functions and higher-order functions',
      'Understand the difference between List, MutableList, and Array',
    ],
  },
  {
    slug: 'android-project-structure',
    title: 'Android Studio & Project Structure',
    description:
      'Navigate Android Studio, understand the Gradle build system, project structure, and configure your first app.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Create a new project and navigate the IDE',
      'Understand the Gradle module structure and build.gradle.kts',
      'Configure app ID, SDK versions, and dependencies',
      'Run the app on an emulator and physical device',
    ],
  },
  {
    slug: 'android-jetpack-compose-basics',
    title: 'Jetpack Compose Basics',
    description:
      'Build declarative Android UIs with Jetpack Compose. Composable functions, modifiers, and the Compose mental model.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write @Composable functions and understand recomposition',
      'Apply Modifier for layout, padding, and styling',
      'Use Column, Row, Box, and Text composables',
      'Use remember and mutableStateOf for local state',
    ],
  },
  {
    slug: 'android-navigation-compose',
    title: 'Navigation in Compose',
    description:
      'NavController, NavHost, routes, arguments, and back stack management in Jetpack Compose navigation.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up NavHost with NavController',
      'Navigate between screens with arguments',
      'Handle the back stack and pop operations',
      'Implement bottom navigation with NavigationBar',
    ],
  },
  {
    slug: 'android-state-viewmodel',
    title: 'State & ViewModel',
    description:
      'Manage UI state with ViewModel, StateFlow, and collectAsState. Survive configuration changes the right way.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Create a ViewModel with StateFlow for UI state',
      'Collect state in Composables using collectAsStateWithLifecycle',
      'Understand why ViewModel survives configuration changes',
      'Separate UI state from business logic with sealed state classes',
    ],
  },
  {
    slug: 'android-lists-lazycolumn',
    title: 'Lists with LazyColumn & LazyGrid',
    description:
      'Efficient scrollable lists with LazyColumn, LazyRow, and LazyGrid. Item keys, diffing, and pagination.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement a scrollable list with LazyColumn',
      'Provide stable item keys for efficient recomposition',
      'Add swipe-to-dismiss with SwipeToDismissBox',
      'Implement LazyGrid for a two-column photo grid',
    ],
  },
  {
    slug: 'android-networking-retrofit',
    title: 'Networking with Retrofit & OkHttp',
    description:
      'Make REST API calls with Retrofit, parse JSON with Kotlin serialization or Gson, and handle errors.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define a Retrofit API interface with @GET and @POST',
      'Configure OkHttp with logging and timeout interceptors',
      'Parse responses with kotlinx.serialization',
      'Handle network errors with sealed Result types',
    ],
  },
  {
    slug: 'android-coroutines',
    title: 'Kotlin Coroutines',
    description:
      'Launch, async/await, suspend functions, Dispatchers, and structured concurrency in Android apps.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Launch coroutines from ViewModel with viewModelScope',
      'Switch dispatchers between IO and Main',
      'Write and call suspend functions',
      'Handle exceptions with try/catch and CoroutineExceptionHandler',
    ],
  },
  {
    slug: 'android-room-database',
    title: 'Local Database with Room',
    description:
      'Define entities, DAOs, and the Room database. Persist and query data locally with Flow and suspend functions.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Define @Entity, @Dao, and @Database classes',
      'Write queries using Room annotations (@Query, @Insert, @Delete)',
      'Observe database changes with Flow',
      'Run database migrations without data loss',
    ],
  },
  {
    slug: 'android-preferences-datastore',
    title: 'Preferences & DataStore',
    description:
      'Replace SharedPreferences with DataStore. Store preferences and typed objects with Proto DataStore.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 20,
    learningObjectives: [
      'Store simple key-value preferences with Preferences DataStore',
      'Read and write preferences as Flow',
      'Understand why DataStore is preferred over SharedPreferences',
      'Migrate from SharedPreferences to DataStore',
    ],
  },
  {
    slug: 'android-images-coil',
    title: 'Image Loading with Coil',
    description:
      'Load and cache images efficiently with Coil, handle loading and error states, and use transformations.',
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 20,
    learningObjectives: [
      'Load images from URLs with AsyncImage composable',
      'Add placeholder and error fallback images',
      'Apply circular crop and blur transformations',
      "Understand Coil's memory and disk cache strategy",
    ],
  },
  {
    slug: 'android-debugging-testing',
    title: 'Debugging & Basic Testing',
    description:
      'Use Android Studio debugger, Logcat, and write first unit tests with JUnit and MockK.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 20,
    learningObjectives: [
      'Set breakpoints and inspect variables in the debugger',
      'Filter and search Logcat output effectively',
      'Write a JUnit test for a ViewModel function',
      'Mock dependencies with MockK',
    ],
  },
];

const INTERMEDIATE_TOPICS: TopicConfig[] = [
  {
    slug: 'android-hilt-dependency-injection',
    title: 'Dependency Injection with Hilt',
    description:
      'Inject dependencies throughout your Android app with Hilt. Scopes, modules, ViewModels, and testing.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 35,
    learningObjectives: [
      'Set up Hilt and annotate the Application class',
      'Provide and inject dependencies with @Module and @Inject',
      'Inject ViewModels with @HiltViewModel',
      'Replace real dependencies with fakes in tests',
    ],
  },
  {
    slug: 'android-work-manager',
    title: 'Background Work with WorkManager',
    description:
      'Schedule reliable background tasks with WorkManager. Constraints, chaining, expedited work, and observation.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 30,
    learningObjectives: [
      'Create a Worker and schedule it with WorkRequest',
      'Add constraints (network, battery, storage)',
      'Chain multiple workers sequentially',
      'Observe work state in the UI',
    ],
  },
  {
    slug: 'android-animations-compose',
    title: 'Animations in Compose',
    description:
      'animateAsState, Transition, AnimatedVisibility, AnimatedContent, and custom spring-based animations.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 35,
    learningObjectives: [
      'Animate value changes with animateFloatAsState',
      'Create multi-state transitions with updateTransition',
      'Animate presence with AnimatedVisibility',
      'Build a custom spring-physics animation',
    ],
  },
  {
    slug: 'android-paging',
    title: 'Paging 3 Library',
    description:
      'Load and display paged data from network and database with the Paging 3 library.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 35,
    learningObjectives: [
      'Create a PagingSource from a REST API',
      'Combine network and database with RemoteMediator',
      'Display paged data in LazyColumn with collectAsLazyPagingItems',
      'Handle load states: loading, error, and empty',
    ],
  },
  {
    slug: 'android-push-notifications',
    title: 'Push Notifications with FCM',
    description:
      'Integrate Firebase Cloud Messaging, handle foreground and background messages, and create notification channels.',
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up Firebase and FCM in an Android project',
      'Handle messages in foreground and background',
      'Create notification channels for Android 8+',
      'Send data payloads and handle deep links from notifications',
    ],
  },
  {
    slug: 'android-permissions',
    title: 'Runtime Permissions',
    description:
      'Request dangerous permissions at runtime, handle denial gracefully, and follow Android permission best practices.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 20,
    learningObjectives: [
      'Request permissions using ActivityResultContracts',
      'Handle permission denial with rationale dialogs',
      'Check permissions before accessing protected features',
      'Understand the one-time and until-app-close permission model',
    ],
  },
  {
    slug: 'android-architecture-clean',
    title: 'Clean Architecture on Android',
    description:
      'Separate your Android app into domain, data, and presentation layers. Use cases, repositories, and mappers.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 40,
    learningObjectives: [
      'Define domain models and use cases independently of Android',
      'Implement the Repository pattern to abstract data sources',
      'Map between domain, data, and presentation models',
      'Organize the project into feature modules',
    ],
  },
  {
    slug: 'android-testing-compose',
    title: 'Testing Compose UIs',
    description:
      'Write Compose UI tests with composeTestRule. Find nodes, perform actions, and assert on state.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up createComposeRule and launch a composable',
      'Find nodes by semantics and perform click/type actions',
      'Assert on text, enabled state, and visibility',
      'Test navigation flows end-to-end',
    ],
  },
  {
    slug: 'android-sensors-bluetooth',
    title: 'Sensors & Bluetooth',
    description:
      'Access device sensors, implement BLE scanning and connection, and use the Bluetooth companion device API.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 30,
    learningObjectives: [
      'Register a SensorEventListener for accelerometer data',
      'Scan for BLE devices and connect to a peripheral',
      'Read and write GATT characteristics',
      'Use CompanionDeviceManager for bonded device pairing',
    ],
  },
  {
    slug: 'android-biometrics-security',
    title: 'Biometrics & App Security',
    description:
      'Fingerprint and face auth with BiometricPrompt, EncryptedSharedPreferences, root detection, and anti-tampering.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 30,
    learningObjectives: [
      'Show a BiometricPrompt for authentication',
      'Store secrets in EncryptedSharedPreferences',
      'Detect rooted devices and respond appropriately',
      'Use SafetyNet/Play Integrity API for attestation',
    ],
  },
  {
    slug: 'android-deep-links-app-links',
    title: 'Deep Links & App Links',
    description:
      'Handle intent filters, verified App Links, in-app navigation from deep links, and link testing tools.',
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 25,
    learningObjectives: [
      'Declare intent filters for custom URL schemes',
      'Verify App Links with the Digital Asset Links file',
      'Navigate to the correct screen from a deep link',
      'Test deep links with adb and the App Links Assistant',
    ],
  },
  {
    slug: 'android-offline-first',
    title: 'Offline-First Architecture',
    description:
      'Design Android apps that work without connectivity. Single source of truth, sync strategies, and conflict resolution.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement single source of truth with Room as the local cache',
      'Detect connectivity changes with ConnectivityManager',
      'Queue write operations for sync when back online',
      'Resolve conflicts between local and remote state',
    ],
  },
];

const ADVANCED_TOPICS: TopicConfig[] = [
  {
    slug: 'android-compose-performance',
    title: 'Compose Performance Optimization',
    description:
      'Understand recomposition, stability, derivedStateOf, Compose compiler metrics, and baseline profiles.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 40,
    learningObjectives: [
      'Identify unnecessary recompositions with Layout Inspector',
      'Make lambdas and classes stable to prevent recomposition',
      'Use derivedStateOf to cache expensive computations',
      'Generate and apply baseline profiles for startup optimization',
    ],
  },
  {
    slug: 'android-modular-architecture',
    title: 'Modular App Architecture',
    description:
      'Split an Android app into Gradle modules: core, feature, and navigation modules. Enforce boundaries and enable parallel builds.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 45,
    learningObjectives: [
      'Identify module types: app, feature, core, and data modules',
      'Enforce module boundaries using Lint rules',
      'Navigate between feature modules without direct dependencies',
      'Enable parallel Gradle builds for faster CI',
    ],
  },
  {
    slug: 'android-custom-views-canvas',
    title: 'Custom Views & Canvas Drawing',
    description:
      'Draw custom graphics with Canvas API, build custom view components, and integrate them into Compose.',
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 40,
    learningObjectives: [
      'Draw shapes, text, and bitmaps with Canvas and Paint',
      'Handle touch events in a custom View',
      'Build a chart component with custom drawing',
      'Wrap a custom View for use in Compose with AndroidView',
    ],
  },
  {
    slug: 'android-ml-tflite',
    title: 'On-Device ML with TensorFlow Lite',
    description:
      'Deploy ML models with TFLite and ML Kit. Image classification, object detection, and text analysis on-device.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 40,
    learningObjectives: [
      'Load and run a TFLite model with the TFLite interpreter',
      'Use ML Kit for text recognition and barcode scanning',
      'Optimize models with quantization for mobile',
      'Process camera frames in real time with CameraX and ML Kit',
    ],
  },
  {
    slug: 'android-dynamic-delivery',
    title: 'App Bundles & Dynamic Delivery',
    description:
      'Reduce APK size with App Bundles, dynamic feature modules, on-demand delivery, and instant apps.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 35,
    learningObjectives: [
      'Build an Android App Bundle instead of an APK',
      'Create an on-demand dynamic feature module',
      'Install features at runtime with Play Core API',
      'Measure APK size improvements with bundletool',
    ],
  },
  {
    slug: 'android-crashlytics-observability',
    title: 'Observability: Crashlytics & Analytics',
    description:
      'Integrate Firebase Crashlytics, custom events, performance monitoring, and remote config for production apps.',
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up Crashlytics and symbolicate reports',
      'Add custom keys and logs to crash reports',
      'Track custom analytics events with Firebase Analytics',
      'Use Firebase Performance Monitoring for network and rendering traces',
    ],
  },
  {
    slug: 'android-ci-cd-play-store',
    title: 'CI/CD & Play Store Deployment',
    description:
      'Automate builds, tests, and Play Store deployments with GitHub Actions, Fastlane, and the Play Developer API.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 40,
    learningObjectives: [
      'Set up a GitHub Actions workflow for Android builds',
      'Automate Play Store deployment with Fastlane Supply',
      'Manage signing keys securely in CI',
      "Use Play's staged rollout and release tracks",
    ],
  },
  {
    slug: 'android-accessibility-advanced',
    title: 'Advanced Accessibility & Internationalization',
    description:
      'TalkBack, custom accessibility actions, semantic trees in Compose, RTL layouts, and i18n best practices.',
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 35,
    learningObjectives: [
      'Customize semantics for TalkBack with Modifier.semantics',
      'Add custom accessibility actions to composables',
      'Support RTL layouts and bidirectional text',
      'Externalize all strings and handle locale-specific formatting',
    ],
  },
  {
    slug: 'android-security-advanced',
    title: 'Advanced Android Security',
    description:
      'Code obfuscation with R8, certificate pinning, JNI/NDK security, and penetration testing Android apps.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 35,
    learningObjectives: [
      'Configure R8 rules to obfuscate and shrink code',
      'Implement certificate pinning with OkHttp CertificatePinner',
      'Analyze an APK with APKTool and JADX',
      'Apply the OWASP Mobile Top 10 to your app',
    ],
  },
  {
    slug: 'android-compose-multiplatform',
    title: 'Compose Multiplatform',
    description:
      'Share UI code between Android and Desktop (and iOS preview) with Compose Multiplatform and KMP.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 40,
    learningObjectives: [
      'Set up a Kotlin Multiplatform project with Compose UI',
      'Share business logic between Android and iOS',
      'Use expect/actual for platform-specific implementations',
      'Run the same Compose UI on Android and Desktop',
    ],
  },
  {
    slug: 'android-large-screen-foldables',
    title: 'Large Screens & Foldables',
    description:
      'Adapt your app for tablets, foldables, and ChromeOS. WindowSizeClass, multi-pane layouts, and hinge awareness.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use WindowSizeClass to adapt layouts responsively',
      'Implement a list-detail layout for large screens',
      'Handle fold state changes with WindowInfoTracker',
      'Test on foldable emulator postures',
    ],
  },
  {
    slug: 'android-case-study',
    title: 'Android Architecture Case Study',
    description:
      'Design a production-quality Android app end-to-end: architecture, offline sync, CI/CD, and Play Store launch.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 50,
    learningObjectives: [
      'Choose architecture (Clean + MVVM, MVI) with trade-off analysis',
      'Design the offline sync strategy for the data layer',
      'Plan the CI/CD pipeline from feature branch to production',
      'Write an ADR documenting a key architectural decision',
    ],
  },
];

export const ANDROID_TOPICS: TopicConfig[] = [
  ...BEGINNER_TOPICS,
  ...INTERMEDIATE_TOPICS,
  ...ADVANCED_TOPICS,
];
