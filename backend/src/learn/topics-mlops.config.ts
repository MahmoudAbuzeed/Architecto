import type { TopicConfig } from './topics.config';

export const MLOPS_TOPICS: TopicConfig[] = [
  {
    slug: 'mlops-intro',
    title: 'MLOps Introduction',
    description:
      'Understand MLOps — the practices, tools, and culture for reliable ML in production.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      "Explain what MLOps is and why it's needed",
      'Describe the ML lifecycle: data → training → deployment → monitoring',
      'Identify the gap between ML notebooks and production systems',
      'Map DevOps practices to the ML lifecycle',
      'Explain the maturity model: manual → automated → continuous',
    ],
  },
  {
    slug: 'mlops-experiment-tracking',
    title: 'Experiment Tracking with MLflow',
    description: 'Track, compare, and reproduce ML experiments with MLflow.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up MLflow tracking server',
      'Log parameters, metrics, and artifacts with MLflow',
      'Compare experiments in the MLflow UI',
      'Register and version models in the MLflow Model Registry',
      'Use MLflow projects for reproducible training runs',
    ],
  },
  {
    slug: 'mlops-data-versioning',
    title: 'Data Versioning with DVC',
    description:
      'Version datasets and model files with DVC alongside Git for reproducible ML.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up DVC with Git for data versioning',
      'Track large datasets with DVC remote storage (S3, GCS)',
      'Define ML pipelines with DVC stages',
      'Reproduce experiments from any Git commit',
      'Run data pipelines with DVC repro',
    ],
  },
  {
    slug: 'mlops-feature-stores',
    title: 'Feature Stores',
    description:
      'Build reusable, consistent features with Feast, Tecton, or Vertex AI Feature Store.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the training-serving skew problem that feature stores solve',
      'Define and register features in Feast',
      'Retrieve online features for low-latency inference',
      'Retrieve offline features for batch training',
      'Handle point-in-time correct joins in feature retrieval',
    ],
  },
  {
    slug: 'mlops-model-serving',
    title: 'Model Serving & Inference',
    description:
      'Serve ML models at scale with FastAPI, Triton, BentoML, and managed platforms.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Serve a scikit-learn model as a REST API with FastAPI',
      'Deploy models with BentoML for production serving',
      'Use Triton Inference Server for GPU-optimized serving',
      'Apply dynamic batching for throughput optimization',
      'Implement model A/B testing in the serving layer',
    ],
  },
  {
    slug: 'mlops-model-monitoring',
    title: 'Model Monitoring & Data Drift',
    description:
      'Monitor ML models in production for data drift, prediction drift, and performance degradation.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Detect data drift with statistical tests (KS test, PSI)',
      'Monitor prediction drift and output distribution shifts',
      'Track model performance with real labels when available',
      'Set up alerting for drift thresholds in Evidently or WhyLabs',
      'Design a model retraining trigger based on drift signals',
    ],
  },
  {
    slug: 'mlops-cicd-ml',
    title: 'CI/CD for Machine Learning',
    description:
      'Automate ML pipelines with GitHub Actions, GitLab CI, and ML-specific CI tools.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define a CI pipeline for training and evaluation',
      'Apply automated model testing: unit tests, integration tests, data validation',
      'Use CML (Continuous Machine Learning) for PR-level model reports',
      'Automate model deployment on performance thresholds',
      'Implement blue-green and canary deployments for ML models',
    ],
  },
  {
    slug: 'mlops-kubeflow',
    title: 'Kubeflow & ML Pipelines',
    description:
      'Orchestrate complex ML workflows with Kubeflow Pipelines on Kubernetes.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 35,
    learningObjectives: [
      'Set up Kubeflow on a Kubernetes cluster',
      'Build multi-step ML pipelines with Kubeflow SDK',
      'Use Kubeflow components for data preprocessing, training, serving',
      'Monitor pipeline runs in the Kubeflow UI',
      'Compare Kubeflow vs Airflow vs Prefect for ML orchestration',
    ],
  },
  {
    slug: 'mlops-llmops',
    title: 'LLMOps: MLOps for Large Language Models',
    description:
      'Apply MLOps practices to LLM deployments — evaluation, fine-tuning pipelines, and guardrails.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Build automated LLM evaluation pipelines',
      'Monitor LLM output quality with LLM-as-judge evaluation',
      'Implement guardrails for safe LLM outputs (content filtering)',
      'Set up continuous fine-tuning pipelines with LoRA',
      'Apply prompt versioning and management at scale',
    ],
  },
  {
    slug: 'mlops-platform-design',
    title: 'ML Platform Architecture',
    description:
      'Design an end-to-end ML platform that scales from data ingestion to model serving.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Architect a complete ML platform: data layer → training → serving',
      'Apply the feature platform pattern for unified online/offline features',
      'Design a model registry with governance and approval workflows',
      'Choose between custom ML platforms and managed solutions (Vertex AI, SageMaker)',
      'Measure ML platform value with time-to-production metrics',
    ],
  },
];
