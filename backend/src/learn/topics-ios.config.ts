import type { TopicConfig } from './topics.config';

const BEGINNER_TOPICS: TopicConfig[] = [
  {
    slug: 'ios-swift-fundamentals',
    title: 'Swift Language Fundamentals',
    description:
      'Core Swift syntax, types, optionals, closures, and protocols — the foundation of all iOS development.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 30,
    learningObjectives: [
      'Declare variables with let/var and understand type inference',
      'Use optionals and safe unwrapping with if-let and guard-let',
      'Write closures and understand capture semantics',
      'Define protocols and implement them across types',
      'Understand value types vs reference types (struct vs class)',
    ],
  },
  {
    slug: 'ios-xcode-project-setup',
    title: 'Xcode & Project Setup',
    description:
      'Navigate Xcode, set up a new iOS project, understand the project structure, and configure signing and capabilities.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Create a new SwiftUI or UIKit project in Xcode',
      'Understand the project navigator, scheme, and build targets',
      'Configure bundle identifier, signing, and provisioning profiles',
      'Use the Simulator to run and test your app',
    ],
  },
  {
    slug: 'ios-swiftui-basics',
    title: 'SwiftUI Basics',
    description:
      'Build declarative UIs with SwiftUI. Views, modifiers, stacks, and state — the modern way to build iOS apps.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Build views using VStack, HStack, ZStack, and Text',
      'Apply modifiers for styling, padding, and layout',
      'Use @State for simple local state management',
      'Preview views live in Xcode Canvas',
    ],
  },
  {
    slug: 'ios-navigation-swiftui',
    title: 'Navigation in SwiftUI',
    description:
      'NavigationStack, NavigationLink, sheet presentations, tab bars, and deep link handling in SwiftUI apps.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Build a multi-screen app using NavigationStack',
      'Pass data between screens with NavigationLink',
      'Present sheets and full-screen covers',
      'Implement a TabView with multiple tabs',
    ],
  },
  {
    slug: 'ios-state-management',
    title: 'State & Data Flow in SwiftUI',
    description:
      '@State, @Binding, @ObservedObject, @EnvironmentObject — understanding when to use each data flow mechanism.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use @State for local view state',
      'Share state between parent and child with @Binding',
      'Create an ObservableObject and use @ObservedObject',
      'Inject shared state through the view hierarchy with @EnvironmentObject',
    ],
  },
  {
    slug: 'ios-lists-collections',
    title: 'Lists & Collections',
    description:
      'List, ForEach, LazyVGrid, and dynamic content. Building data-driven UIs with scroll, sections, and swipe actions.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Render dynamic collections using List and ForEach',
      'Add swipe-to-delete and swipe actions',
      'Create sectioned lists with headers',
      'Build a grid layout with LazyVGrid',
    ],
  },
  {
    slug: 'ios-networking-urlsession',
    title: 'Networking with URLSession',
    description:
      'Fetch data from REST APIs using URLSession, decode JSON with Codable, and handle errors gracefully.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Make a GET request using URLSession.shared.data(from:)',
      'Decode JSON responses with Codable and JSONDecoder',
      'Handle network errors and show loading states',
      'Use async/await for clean asynchronous networking',
    ],
  },
  {
    slug: 'ios-async-await',
    title: 'Concurrency with async/await',
    description:
      'Swift concurrency model: async/await, Task, actors, and the main actor. Replace callbacks with structured concurrency.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Declare and call async functions',
      'Create Tasks for fire-and-forget async work',
      'Use MainActor to update UI safely from background tasks',
      'Handle async errors with try/catch',
    ],
  },
  {
    slug: 'ios-persistence-userdefaults',
    title: 'Data Persistence: UserDefaults & Files',
    description:
      'Store simple preferences with UserDefaults, read/write files to disk, and understand the iOS sandbox.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 20,
    learningObjectives: [
      'Read and write primitive values with UserDefaults',
      'Use @AppStorage for SwiftUI UserDefaults binding',
      'Understand the iOS file system sandbox (Documents, Caches, tmp)',
      'Read and write files using FileManager',
    ],
  },
  {
    slug: 'ios-image-handling',
    title: 'Images & Media',
    description:
      'Load images from assets, URLs, and the photo library. Use AsyncImage, PhotosPicker, and image caching.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 20,
    learningObjectives: [
      'Display images from asset catalogs and URLs using AsyncImage',
      'Access the photo library with PhotosPicker',
      'Handle image caching to avoid redundant network requests',
      'Apply image modifiers: resizable, aspectRatio, clipShape',
    ],
  },
  {
    slug: 'ios-forms-input',
    title: 'Forms & User Input',
    description:
      'TextField, SecureField, Picker, Toggle, Slider — building robust forms and validating user input in SwiftUI.',
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 25,
    learningObjectives: [
      'Build a form with TextField, SecureField, and keyboard handling',
      'Use Picker for selection controls',
      'Validate input and show inline error messages',
      'Handle focus state and keyboard dismissal',
    ],
  },
  {
    slug: 'ios-debugging-basics',
    title: 'Debugging & Testing Basics',
    description:
      'Use Xcode debugger, breakpoints, LLDB commands, and write your first unit tests with XCTest.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 20,
    learningObjectives: [
      'Set breakpoints and inspect variables in the Xcode debugger',
      'Use LLDB po command to print object descriptions',
      'Write a basic XCTest unit test',
      'Read crash logs and understand common crash types',
    ],
  },
];

const INTERMEDIATE_TOPICS: TopicConfig[] = [
  {
    slug: 'ios-core-data',
    title: 'Core Data & SwiftData',
    description:
      'Persist structured data with Core Data and the newer SwiftData framework. Model, fetch, and migrate.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 40,
    learningObjectives: [
      'Define a Core Data model with entities and relationships',
      'Fetch records using NSFetchedResultsController',
      'Use SwiftData @Model and @Query macros',
      'Handle lightweight migrations when the schema changes',
    ],
  },
  {
    slug: 'ios-combine-framework',
    title: 'Combine & Reactive Programming',
    description:
      'Compose asynchronous data streams with Combine. Publishers, subscribers, operators, and integration with SwiftUI.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 35,
    learningObjectives: [
      'Understand the Publisher-Subscriber contract',
      'Chain operators: map, filter, flatMap, debounce',
      'Bind Combine publishers to SwiftUI views',
      'Handle errors and completion in pipelines',
    ],
  },
  {
    slug: 'ios-animations',
    title: 'Animations & Transitions',
    description:
      'SwiftUI implicit animations, explicit animations, matched geometry effects, and custom transitions.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply implicit animations with .animation modifier',
      'Trigger explicit animations with withAnimation',
      'Build hero transitions using matchedGeometryEffect',
      'Create custom ViewModifier-based transitions',
    ],
  },
  {
    slug: 'ios-gestures-haptics',
    title: 'Gestures & Haptics',
    description:
      'Tap, drag, swipe, long press, pinch, and rotation gestures in SwiftUI. Add haptic feedback for native feel.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 25,
    learningObjectives: [
      'Add tap, long press, and drag gestures',
      'Combine multiple gestures with simultaneousGesture',
      'Implement a custom drag-to-dismiss sheet',
      'Trigger haptic feedback with UIImpactFeedbackGenerator',
    ],
  },
  {
    slug: 'ios-push-notifications',
    title: 'Push Notifications',
    description:
      'Register for APNs, handle foreground and background notifications, rich notifications, and notification actions.',
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 30,
    learningObjectives: [
      'Request notification permissions and register for APNs',
      'Handle incoming notifications in foreground and background',
      'Add attachments and actions to rich notifications',
      'Use UNNotificationServiceExtension to modify payloads',
    ],
  },
  {
    slug: 'ios-background-tasks',
    title: 'Background Tasks & App Lifecycle',
    description:
      'BGAppRefreshTask, BGProcessingTask, background fetch, silent push, and the iOS app lifecycle model.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 30,
    learningObjectives: [
      'Register and schedule BGAppRefreshTask',
      'Execute long background work with BGProcessingTask',
      'Respond to silent push notifications',
      'Handle scene-based lifecycle events correctly',
    ],
  },
  {
    slug: 'ios-dependency-injection',
    title: 'Architecture: MVVM & Dependency Injection',
    description:
      'Separate concerns with MVVM. Inject dependencies for testability and use environment-based DI in SwiftUI.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement MVVM with @MainActor ViewModels',
      'Inject services using protocol abstractions',
      'Use SwiftUI Environment as a lightweight DI container',
      'Write unit tests for ViewModels with mock dependencies',
    ],
  },
  {
    slug: 'ios-deep-links-universal-links',
    title: 'Deep Links & Universal Links',
    description:
      'Handle URL schemes, Universal Links, and Handoff. Route deep links through a coordinator or navigation path.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 25,
    learningObjectives: [
      'Register a custom URL scheme and handle incoming URLs',
      'Set up Universal Links with an apple-app-site-association file',
      'Route deep links to the correct screen',
      'Test deep links from Xcode and from Safari',
    ],
  },
  {
    slug: 'ios-accessibility',
    title: 'Accessibility',
    description:
      'VoiceOver, Dynamic Type, color contrast, and accessibility modifiers. Build apps that work for everyone.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 25,
    learningObjectives: [
      'Add accessibilityLabel and accessibilityHint to custom controls',
      'Support Dynamic Type with scalable fonts',
      'Test with VoiceOver in the Simulator',
      'Audit color contrast ratios for WCAG compliance',
    ],
  },
  {
    slug: 'ios-maps-location',
    title: 'Maps & Location Services',
    description:
      'MapKit, CoreLocation, requesting permissions, displaying annotations, and building location-aware features.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 30,
    learningObjectives: [
      'Display a map with Map view in SwiftUI',
      'Request and handle location authorization',
      'Show user location and custom annotations on the map',
      'Reverse geocode coordinates to human-readable addresses',
    ],
  },
  {
    slug: 'ios-camera-photos',
    title: 'Camera & Photos',
    description:
      'Capture photos and videos with AVFoundation, access the photo library, and use the new Camera API.',
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 30,
    learningObjectives: [
      'Capture a photo using AVCaptureSession',
      'Implement a custom camera preview with SwiftUI',
      'Save and fetch assets from the photo library with PhotoKit',
      'Request camera and photo library permissions correctly',
    ],
  },
  {
    slug: 'ios-testing-xctest',
    title: 'Unit & UI Testing',
    description:
      'Write comprehensive unit and UI tests with XCTest. Test ViewModels, network layers, and UI flows.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write unit tests with XCTest assertions and expectations',
      'Mock network services using URLProtocol',
      'Write UI tests with XCUITest',
      'Measure and optimize test performance with measure blocks',
    ],
  },
];

const ADVANCED_TOPICS: TopicConfig[] = [
  {
    slug: 'ios-performance-profiling',
    title: 'Performance Profiling with Instruments',
    description:
      'Use Xcode Instruments to profile CPU, memory, rendering, and I/O. Find and fix hangs, leaks, and jank.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 40,
    learningObjectives: [
      'Profile CPU usage with the Time Profiler instrument',
      'Detect memory leaks and retain cycles with the Leaks instrument',
      'Identify off-screen rendering and overdraw with Core Animation',
      'Use os_signpost to add custom profiling points',
    ],
  },
  {
    slug: 'ios-metal-rendering',
    title: 'Metal & Custom Rendering',
    description:
      'Leverage the GPU with Metal for custom shaders, particle systems, and high-performance graphics in iOS apps.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 45,
    learningObjectives: [
      'Set up a Metal render pipeline and MTKView',
      'Write vertex and fragment shaders in Metal Shading Language',
      'Implement a particle system on the GPU',
      'Integrate Metal renders into a SwiftUI view',
    ],
  },
  {
    slug: 'ios-widgets-app-intents',
    title: 'Widgets & App Intents',
    description:
      'Build WidgetKit home-screen widgets, Siri Shortcuts, and interactive widgets with App Intents.',
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 35,
    learningObjectives: [
      'Create a timeline provider and static/dynamic widget',
      'Share data between the app and widget extension',
      'Implement App Intents for Spotlight, Siri, and Shortcuts',
      'Build interactive widgets with Button and Toggle intents',
    ],
  },
  {
    slug: 'ios-app-clips',
    title: 'App Clips',
    description:
      'Build lightweight App Clips for instant experiences. Design the clip, share data with the main app, and test.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 30,
    learningObjectives: [
      'Create an App Clip target and configure its entry points',
      'Share UserDefaults and keychain items between clip and main app',
      'Link a Smart App Banner and QR code to the clip',
      'Test the App Clip experience in Xcode',
    ],
  },
  {
    slug: 'ios-mlcore-ml',
    title: 'On-Device ML with Core ML',
    description:
      'Integrate ML models with Core ML, build Vision-based features, and use Create ML to train custom models.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 40,
    learningObjectives: [
      'Integrate a .mlmodel file and run inference',
      'Use the Vision framework for image classification and object detection',
      'Train a custom image classifier with Create ML',
      'Optimize model performance with quantization',
    ],
  },
  {
    slug: 'ios-security-keychain',
    title: 'iOS Security: Keychain & Data Protection',
    description:
      'Store sensitive data in the Keychain, use data protection classes, prevent reverse engineering, and implement App Transport Security.',
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 35,
    learningObjectives: [
      'Store and retrieve secrets from the iOS Keychain',
      'Choose the correct Keychain accessibility class',
      'Enable data protection levels for files and Core Data',
      'Implement certificate pinning to prevent MITM attacks',
    ],
  },
  {
    slug: 'ios-app-store-deployment',
    title: 'App Store Deployment & CI/CD',
    description:
      'Code signing, provisioning, TestFlight, App Store Connect, Fastlane automation, and App Review guidelines.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 40,
    learningObjectives: [
      'Configure automatic signing and create distribution profiles',
      'Set up a Fastlane pipeline for automated builds and uploads',
      'Submit to TestFlight for beta testing',
      'Prepare App Store metadata, screenshots, and submit for review',
    ],
  },
  {
    slug: 'ios-large-app-architecture',
    title: 'Scalable iOS Architecture',
    description:
      'The Composable Architecture (TCA), modular apps, feature flags, and structuring large teams around iOS codebases.',
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 45,
    learningObjectives: [
      'Implement a feature using The Composable Architecture (TCA)',
      'Split the app into independent Swift Packages for each feature',
      'Implement feature flags for safe incremental rollouts',
      'Set up module boundaries and manage inter-module navigation',
    ],
  },
  {
    slug: 'ios-interoperability-uikit',
    title: 'SwiftUI & UIKit Interoperability',
    description:
      'Use UIViewRepresentable and UIViewControllerRepresentable to embed UIKit views in SwiftUI and vice versa.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 30,
    learningObjectives: [
      'Wrap a UIKit view with UIViewRepresentable',
      'Embed a SwiftUI view inside a UIViewController',
      'Coordinate delegates and data binding across the bridge',
      'Migrate a UIKit screen to SwiftUI incrementally',
    ],
  },
  {
    slug: 'ios-networking-advanced',
    title: 'Advanced Networking & Offline Sync',
    description:
      'Request retries, exponential backoff, conflict resolution, optimistic UI, and offline-first data sync.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement retry logic with exponential backoff',
      'Queue network requests when offline and flush on reconnect',
      'Resolve conflicts between local and remote data',
      'Build optimistic UI updates with rollback on failure',
    ],
  },
  {
    slug: 'ios-crash-reporting-analytics',
    title: 'Crash Reporting, Analytics & A/B Testing',
    description:
      'Integrate Crashlytics, custom analytics events, A/B testing frameworks, and monitor KPIs in production.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 30,
    learningObjectives: [
      'Integrate Firebase Crashlytics and symbolicate crash reports',
      'Instrument custom analytics events',
      'Set up and evaluate an A/B test',
      'Track KPIs like retention, FTUE completion, and crash-free rate',
    ],
  },
  {
    slug: 'ios-case-study',
    title: 'iOS Architecture Case Study',
    description:
      'Design a complete iOS app from scratch: architecture decisions, offline support, CI/CD, and App Store launch.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 50,
    learningObjectives: [
      'Choose architecture (MVVM, TCA, MV) with justification',
      'Design the data layer: persistence, sync, and caching',
      'Plan CI/CD pipeline from push to App Store',
      'Write an ADR for a key architectural decision',
    ],
  },
];

export const IOS_TOPICS: TopicConfig[] = [
  ...BEGINNER_TOPICS,
  ...INTERMEDIATE_TOPICS,
  ...ADVANCED_TOPICS,
];
