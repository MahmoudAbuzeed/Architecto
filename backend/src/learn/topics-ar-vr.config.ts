import type { TopicConfig } from './topics.config';

export const AR_VR_TOPICS: TopicConfig[] = [
  {
    slug: 'arvr-fundamentals',
    title: 'AR/VR Fundamentals',
    description:
      'Understand the difference between AR, VR, and MR — the hardware, platforms, and development landscape.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Distinguish AR, VR, MR, and XR',
      'Identify major platforms: Meta Quest, Apple Vision Pro, HoloLens, ARKit, ARCore',
      'Explain 3D coordinate systems, quaternions, and transforms',
      'Understand the rendering pipeline for XR devices',
      'Identify use cases for AR/VR in enterprise and consumer markets',
    ],
  },
  {
    slug: 'arvr-3d-basics',
    title: '3D Math & Graphics Fundamentals',
    description:
      'Learn the 3D math required for XR development — vectors, matrices, transforms, and quaternions.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Work with 3D vectors, dot product, and cross product',
      'Apply transformation matrices: translate, rotate, scale',
      'Use quaternions for 3D rotation (avoiding gimbal lock)',
      'Understand world space vs local space vs screen space',
      'Apply basic lighting models (Phong, PBR)',
    ],
  },
  {
    slug: 'arvr-unity-intro',
    title: 'Unity for XR Development',
    description:
      'Set up Unity for XR development and create your first AR/VR scene.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up Unity with XR Plugin Management',
      'Create GameObjects, Components, and Scenes',
      'Apply C# scripting in Unity for interactivity',
      'Set up XR Interaction Toolkit for hand tracking and controllers',
      'Build and deploy to Meta Quest or iOS/Android',
    ],
  },
  {
    slug: 'arvr-arkit',
    title: 'ARKit for iOS',
    description:
      'Build augmented reality experiences for iOS with ARKit — plane detection, object anchoring, and lidar.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up ARKit in a new iOS project',
      'Detect planes (horizontal and vertical) with ARKit',
      'Place 3D objects anchored to real-world surfaces',
      'Use Face Tracking with ARKit',
      'Apply LiDAR scene reconstruction on iPhone Pro',
    ],
  },
  {
    slug: 'arvr-arcore',
    title: 'ARCore for Android',
    description:
      'Build AR apps for Android with ARCore — tracking, light estimation, and anchors.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Set up ARCore in an Android project',
      "Understand ARCore's motion tracking and environmental understanding",
      'Place objects with hit testing on detected planes',
      'Use ARCore Cloud Anchors for shared AR experiences',
      'Apply Light Estimation for realistic rendering',
    ],
  },
  {
    slug: 'arvr-interaction',
    title: 'XR Interaction & Gesture Design',
    description:
      'Design and implement natural XR interactions — hand tracking, gaze, voice, and spatial gestures.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design interactions for hand tracking vs controllers',
      'Implement direct manipulation and ray casting',
      'Use eye tracking for gaze-based UI',
      'Design accessible XR experiences',
      'Test interactions with user groups for comfort and intuitiveness',
    ],
  },
  {
    slug: 'arvr-visionos',
    title: 'Apple Vision Pro & visionOS',
    description:
      'Build spatial computing applications for Apple Vision Pro with SwiftUI and RealityKit.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 35,
    learningObjectives: [
      'Understand the visionOS app model: windows, volumes, spaces',
      'Build spatial UI with SwiftUI and RealityKit',
      'Use eye tracking and pinch gestures on visionOS',
      'Create immersive full-space experiences',
      'Migrate an iOS app to support visionOS',
    ],
  },
  {
    slug: 'arvr-webxr',
    title: 'WebXR: AR/VR in the Browser',
    description:
      'Build cross-platform AR and VR experiences in the browser with WebXR, Three.js, and A-Frame.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use the WebXR Device API',
      'Build a VR experience with Three.js',
      'Create AR experiences with 8th Wall or WebXR',
      'Build declarative XR scenes with A-Frame',
      'Handle WebXR browser and device compatibility',
    ],
  },
  {
    slug: 'arvr-performance',
    title: 'XR Performance Optimization',
    description:
      'Achieve smooth 72-90fps in XR applications — draw calls, LOD, occlusion culling, and foveated rendering.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Understand XR performance requirements (72fps minimum)',
      'Reduce draw calls with instancing and batching',
      'Apply Level of Detail (LOD) for distant objects',
      'Use occlusion culling for complex scenes',
      'Apply foveated rendering and eye tracking optimization',
    ],
  },
  {
    slug: 'arvr-multiplayer',
    title: 'Multiplayer & Shared AR/VR',
    description:
      'Build social XR experiences with real-time multiplayer — avatar systems, voice, and spatial anchors.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement multiplayer XR with Normcore or Photon',
      'Synchronize transforms and physics across peers',
      'Build avatar systems with inverse kinematics',
      'Use ARCore/ARKit Cloud Anchors for shared world anchors',
      'Apply voice chat with Vivox or Agora',
    ],
  },
];
