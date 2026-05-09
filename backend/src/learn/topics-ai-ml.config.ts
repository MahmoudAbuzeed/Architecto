import type { TopicConfig } from './topics.config';

// ═══════════════════════════════════════════════════════════════════════
// AI/ML — BEGINNER: Mathematical and conceptual foundations.
// ═══════════════════════════════════════════════════════════════════════

const AI_ML_BEGINNER: TopicConfig[] = [
  {
    slug: 'ml-what-is-ml',
    title: 'What is Machine Learning?',
    description:
      'Understand machine learning from first principles. Learn the difference between rule-based systems and ML, types of learning, and real-world ML applications.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain what machine learning is and how it differs from traditional programming',
      'Distinguish supervised, unsupervised, and reinforcement learning',
      'Identify ML applications: recommendation systems, NLP, computer vision',
      'Understand the ML workflow: data, model, training, evaluation, deployment',
      'Recognize when ML is the right tool vs simpler rule-based approaches',
    ],
  },
  {
    slug: 'ml-math-foundations',
    title: 'Math Foundations for ML',
    description:
      'ML is built on mathematics. Learn the essential linear algebra, calculus, and statistics every ML engineer needs: matrices, gradients, probability, and distributions.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 40,
    learningObjectives: [
      'Perform matrix operations: multiplication, transpose, and inverse',
      'Understand gradients and how they enable optimization',
      "Apply probability concepts: conditional probability, Bayes' theorem",
      'Work with probability distributions: normal, binomial, and Poisson',
      'Compute mean, variance, covariance, and correlation for data analysis',
    ],
  },
  {
    slug: 'ml-python-numpy-pandas',
    title: 'Python for ML: NumPy & Pandas',
    description:
      'Python is the language of ML. Master NumPy for numerical computing and Pandas for data manipulation — the foundation of all ML workflows.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Manipulate arrays and matrices with NumPy vectorized operations',
      'Load, clean, and transform tabular data with Pandas DataFrames',
      'Handle missing values, duplicates, and data type issues',
      'Perform groupby aggregations and pivot table analysis',
      'Merge and join datasets to build rich feature sets',
    ],
  },
  {
    slug: 'ml-data-exploration',
    title: 'Exploratory Data Analysis',
    description:
      'Data exploration is where ML begins. Learn how to visualize distributions, find correlations, detect outliers, and understand your dataset before modeling.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Visualize data distributions with histograms and box plots',
      'Find feature correlations with correlation matrices and scatter plots',
      'Detect and handle outliers with IQR and z-score methods',
      'Analyze class imbalance and its impact on model training',
      'Formulate hypotheses about your data before modeling',
    ],
  },
  {
    slug: 'ml-linear-regression',
    title: 'Linear & Logistic Regression',
    description:
      'Regression is the gateway to ML. Learn linear regression for prediction and logistic regression for classification — the foundations of supervised learning.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 35,
    learningObjectives: [
      'Implement linear regression and interpret coefficients and R²',
      'Explain gradient descent and how it minimizes the loss function',
      'Apply logistic regression for binary classification problems',
      'Evaluate classifiers with accuracy, precision, recall, and F1 score',
      'Identify when linear models work well vs when you need something more complex',
    ],
  },
  {
    slug: 'ml-feature-engineering',
    title: 'Feature Engineering',
    description:
      'Features are the fuel of ML models. Learn encoding, scaling, imputation, and how to create new features that dramatically improve model performance.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 35,
    learningObjectives: [
      'Encode categorical features: one-hot, ordinal, and target encoding',
      'Scale numerical features: standardization, min-max, and robust scaling',
      'Impute missing values with mean, median, mode, and predictive methods',
      'Create interaction features, polynomial features, and domain-specific transforms',
      'Use feature selection to remove irrelevant and redundant features',
    ],
  },
  {
    slug: 'ml-decision-trees',
    title: 'Decision Trees & Ensembles',
    description:
      'Decision trees are interpretable and powerful. Learn how trees work, then extend to Random Forests and Gradient Boosting — often the best models for tabular data.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain how decision trees split data using information gain or Gini impurity',
      'Understand overfitting in trees and how pruning and max_depth help',
      'Improve accuracy with Random Forest ensemble averaging',
      'Boost weak learners with Gradient Boosting (XGBoost, LightGBM)',
      'Interpret tree models with feature importances',
    ],
  },
  {
    slug: 'ml-model-evaluation',
    title: 'Model Evaluation & Validation',
    description:
      'Good evaluation prevents overfitting disasters. Learn train/test split, cross-validation, bias-variance tradeoff, and how to choose the right metric for your problem.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply proper train/validation/test splits to estimate generalization',
      'Use k-fold cross-validation to reduce evaluation variance',
      'Diagnose overfitting and underfitting with learning curves',
      'Choose the right metric: accuracy, AUC-ROC, RMSE, MAE for different problems',
      'Explain the bias-variance tradeoff and model complexity selection',
    ],
  },
  {
    slug: 'ml-clustering',
    title: 'Unsupervised Learning & Clustering',
    description:
      'Find structure in unlabeled data. Learn K-Means, hierarchical clustering, DBSCAN, dimensionality reduction with PCA, and t-SNE for visualization.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply K-Means clustering and choose K with the elbow method and silhouette score',
      'Use DBSCAN for density-based clustering with noise points',
      'Reduce dimensionality with PCA for visualization and performance',
      'Visualize high-dimensional data with t-SNE and UMAP',
      'Evaluate clustering quality without labeled ground truth',
    ],
  },
  {
    slug: 'ml-sklearn-workflow',
    title: 'Scikit-Learn ML Workflow',
    description:
      'Scikit-learn is the most widely used ML library. Learn the consistent fit/transform/predict API, Pipelines, GridSearchCV, and how to build production-ready workflows.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Use the sklearn API: fit, transform, predict consistently across models',
      'Build ML Pipelines to prevent data leakage',
      'Tune hyperparameters with GridSearchCV and RandomizedSearchCV',
      'Save and load models with joblib or pickle',
      'Use ColumnTransformer for mixed-type feature preprocessing',
    ],
  },
  {
    slug: 'ml-natural-language-basics',
    title: 'Natural Language Processing Basics',
    description:
      'Make computers understand text. Learn tokenization, TF-IDF, sentiment analysis, and named entity recognition with NLTK, spaCy, and Hugging Face.',
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Preprocess text: tokenization, stemming, lemmatization, and stopwords',
      'Represent text with TF-IDF and bag-of-words',
      'Classify text with Naive Bayes and SVM classifiers',
      'Use spaCy for named entity recognition and dependency parsing',
      'Apply pre-trained models from Hugging Face for zero-shot classification',
    ],
  },
  {
    slug: 'ml-data-pipeline',
    title: 'Data Pipelines for ML',
    description:
      'ML systems are only as good as their data pipelines. Learn data collection, labeling, versioning with DVC, and building reproducible ML workflows.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Design a data ingestion pipeline from multiple sources',
      'Version datasets with DVC for reproducible experiments',
      'Label training data with Label Studio or Scale AI',
      'Detect data drift between training and serving distributions',
      'Validate data quality with Great Expectations',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// AI/ML — INTERMEDIATE
// ═══════════════════════════════════════════════════════════════════════

const AI_ML_INTERMEDIATE: TopicConfig[] = [
  {
    slug: 'ml-neural-networks',
    title: 'Neural Networks & Deep Learning',
    description:
      'Neural networks are the engine of modern AI. Learn feedforward networks, backpropagation, activation functions, and train your first deep learning model with PyTorch.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 45,
    learningObjectives: [
      'Explain the forward pass, loss computation, and backpropagation',
      'Build a feedforward neural network with PyTorch nn.Module',
      'Choose activation functions: ReLU, sigmoid, tanh, and GELU',
      'Apply regularization: dropout, batch normalization, and weight decay',
      'Train a deep learning model with Adam optimizer and learning rate scheduling',
    ],
  },
  {
    slug: 'ml-convolutional-networks',
    title: 'Convolutional Neural Networks',
    description:
      'CNNs are the foundation of computer vision. Learn convolutions, pooling, batch normalization, transfer learning with ResNet/EfficientNet, and image classification.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 45,
    learningObjectives: [
      'Explain convolution layers, filters, feature maps, and receptive field',
      'Apply pooling and normalization for translation invariance and stable training',
      'Fine-tune a pre-trained ResNet or EfficientNet for custom image classification',
      'Implement data augmentation to prevent overfitting on small datasets',
      'Visualize what CNNs learn with Grad-CAM heatmaps',
    ],
  },
  {
    slug: 'ml-transformers',
    title: 'Transformers & Attention',
    description:
      'Transformers revolutionized AI. Learn the self-attention mechanism, positional encoding, encoder-decoder architecture, and fine-tune BERT for NLP tasks.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 50,
    learningObjectives: [
      'Explain the self-attention mechanism and scaled dot-product attention',
      'Describe the transformer architecture: encoder, decoder, and layer normalization',
      'Fine-tune BERT for text classification and question answering',
      "Understand positional encoding and why it's necessary",
      'Compare BERT, GPT, and T5 architectures and their use cases',
    ],
  },
  {
    slug: 'ml-llm-prompting',
    title: 'Large Language Models & Prompting',
    description:
      'LLMs are transforming software. Learn how LLMs work, prompt engineering, chain-of-thought, few-shot learning, and how to build applications on top of GPT-4 or Claude.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 40,
    learningObjectives: [
      'Explain how autoregressive language models generate text token by token',
      'Apply prompt engineering techniques: zero-shot, few-shot, and chain-of-thought',
      'Use the OpenAI or Anthropic API to build text generation applications',
      'Control generation with temperature, top-p, and stop sequences',
      'Evaluate LLM outputs with human and automated evaluation methods',
    ],
  },
  {
    slug: 'ml-recommendation-systems',
    title: 'Recommendation Systems',
    description:
      "How Netflix knows what you'll watch next. Learn collaborative filtering, content-based filtering, matrix factorization, and two-tower models for large-scale recommendations.",
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 40,
    learningObjectives: [
      'Implement collaborative filtering with user-item matrix factorization',
      'Build content-based filtering using item feature similarity',
      'Apply ALS (Alternating Least Squares) for scalable matrix factorization',
      'Evaluate recommendations with Precision@K, Recall@K, and NDCG',
      'Design a two-tower model for embedding-based retrieval',
    ],
  },
  {
    slug: 'ml-time-series',
    title: 'Time Series Forecasting',
    description:
      'Predict the future from historical data. Learn ARIMA, seasonal decomposition, LSTMs for sequences, and Prophet for business time series forecasting.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 40,
    learningObjectives: [
      'Decompose time series into trend, seasonality, and residuals',
      'Apply ARIMA and SARIMA for stationary time series forecasting',
      'Use Facebook Prophet for automated business time series forecasting',
      'Build LSTM-based sequence models for complex temporal patterns',
      'Evaluate forecasts with MAE, MAPE, and RMSE on a hold-out test period',
    ],
  },
  {
    slug: 'ml-computer-vision',
    title: 'Computer Vision Applications',
    description:
      'Apply CNNs to real-world vision tasks: object detection with YOLO, semantic segmentation, face detection, and OCR.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 45,
    learningObjectives: [
      'Apply YOLOv8 for real-time object detection with confidence and NMS',
      'Implement semantic segmentation with DeepLab or SAM',
      'Build a face detection and recognition pipeline',
      'Extract text from images with Tesseract OCR or PaddleOCR',
      'Deploy a vision model as a REST API with FastAPI',
    ],
  },
  {
    slug: 'ml-generative-models',
    title: 'Generative Models (GANs, VAEs)',
    description:
      'Generative AI creates new content. Learn Generative Adversarial Networks, Variational Autoencoders, and Diffusion Models for image and text generation.',
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 45,
    learningObjectives: [
      'Explain how GANs work: generator, discriminator, and adversarial training',
      'Train a DCGAN for image generation and diagnose mode collapse',
      'Build a VAE to learn a latent representation of image data',
      'Understand Diffusion Models: forward and reverse diffusion processes',
      'Use Stable Diffusion for text-to-image generation with ControlNet',
    ],
  },
  {
    slug: 'ml-reinforcement-learning',
    title: 'Reinforcement Learning',
    description:
      'RL trains agents by reward. Learn Markov Decision Processes, Q-Learning, Deep Q-Networks, and policy gradient methods that power AlphaGo and robotics.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 45,
    learningObjectives: [
      'Define MDPs: state, action, reward, transition probability, and discount factor',
      'Implement Q-Learning for simple grid environments',
      'Train a Deep Q-Network (DQN) with experience replay and target networks',
      'Apply policy gradient methods: REINFORCE and actor-critic',
      'Use OpenAI Gymnasium to benchmark RL algorithms',
    ],
  },
  {
    slug: 'ml-rag-embeddings',
    title: 'Embeddings & Retrieval-Augmented Generation',
    description:
      'Give LLMs access to your private data with RAG. Learn text embeddings, vector databases, semantic search, and building a production RAG pipeline.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 40,
    learningObjectives: [
      'Generate text embeddings with OpenAI, Cohere, or sentence-transformers',
      'Index and search embeddings with Pinecone, pgvector, or Chroma',
      'Implement a RAG pipeline: retrieve context, augment prompt, generate answer',
      'Chunk documents effectively for retrieval accuracy',
      'Evaluate RAG quality with faithfulness, relevance, and answer correctness metrics',
    ],
  },
  {
    slug: 'ml-experiment-tracking',
    title: 'Experiment Tracking & Model Registry',
    description:
      'ML development is experimental. Learn MLflow, Weights & Biases, and how to track experiments, compare runs, version models, and reproduce results.',
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 30,
    learningObjectives: [
      'Log experiments with MLflow or Weights & Biases (hyperparameters, metrics, artifacts)',
      'Compare experiment runs with parallel coordinate plots and tables',
      'Register and version production models in a model registry',
      'Reproduce any past experiment from its logged artifacts',
      'Set up automated experiment tracking in CI/CD pipelines',
    ],
  },
  {
    slug: 'ml-model-deployment',
    title: 'Model Deployment & Serving',
    description:
      'ML models create value only when deployed. Learn model serving with TorchServe, TF Serving, FastAPI, and how to deploy models to production at scale.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 40,
    learningObjectives: [
      'Serve a PyTorch model with TorchServe or as a FastAPI endpoint',
      'Containerize ML services with Docker and optimize the image size',
      'Implement model versioning with traffic splitting for A/B testing',
      'Handle model warmup, batching, and timeout for production serving',
      'Monitor model serving latency and error rates with Prometheus',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// AI/ML — ADVANCED
// ═══════════════════════════════════════════════════════════════════════

const AI_ML_ADVANCED: TopicConfig[] = [
  {
    slug: 'ml-fine-tuning-llms',
    title: 'Fine-Tuning Large Language Models',
    description:
      'Specialize LLMs for your domain. Learn LoRA, QLoRA, PEFT, instruction tuning, and how to fine-tune a 7B model on a consumer GPU.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 55,
    learningObjectives: [
      'Explain why fine-tuning beats prompting for domain-specific tasks',
      'Apply LoRA (Low-Rank Adaptation) for parameter-efficient fine-tuning',
      'Fine-tune a 7B LLM with QLoRA on consumer hardware',
      'Prepare instruction-following datasets with RLHF data format',
      'Evaluate fine-tuned models with domain-specific benchmarks',
    ],
  },
  {
    slug: 'ml-mlops-platform',
    title: 'MLOps Platform Design',
    description:
      'Design a production MLOps platform. Learn feature stores, training pipelines, model monitoring, automated retraining, and the full ML lifecycle at scale.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 55,
    learningObjectives: [
      'Design a feature store that serves training and serving with consistency',
      'Build automated retraining pipelines triggered by data drift or schedule',
      'Implement model monitoring: data drift, concept drift, and prediction drift',
      'Orchestrate ML workflows with Kubeflow, Airflow, or Metaflow',
      'Design an A/B testing framework for ML models with statistical significance',
    ],
  },
  {
    slug: 'ml-distributed-training',
    title: 'Distributed ML Training',
    description:
      "Train models that don't fit on one GPU. Learn data parallelism, model parallelism, DeepSpeed, and how to train billion-parameter models across hundreds of GPUs.",
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 55,
    learningObjectives: [
      'Implement data parallel training with PyTorch DDP across multiple GPUs',
      'Apply model parallelism (tensor and pipeline) for models that exceed GPU memory',
      'Use DeepSpeed ZeRO stages to scale to trillion-parameter models',
      'Optimize GPU communication with NCCL and gradient compression',
      'Debug distributed training failures: NaN gradients, straggler workers',
    ],
  },
  {
    slug: 'ml-model-optimization',
    title: 'Model Optimization & Inference',
    description:
      'Deploy fast models without sacrificing accuracy. Learn quantization, pruning, knowledge distillation, ONNX export, and TensorRT optimization for production.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 50,
    learningObjectives: [
      'Apply post-training quantization (INT8, FP16) with ONNX Runtime',
      'Prune neural network weights and recover accuracy with fine-tuning',
      'Distill a large teacher model into a compact student model',
      'Export models to ONNX for cross-platform inference',
      'Optimize inference latency with TensorRT for NVIDIA GPUs',
    ],
  },
  {
    slug: 'ml-agents-tools',
    title: 'AI Agents & Tool Use',
    description:
      'Build LLM agents that can take actions in the world. Learn ReAct, tool calling, multi-agent systems, and frameworks like LangGraph and AutoGen.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 50,
    learningObjectives: [
      'Implement the ReAct (Reason + Act) framework for agent decision-making',
      'Define and call tools (functions, APIs) from an LLM agent',
      'Build multi-agent workflows with specialized agents collaborating',
      'Handle agent failures: timeouts, hallucinations, and invalid tool calls',
      'Evaluate agent performance with task completion rate and efficiency metrics',
    ],
  },
  {
    slug: 'ml-responsible-ai',
    title: 'Responsible AI & Ethics',
    description:
      'Build AI systems that are fair, interpretable, and safe. Learn bias detection, fairness metrics, model explainability (SHAP, LIME), privacy-preserving ML, and AI governance.',
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 45,
    learningObjectives: [
      'Detect and measure algorithmic bias with fairness metrics (demographic parity, equalized odds)',
      'Explain model predictions with SHAP values and LIME',
      'Apply differential privacy to protect training data',
      'Implement model cards and datasheets for dataset and model documentation',
      'Design an AI governance process for high-stakes applications',
    ],
  },
  {
    slug: 'ml-graph-neural-networks',
    title: 'Graph Neural Networks',
    description:
      'Learn from graph-structured data. GNNs power fraud detection, drug discovery, and social network analysis. Learn GCN, GraphSAGE, and attention-based graph models.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 50,
    learningObjectives: [
      'Represent graph data with adjacency matrices and edge lists in PyTorch Geometric',
      'Implement Graph Convolutional Networks (GCN) for node classification',
      'Apply GraphSAGE for inductive learning on large graphs',
      'Use Graph Attention Networks (GAT) for heterogeneous graphs',
      'Build a link prediction model for recommendation or fraud detection',
    ],
  },
  {
    slug: 'ml-multimodal',
    title: 'Multimodal AI',
    description:
      'AI that combines vision, language, and audio. Learn CLIP, DALL-E architecture, vision-language models, and how to build multimodal applications.',
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 50,
    learningObjectives: [
      'Explain contrastive learning and how CLIP learns visual-semantic alignment',
      'Use CLIP for zero-shot image classification and image search',
      'Fine-tune a vision-language model (LLaVA) for visual question answering',
      'Process audio with Whisper for speech-to-text transcription',
      'Build a multimodal RAG pipeline that retrieves from text and images',
    ],
  },
  {
    slug: 'ml-streaming-inference',
    title: 'Real-Time ML & Streaming Inference',
    description:
      'ML models need to respond in milliseconds. Learn streaming feature computation with Kafka + Flink, online learning, and serving models at microsecond latency.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 50,
    learningObjectives: [
      'Compute features from a Kafka stream with Flink for real-time scoring',
      'Implement online learning: update model weights with each new data point',
      'Serve models at <10ms latency with feature caching and model optimization',
      'Handle concept drift detection in streaming data',
      'Design a real-time fraud detection pipeline with sub-100ms latency',
    ],
  },
  {
    slug: 'ml-research-to-production',
    title: 'From Research to Production ML',
    description:
      'Most ML research never ships. Learn how to bridge the gap: reproducibility, code quality, testing ML code, documentation, and production handoff.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 45,
    learningObjectives: [
      'Write production-quality ML code with proper abstractions and tests',
      'Ensure reproducibility with fixed seeds, versioned dependencies, and locked environments',
      'Test ML code: unit tests for transformations, integration tests for pipelines',
      'Document models with model cards covering intended use, limitations, and performance',
      'Hand off ML models to production teams with runbooks and monitoring setups',
    ],
  },
  {
    slug: 'ml-case-study',
    title: 'ML System Design Case Study',
    description:
      'Design a complete ML system from scratch. Synthesize data pipelines, model architecture, training infrastructure, serving, and monitoring into a production-ready system.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 55,
    learningObjectives: [
      'Design an end-to-end ML system for a real-time recommendation engine',
      'Choose model architectures, features, and evaluation metrics with justification',
      'Plan training infrastructure: compute, storage, and orchestration',
      'Define serving architecture for p99 <50ms latency at 100K RPS',
      'Specify monitoring, retraining triggers, and rollback strategy',
    ],
  },
  {
    slug: 'ml-future-trends',
    title: 'AI Research Frontiers',
    description:
      'Stay at the cutting edge of AI. Explore foundation models, world models, neurosymbolic AI, AI safety, and what the next decade of AI research might bring.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 40,
    learningObjectives: [
      'Summarize key papers: GPT-4 technical report, Gemini, Llama 3',
      'Explain AI safety challenges: alignment, reward hacking, and deceptive alignment',
      'Understand world models and how they differ from reactive policies',
      'Describe neurosymbolic AI and its potential for reasoning',
      'Critically evaluate AI progress claims and identify hype vs real advancement',
    ],
  },
];

export const AI_ML_TOPICS: TopicConfig[] = [
  ...AI_ML_BEGINNER,
  ...AI_ML_INTERMEDIATE,
  ...AI_ML_ADVANCED,
];
