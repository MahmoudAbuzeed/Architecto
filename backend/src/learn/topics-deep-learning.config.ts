import type { TopicConfig } from './topics.config';

export const DEEP_LEARNING_TOPICS: TopicConfig[] = [
  {
    slug: 'dl-neural-network-basics',
    title: 'Neural Network Fundamentals',
    description:
      'Understand the basics of neural networks — neurons, activation functions, forward pass, and backpropagation.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain how a neuron computes a weighted sum + activation',
      'Describe the forward pass through a multi-layer network',
      'Understand backpropagation and the chain rule',
      'Apply common activation functions: ReLU, sigmoid, tanh',
      'Train a neural network to solve XOR with PyTorch',
    ],
  },
  {
    slug: 'dl-training',
    title: 'Training Neural Networks',
    description:
      'Master the training process — loss functions, optimizers, learning rate schedules, and regularization.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Choose loss functions for classification and regression',
      'Apply SGD, Adam, and AdamW optimizers',
      'Implement learning rate scheduling (warmup, cosine decay)',
      'Apply regularization: L1/L2, dropout, batch normalization',
      'Monitor training with TensorBoard or Weights & Biases',
    ],
  },
  {
    slug: 'dl-pytorch',
    title: 'PyTorch for Deep Learning',
    description:
      'Build and train deep learning models with PyTorch — tensors, autograd, and the training loop.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 30,
    learningObjectives: [
      'Create and manipulate PyTorch tensors',
      'Build models with nn.Module',
      'Write a complete training loop with forward, loss, backward, step',
      'Use DataLoader for efficient batch training',
      'Save and load model checkpoints',
    ],
  },
  {
    slug: 'dl-cnns-advanced',
    title: 'Advanced CNN Architectures',
    description:
      'Study ResNet, EfficientNet, and vision transformers — architecture innovations that pushed state of the art.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain ResNet residual connections and why they solve vanishing gradients',
      'Apply EfficientNet for accuracy-efficiency trade-offs',
      'Use MobileNet for efficient mobile deployment',
      'Apply Neural Architecture Search (NAS) concepts',
      'Fine-tune ImageNet pre-trained models for new domains',
    ],
  },
  {
    slug: 'dl-rnns-lstms',
    title: 'RNNs, LSTMs & Sequence Models',
    description:
      'Process sequential data with RNNs, LSTMs, and GRUs — time series, text, and audio.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the recurrent network and the vanishing gradient problem',
      'Understand LSTM gates (input, forget, output) and cell state',
      'Build a character-level language model with LSTM',
      'Apply GRU as a simpler LSTM alternative',
      'Know when to use RNNs vs transformers for sequences',
    ],
  },
  {
    slug: 'dl-attention-transformers',
    title: 'Attention Mechanism & Transformers',
    description:
      'Understand self-attention and the transformer architecture that revolutionized deep learning.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain scaled dot-product attention mathematically',
      'Implement multi-head attention from scratch',
      'Describe the full transformer architecture: encoder + decoder',
      "Understand positional encoding and why it's needed",
      'Train a small transformer for language modeling',
    ],
  },
  {
    slug: 'dl-gans',
    title: 'Generative Adversarial Networks (GANs)',
    description:
      'Generate synthetic data with GANs — architecture, training, and applications.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the GAN training game: generator vs discriminator',
      'Train a DCGAN for image generation',
      'Apply conditional GANs for class-conditioned generation',
      'Identify GAN failure modes: mode collapse, training instability',
      'Use StyleGAN for high-quality image synthesis',
    ],
  },
  {
    slug: 'dl-diffusion',
    title: 'Diffusion Models',
    description:
      'Understand and implement diffusion models — the technology behind Stable Diffusion and DALL-E.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 40,
    learningObjectives: [
      'Explain the forward (noising) and reverse (denoising) diffusion process',
      'Understand DDPM (Denoising Diffusion Probabilistic Models)',
      'Apply classifier-free guidance for conditional generation',
      'Use latent diffusion models (Stable Diffusion) for image generation',
      'Fine-tune Stable Diffusion with DreamBooth and LoRA',
    ],
  },
  {
    slug: 'dl-reinforcement',
    title: 'Reinforcement Learning Fundamentals',
    description:
      'Train agents that learn through interaction with environments using RL algorithms.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the RL framework: agent, environment, state, action, reward',
      'Implement Q-learning for simple environments',
      'Apply Deep Q-Networks (DQN) for Atari games',
      'Use policy gradient methods (REINFORCE, PPO)',
      'Apply RL from Human Feedback (RLHF) for LLM alignment',
    ],
  },
  {
    slug: 'dl-optimization',
    title: 'Deep Learning Optimization & Efficiency',
    description:
      'Train large models efficiently — mixed precision, gradient checkpointing, distributed training.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply FP16/BF16 mixed precision training with torch.amp',
      'Use gradient checkpointing to reduce memory usage',
      'Apply gradient accumulation for effective large batch training',
      'Distribute training with PyTorch DDP and FSDP',
      'Profile GPU utilization and fix memory bottlenecks',
    ],
  },
];
