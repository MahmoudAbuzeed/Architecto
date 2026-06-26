import type { TopicConfig } from './topics.config';

export const DATA_SCIENCE_TOPICS: TopicConfig[] = [
  {
    slug: 'ds-statistics-basics',
    title: 'Statistics Fundamentals',
    description:
      'Master descriptive statistics, probability, and statistical thinking — the foundation of data science.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Calculate mean, median, mode, variance, and standard deviation',
      'Explain probability distributions: normal, binomial, Poisson',
      'Apply the central limit theorem',
      'Calculate and interpret correlations',
      'Distinguish descriptive from inferential statistics',
    ],
  },
  {
    slug: 'ds-python-for-ds',
    title: 'Python for Data Science',
    description:
      "Use Python's data science stack — NumPy, pandas, and Matplotlib — to analyze real datasets.",
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use NumPy arrays for numerical computation',
      'Load and manipulate tabular data with pandas DataFrames',
      'Clean messy data: handle missing values, duplicates, type conversions',
      'Visualize data with Matplotlib and Seaborn',
      'Apply groupby and pivot_table for aggregated analysis',
    ],
  },
  {
    slug: 'ds-eda',
    title: 'Exploratory Data Analysis (EDA)',
    description:
      'Systematically explore datasets to find patterns, anomalies, and hypotheses.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply univariate analysis: distributions, outliers, missing rates',
      'Apply bivariate analysis: correlations, scatterplots, crosstabs',
      'Detect and handle outliers appropriately',
      'Identify data quality issues that need cleaning',
      'Generate EDA reports with Sweetviz or ydata-profiling',
    ],
  },
  {
    slug: 'ds-hypothesis-testing',
    title: 'Hypothesis Testing',
    description:
      'Test statistical hypotheses — t-tests, chi-square, ANOVA, and p-value interpretation.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Formulate null and alternative hypotheses',
      'Apply t-tests for comparing means',
      'Apply chi-square tests for categorical data',
      'Interpret p-values and statistical significance correctly',
      'Understand statistical power and sample size calculations',
    ],
  },
  {
    slug: 'ds-ab-testing',
    title: 'A/B Testing',
    description:
      'Design, run, and analyze A/B tests to make data-driven product decisions.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Design an A/B test with clear hypothesis and metric',
      'Calculate required sample size for statistical power',
      'Implement randomization and avoid selection bias',
      'Analyze A/B test results with z-tests and t-tests',
      'Avoid peeking problems and multiple testing pitfalls',
    ],
  },
  {
    slug: 'ds-machine-learning',
    title: 'Machine Learning for Data Scientists',
    description:
      'Apply supervised and unsupervised ML algorithms to real data science problems.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Train linear regression, logistic regression, and decision trees',
      'Apply ensemble methods: random forests, gradient boosting (XGBoost)',
      'Evaluate models: cross-validation, precision, recall, AUC-ROC',
      'Apply feature engineering and feature selection',
      'Use scikit-learn pipelines for reproducible ML workflows',
    ],
  },
  {
    slug: 'ds-feature-engineering',
    title: 'Feature Engineering',
    description:
      'Create features that make models smarter — encoding, scaling, interactions, and domain-specific features.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply one-hot encoding and target encoding for categorical features',
      'Scale features with StandardScaler and MinMaxScaler',
      'Create interaction terms and polynomial features',
      'Apply log transformations for skewed distributions',
      'Use feature importance for selection and model interpretation',
    ],
  },
  {
    slug: 'ds-causal-inference',
    title: 'Causal Inference',
    description:
      'Move beyond correlation to causation — difference-in-differences, instrumental variables, and causal graphs.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 35,
    learningObjectives: [
      'Distinguish correlation from causation with causal graphs (DAGs)',
      'Apply difference-in-differences for observational causal analysis',
      'Use propensity score matching to control for confounders',
      'Apply regression discontinuity design',
      'Design quasi-experiments when A/B testing is not possible',
    ],
  },
  {
    slug: 'ds-forecasting',
    title: 'Time Series & Forecasting',
    description:
      'Forecast future values with ARIMA, Prophet, and deep learning approaches.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply time series decomposition: trend, seasonality, residuals',
      'Use ARIMA for stationary time series forecasting',
      'Apply Facebook Prophet for business time series with seasonality',
      'Use LSTM or temporal convolutional networks for DL forecasting',
      'Evaluate forecast quality with MAPE, RMSE, and pinball loss',
    ],
  },
  {
    slug: 'ds-communication',
    title: 'Data Storytelling & Communication',
    description:
      'Communicate data insights effectively to non-technical stakeholders through storytelling and visualization.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Structure data analyses as compelling narratives',
      'Choose appropriate chart types for different data types',
      'Build interactive dashboards with Plotly Dash or Streamlit',
      'Apply the Pyramid Principle for executive communication',
      'Present model results to non-technical audiences clearly',
    ],
  },
  {
    slug: 'ds-clustering-dimensionality',
    title: 'Clustering & Dimensionality Reduction',
    description:
      'Discover structure in unlabeled data with clustering algorithms and compress high-dimensional feature spaces for visualization and modeling.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Compare k-means, DBSCAN, and hierarchical clustering by their assumptions and failure modes on non-convex or varying-density clusters',
      'Select cluster count using the elbow method, silhouette score, and the gap statistic rather than guessing k',
      'Apply PCA to decorrelate features and quantify retained variance via the explained-variance ratio',
      'Use t-SNE and UMAP for nonlinear visualization while avoiding misreading inter-cluster distances and perplexity artifacts',
      'Diagnose the curse of dimensionality and explain why distance-based methods degrade as feature count grows',
    ],
  },
  {
    slug: 'ds-data-pipelines-scale',
    title: 'Data Pipelines & Processing at Scale',
    description:
      'Build reproducible, fault-tolerant data pipelines that process datasets larger than memory using distributed engines and workflow orchestrators.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 35,
    learningObjectives: [
      'Contrast Spark and Dask execution models, explaining lazy evaluation, the DAG scheduler, and partition-level parallelism',
      'Diagnose and mitigate data skew and shuffle bottlenecks using partitioning, broadcast joins, and salting',
      'Orchestrate dependency-aware pipelines in Airflow or Dagster with idempotent tasks, retries, and backfills',
      'Choose columnar storage (Parquet) and partitioning layouts to enable predicate pushdown and partition pruning',
      'Design incremental and idempotent ETL to avoid duplicate writes and recover safely from partial failures',
    ],
  },
  {
    slug: 'ds-mlops-deployment',
    title: 'Model Deployment & MLOps',
    description:
      'Take models from notebook to production with serving infrastructure, experiment tracking, and monitoring for drift and degradation.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 35,
    learningObjectives: [
      'Package models as reproducible artifacts and serve them via REST or gRPC with batching to balance latency and throughput',
      'Track experiments, parameters, and lineage using MLflow or Weights & Biases for reproducibility and rollback',
      'Detect data drift and concept drift in production using population stability index and prediction-distribution monitoring',
      'Eliminate training-serving skew by sharing feature-transformation logic, often via a feature store',
      'Implement safe rollout strategies such as shadow deployments and canary releases with automated rollback triggers',
    ],
  },
  {
    slug: 'ds-recommender-systems',
    title: 'Recommender Systems',
    description:
      'Build personalized ranking and recommendation systems using collaborative filtering, matrix factorization, and hybrid retrieval-and-ranking architectures.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 35,
    learningObjectives: [
      'Contrast content-based, collaborative-filtering, and hybrid approaches and identify which fits sparse or cold-start data',
      'Implement matrix factorization with implicit feedback and regularization to learn latent user and item embeddings',
      'Design a two-stage candidate-generation-then-ranking pipeline to serve recommendations under tight latency budgets',
      'Mitigate cold-start and popularity-bias failure modes using side features and exploration strategies',
      'Evaluate ranking quality offline with precision@k, recall@k, and NDCG, and validate gains with online A/B tests',
    ],
  },
  {
    slug: 'ds-interpretability-fairness',
    title: 'Model Interpretability & Fairness',
    description:
      'Explain model predictions and audit for bias using attribution methods and quantitative fairness metrics.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply SHAP and LIME to produce local and global feature attributions, and explain their additive and surrogate-model assumptions',
      'Generate partial dependence and individual conditional expectation plots while accounting for correlated-feature distortions',
      'Quantify bias with demographic parity, equalized odds, and disparate impact, and explain why they can be mutually unsatisfiable',
      'Apply pre-, in-, and post-processing mitigation techniques such as reweighting and threshold adjustment, noting accuracy trade-offs',
      'Detect proxy discrimination where seemingly neutral features encode protected attributes',
    ],
  },
];
