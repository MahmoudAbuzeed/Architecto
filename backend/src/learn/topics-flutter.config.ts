import type { TopicConfig } from './topics.config';

export const FLUTTER_TOPICS: TopicConfig[] = [
  {
    slug: 'flutter-dart-basics',
    title: 'Dart Fundamentals for Flutter',
    description:
      'Learn the Dart language essentials needed for Flutter development — types, functions, async, and null safety.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      "Understand Dart's null safety and ? operator",
      'Write async/await code with Future and Stream',
      'Use Dart collections, generics, and closures',
      'Apply Dart extension methods',
      'Understand the Dart VM and compilation targets',
    ],
  },
  {
    slug: 'flutter-widgets-intro',
    title: 'Flutter Widgets: Stateless & Stateful',
    description:
      "Understand Flutter's widget model — everything is a widget, composition over inheritance.",
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Build UIs by composing StatelessWidgets',
      'Manage local state with StatefulWidget and setState',
      'Understand the widget tree, element tree, and render tree',
      'Use BuildContext correctly',
      'Apply const constructors for performance',
    ],
  },
  {
    slug: 'flutter-layout',
    title: 'Flutter Layout System',
    description:
      "Master Flutter's layout model — Row, Column, Stack, Expanded, Flexible, and custom layout widgets.",
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Build layouts with Row, Column, and Stack',
      'Use Expanded and Flexible for proportional sizing',
      'Apply Container, Padding, and SizedBox for spacing',
      'Build responsive layouts with LayoutBuilder and MediaQuery',
      "Use Flutter's constraint-based layout model correctly",
    ],
  },
  {
    slug: 'flutter-navigation',
    title: 'Navigation & Routing',
    description:
      'Implement app navigation with Navigator 2.0, go_router, and deep linking.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Navigate between screens with Navigator.push/pop',
      'Declare routes with go_router for type-safe navigation',
      'Pass data between screens',
      'Implement bottom navigation and drawer patterns',
      'Handle deep links and universal links',
    ],
  },
  {
    slug: 'flutter-riverpod',
    title: 'State Management with Riverpod',
    description:
      'Manage state in Flutter applications with Riverpod — providers, AsyncNotifier, and code generation.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 35,
    learningObjectives: [
      'Create and read providers with Riverpod',
      'Implement async data fetching with FutureProvider',
      'Use NotifierProvider for interactive state',
      'Apply Riverpod code generation (riverpod_generator)',
      'Test Riverpod providers with ProviderContainer',
    ],
  },
  {
    slug: 'flutter-bloc',
    title: 'State Management with BLoC',
    description:
      'Implement the BLoC pattern for predictable, testable state management in complex Flutter apps.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement BLoC with Events and States',
      'Use Cubit for simpler state without events',
      'Connect BLoC to UI with BlocBuilder and BlocListener',
      'Test BLoC logic in isolation',
      'Organize a feature with BLoC clean architecture',
    ],
  },
  {
    slug: 'flutter-animations',
    title: 'Flutter Animations',
    description:
      "Create smooth, beautiful animations with Flutter's animation framework — implicit, explicit, and Lottie.",
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use AnimatedContainer and other implicit animations',
      'Create explicit animations with AnimationController and Tween',
      'Build hero animations for page transitions',
      'Implement physics-based animations with spring curves',
      'Integrate Lottie animations in Flutter apps',
    ],
  },
  {
    slug: 'flutter-platform-channels',
    title: 'Platform Channels & Native Interop',
    description:
      'Call native iOS (Swift/ObjC) and Android (Kotlin/Java) code from Flutter using platform channels.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Create a MethodChannel for platform-specific code',
      'Call native iOS APIs from Flutter using Swift',
      'Call native Android APIs from Flutter using Kotlin',
      'Use EventChannel for continuous data streams from native',
      'Use Pigeon for type-safe platform channels',
    ],
  },
  {
    slug: 'flutter-performance',
    title: 'Flutter Performance Optimization',
    description:
      'Profile and optimize Flutter app performance — jank, widget rebuilds, and shader compilation.',
    level: 'INTERMEDIATE',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use Flutter DevTools Performance view to find jank',
      'Minimize widget rebuilds with const and RepaintBoundary',
      'Implement list virtualization with ListView.builder',
      'Warm up shaders to prevent compilation jank',
      'Profile memory and CPU usage in Flutter apps',
    ],
  },
  {
    slug: 'flutter-testing',
    title: 'Flutter Testing: Unit, Widget & Integration',
    description:
      'Write comprehensive Flutter tests at every level — unit, widget, golden, and integration tests.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Write unit tests for business logic and repositories',
      'Test widgets with flutter_test and pumpWidget',
      'Create golden file tests for visual regression',
      'Write integration tests with patrol or integration_test',
      'Set up Flutter tests in CI/CD (GitHub Actions)',
    ],
  },
  {
    slug: 'flutter-flavors-cicd',
    title: 'Flutter Flavors & CI/CD',
    description:
      'Manage multiple environments (dev, staging, prod) with Flutter flavors and automate builds with fastlane.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up Flutter flavors for multiple environments',
      'Configure flavor-specific Firebase projects',
      'Automate builds and distribution with fastlane',
      'Set up GitHub Actions for Flutter CI/CD',
      'Publish to App Store and Google Play automatically',
    ],
  },
  {
    slug: 'flutter-architecture',
    title: 'Flutter Clean Architecture',
    description:
      'Structure a production Flutter app with Clean Architecture, feature-first organization, and DI.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 35,
    learningObjectives: [
      'Organize a Flutter app with feature-first directory structure',
      'Implement Clean Architecture layers in Flutter',
      'Apply dependency injection with get_it or Riverpod',
      'Use the Repository pattern for data abstraction',
      'Implement offline-first with local database + remote sync',
    ],
  },
  {
    slug: 'flutter-custom-rendering',
    title: 'Custom Rendering: CustomPainter & RenderObject',
    description:
      "Drop below the widget layer to draw and lay out pixels directly with the Canvas API, CustomPainter, and bespoke RenderObjects when standard widgets can't express the design.",
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 35,
    learningObjectives: [
      'Draw vector graphics with CustomPainter using Canvas paths, gradients, and clips',
      'Gate repaints precisely by implementing shouldRepaint and isolating work behind a RepaintBoundary layer',
      "Walk the render tree's layout-then-paint phases and the parent-passes-constraints, child-returns-size contract",
      'Author a RenderBox subclass implementing performLayout, paint, and hitTest for a custom layout widget',
      "Trade off CustomPaint, picture caching, and saveLayer against GPU overdraw and rasterization cost",
    ],
  },
];
