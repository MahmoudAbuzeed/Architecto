import type { TopicConfig } from './topics.config';

export const MOBILE_PERFORMANCE_TOPICS: TopicConfig[] = [
  {
    slug: 'mp-profiling-basics',
    title: 'Mobile Performance Profiling',
    description:
      'Use platform tools to identify performance bottlenecks in iOS and Android apps.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use Instruments (iOS) and Android Profiler to identify CPU issues',
      'Profile frame rates and identify dropped frames (jank)',
      'Measure app startup time (cold vs warm launch)',
      'Detect memory leaks with profiling tools',
      'Establish performance baselines before optimization',
    ],
  },
  {
    slug: 'mp-rendering-performance',
    title: 'Rendering & Frame Rate',
    description:
      'Achieve 60fps (or 120fps) rendering by optimizing your view hierarchy and draw operations.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Understand the 16ms budget per frame at 60fps',
      'Reduce overdraw in Android apps',
      'Flatten complex view hierarchies (ConstraintLayout, merge)',
      'Avoid main thread work during drawing',
      'Use GPU rendering tools to visualize overdraw',
    ],
  },
  {
    slug: 'mp-startup-time',
    title: 'App Startup Optimization',
    description:
      'Reduce cold launch time by deferring work, lazy initializing SDKs, and optimizing app initialization.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Measure cold, warm, and hot launch time',
      'Defer non-critical SDK initialization',
      'Use App Startup library on Android for structured init',
      'Implement lazy loading for heavy modules',
      'Apply iOS AppLaunch performance optimizations',
    ],
  },
  {
    slug: 'mp-memory-management',
    title: 'Memory Management',
    description:
      'Prevent memory leaks, reduce memory footprint, and handle low-memory conditions gracefully.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Detect memory leaks with Instruments Leaks and Android Profiler',
      'Fix common leak sources: closures, listeners, static references',
      'Reduce memory with image compression and caching strategies',
      'Handle onLowMemory and onTrimMemory on Android',
      'Apply weak references and pools to reduce allocations',
    ],
  },
  {
    slug: 'mp-battery-network',
    title: 'Battery & Network Efficiency',
    description:
      'Optimize battery usage by minimizing background work, batching network requests, and using efficient protocols.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use WorkManager for efficient background work on Android',
      'Apply network caching and conditional requests',
      'Batch network requests to reduce radio wakeups',
      'Use binary protocols (Protobuf) over JSON for efficiency',
      'Monitor battery usage with Battery Historian',
    ],
  },
  {
    slug: 'mp-image-optimization',
    title: 'Image Loading & Caching',
    description:
      'Load and cache images efficiently — lazy loading, appropriate formats, and memory caches.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use Glide/Coil (Android) and Kingfisher (iOS) for image loading',
      'Implement memory and disk caches for images',
      'Use WebP and HEIC formats for smaller images',
      'Apply image resizing for thumbnail generation',
      'Implement progressive image loading',
    ],
  },
  {
    slug: 'mp-list-performance',
    title: 'List & Scroll Performance',
    description:
      'Build high-performance lists with RecyclerView, LazyColumn, and UITableView.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement efficient RecyclerView with DiffUtil',
      'Use Compose LazyColumn with stable keys',
      'Avoid layout inflation in RecyclerView.onBindViewHolder',
      'Apply prefetching and background thread loading',
      'Profile scroll performance with systrace',
    ],
  },
  {
    slug: 'mp-size-reduction',
    title: 'App Size Reduction',
    description:
      'Reduce APK/IPA size to improve download rates and user acquisition.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Analyze APK/IPA size with build analysis tools',
      'Use R8/ProGuard for code shrinking on Android',
      'Apply Bitcode and App Thinning on iOS',
      'Remove unused resources and assets',
      'Use Android App Bundles for dynamic delivery',
    ],
  },
  {
    slug: 'mp-continuous-monitoring',
    title: 'Performance Monitoring in Production',
    description:
      'Monitor real-user mobile performance with Firebase Performance, Sentry, and custom metrics.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up Firebase Performance Monitoring',
      'Create custom traces for critical user journeys',
      'Monitor ANRs (App Not Responding) and crashes',
      'Track performance regressions with automated alerts',
      'Build performance dashboards for mobile releases',
    ],
  },
  {
    slug: 'mp-compose-performance',
    title: 'Jetpack Compose Performance',
    description:
      'Optimize Compose recomposition — avoid unnecessary recompositions with stability, keys, and derivedStateOf.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Understand Compose recomposition triggers',
      'Apply @Stable and @Immutable to prevent unnecessary recompositions',
      'Use derivedStateOf for computed state',
      'Apply key() for list item stability',
      'Profile recompositions with Compose compiler metrics',
    ],
  },
  {
    slug: 'mp-concurrency-threading',
    title: 'Concurrency & Main-Thread Offloading',
    description:
      'Move blocking work off the UI thread using structured concurrency, and reason about dispatchers, thread pools, and back-pressure.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Offload I/O and CPU work using Kotlin Coroutines dispatchers and Swift async/await with Tasks',
      'Choose between serial and concurrent GCD queues and avoid main-queue blocking',
      'Diagnose priority inversion and thread-pool starvation under contention',
      'Apply structured concurrency to cancel orphaned work and propagate failures',
      "Detect and fix data races with Thread Sanitizer and Kotlin's coroutine debugger",
    ],
  },
  {
    slug: 'mp-baseline-profiles-aot',
    title: 'Baseline Profiles & AOT Compilation',
    description:
      'Cut interpreter and JIT warm-up cost on Android by shipping Baseline Profiles and understanding the ART AOT/JIT pipeline.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the ART interpreter, JIT, and AOT compilation stages and where warm-up cost arises',
      'Generate Baseline Profiles with Macrobenchmark and the Jetpack profile-generator',
      'Measure startup and jank improvements from Cloud Profiles aggregated via Play',
      'Compare Baseline Profiles against full AOT (speed) for size and install-time trade-offs',
      'Validate profile coverage and detect stale profiles after major code changes',
    ],
  },
  {
    slug: 'mp-thermal-adaptive',
    title: 'Thermal Throttling & Adaptive Performance',
    description:
      'Sustain frame rate under thermal pressure by reacting to throttling signals and scaling workload across heterogeneous device tiers.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Read thermal state from PowerManager.getThermalHeadroom and ProcessInfo.thermalState',
      'Explain how SoC frequency scaling and DVFS cause sustained-performance degradation',
      'Downgrade resolution, frame rate, or effects in response to thermal and battery signals',
      'Segment devices into performance tiers and gate expensive features per tier',
      'Reproduce throttling in CI using sustained-load benchmarks and thermal simulation',
    ],
  },
];
