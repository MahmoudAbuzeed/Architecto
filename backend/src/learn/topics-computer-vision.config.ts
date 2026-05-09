import type { TopicConfig } from './topics.config';

export const COMPUTER_VISION_TOPICS: TopicConfig[] = [
  {
    slug: 'cv-image-basics',
    title: 'Image Processing Fundamentals',
    description:
      'Understand digital images — pixels, color spaces, and basic image processing operations.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Represent images as numpy arrays',
      'Apply color space conversions (RGB, BGR, HSV, grayscale)',
      'Use OpenCV for image reading, resizing, and cropping',
      'Apply basic image transformations: flip, rotate, affine',
      'Apply image filters: blur, sharpen, edge detection (Canny)',
    ],
  },
  {
    slug: 'cv-cnns',
    title: 'Convolutional Neural Networks (CNNs)',
    description:
      'Understand the architecture behind computer vision — convolutions, pooling, and feature maps.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain convolution, kernel, and feature map concepts',
      'Understand pooling (max, average) for spatial downsampling',
      'Build a simple CNN with PyTorch or TensorFlow',
      'Describe classic architectures: LeNet, AlexNet, VGG, ResNet',
      'Explain skip connections and why ResNet was a breakthrough',
    ],
  },
  {
    slug: 'cv-image-classification',
    title: 'Image Classification',
    description:
      'Classify images into categories using CNNs and transfer learning.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Build an image classifier with a pre-trained model',
      'Apply transfer learning with ResNet or EfficientNet',
      'Use ImageNet pre-trained weights for domain transfer',
      'Evaluate classifiers with accuracy, precision, recall, and AUC',
      'Apply data augmentation to prevent overfitting',
    ],
  },
  {
    slug: 'cv-object-detection',
    title: 'Object Detection',
    description:
      'Detect and localize objects in images with YOLO, Faster R-CNN, and modern detection architectures.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the object detection pipeline: localization + classification',
      'Use YOLOv8 for real-time object detection',
      'Apply non-maximum suppression (NMS) to remove duplicate detections',
      'Evaluate detectors with mean Average Precision (mAP)',
      'Fine-tune YOLO on a custom dataset with Roboflow',
    ],
  },
  {
    slug: 'cv-segmentation',
    title: 'Image Segmentation',
    description:
      'Segment images at pixel level — semantic and instance segmentation with SAM and Mask R-CNN.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Distinguish semantic, instance, and panoptic segmentation',
      'Apply Segment Anything Model (SAM) for zero-shot segmentation',
      'Train a semantic segmentation model (DeepLab, SegFormer)',
      'Evaluate segmentation with IoU and Dice coefficient',
      'Apply segmentation to medical imaging and autonomous driving use cases',
    ],
  },
  {
    slug: 'cv-data-augmentation',
    title: 'Data Augmentation & Synthetic Data',
    description:
      'Augment training data to improve model generalization — transforms, mixup, cutmix, and synthetic data.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply geometric augmentations: rotation, flipping, scaling',
      'Use color jitter, random erasing, and Gaussian noise',
      'Apply Mixup and CutMix augmentation',
      'Generate synthetic training data with GANs or diffusion models',
      'Use Albumentations for fast, composable augmentation pipelines',
    ],
  },
  {
    slug: 'cv-video-understanding',
    title: 'Video Understanding',
    description:
      'Process and understand video streams — action recognition, tracking, and video classification.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply temporal convolutions for video classification',
      'Implement object tracking with SORT, DeepSORT, or ByteTrack',
      'Use 3D CNNs and transformer architectures for action recognition',
      'Process video streams in real time with OpenCV',
      'Apply optical flow for motion estimation',
    ],
  },
  {
    slug: 'cv-vision-transformers',
    title: 'Vision Transformers (ViT)',
    description:
      'Apply transformers to computer vision — ViT, DINO, and multi-modal models like CLIP.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain how ViT applies attention to image patches',
      'Compare ViT vs CNN for different task types and dataset sizes',
      'Use DINO for self-supervised visual feature learning',
      'Apply CLIP for zero-shot image classification and image-text retrieval',
      'Fine-tune ViT on custom datasets with Hugging Face',
    ],
  },
  {
    slug: 'cv-production',
    title: 'Computer Vision in Production',
    description:
      'Deploy CV models efficiently — model optimization, edge deployment, and monitoring.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Export models to ONNX for cross-platform deployment',
      'Apply TensorRT or OpenVINO for GPU/CPU optimization',
      'Deploy CV models to edge devices (Jetson, Coral, RPI)',
      'Apply model quantization and pruning for efficiency',
      'Monitor CV model performance and data drift in production',
    ],
  },
  {
    slug: 'cv-3d-vision',
    title: '3D Computer Vision',
    description:
      'Process 3D point clouds and depth data — LiDAR processing, 3D object detection, and NeRF.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Understand point cloud representation (LiDAR data)',
      'Apply PointNet for 3D object classification and segmentation',
      'Implement 3D object detection for autonomous vehicles',
      'Use stereo vision and depth cameras for 3D reconstruction',
      'Explore Neural Radiance Fields (NeRF) for novel view synthesis',
    ],
  },
];
