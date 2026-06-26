import type { TopicConfig } from './topics.config';

export const RECOMMENDER_SYSTEMS_TOPICS: TopicConfig[] = [
  {
    slug: 'recsys-intro',
    title: 'Recommender Systems Introduction',
    description:
      'Understand the business value and core approaches of recommender systems.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain why recommendations matter (Netflix, Spotify, Amazon)',
      'Distinguish collaborative filtering, content-based, and hybrid approaches',
      'Define the cold-start problem for new users and items',
      'Understand the feedback types: explicit ratings vs implicit signals',
      'Identify key RecSys metrics: precision@k, recall@k, NDCG',
    ],
  },
  {
    slug: 'recsys-collaborative-filtering',
    title: 'Collaborative Filtering',
    description:
      'Build recommendations based on user-item interaction patterns.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement user-based collaborative filtering',
      "Apply item-based collaborative filtering (Amazon's approach)",
      'Handle sparsity in user-item matrices',
      'Apply cosine similarity for user/item comparison',
      'Evaluate collaborative filtering with leave-one-out cross-validation',
    ],
  },
  {
    slug: 'recsys-content-based',
    title: 'Content-Based Filtering',
    description:
      'Recommend items based on their features and user preference profiles.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Build item feature vectors from metadata',
      'Create user preference profiles from past interactions',
      'Apply TF-IDF for text content-based filtering',
      'Use cosine similarity for content-based recommendations',
      'Handle the over-specialization problem in content-based filtering',
    ],
  },
  {
    slug: 'recsys-matrix-factorization',
    title: 'Matrix Factorization',
    description:
      'Decompose the user-item matrix into latent factors for scalable collaborative filtering.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain matrix factorization and latent factor models',
      'Implement Singular Value Decomposition (SVD)',
      'Apply Alternating Least Squares (ALS) for implicit feedback',
      'Use the Surprise library for matrix factorization',
      'Tune regularization to prevent overfitting',
    ],
  },
  {
    slug: 'recsys-deep-learning',
    title: 'Deep Learning for RecSys',
    description:
      'Apply neural networks for recommendations — NCF, Wide & Deep, and sequence-based models.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 35,
    learningObjectives: [
      'Build a Neural Collaborative Filtering (NCF) model',
      'Apply embedding layers for user and item representations',
      'Use Wide & Deep for memorization + generalization',
      'Build sequential recommenders with GRU or SASRec',
      'Apply two-tower models for large-scale retrieval',
    ],
  },
  {
    slug: 'recsys-embedding-retrieval',
    title: 'Embedding-Based Retrieval',
    description:
      'Scale recommendations to millions of items with approximate nearest neighbor retrieval.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Generate user and item embeddings from interaction data',
      'Index embeddings with FAISS for fast ANN search',
      'Apply product quantization for memory-efficient indexing',
      'Build a candidate retrieval + ranking pipeline',
      'Deploy embedding-based retrieval with Pinecone or Weaviate',
    ],
  },
  {
    slug: 'recsys-contextual',
    title: 'Contextual & Session-Based Recommendations',
    description:
      'Incorporate context — time, location, device, session — for situational recommendations.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply time-decay to reduce weight of old interactions',
      'Build session-based recommendations with transformer models',
      'Incorporate location and device context into feature vectors',
      'Use contextual bandits for real-time contextual adaptation',
      'Design session recommendation for e-commerce and streaming',
    ],
  },
  {
    slug: 'recsys-evaluation',
    title: 'Evaluating Recommender Systems',
    description:
      'Measure recommendation quality rigorously — offline metrics, online experiments, and business KPIs.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Compute NDCG@k, precision@k, recall@k, and MRR',
      'Apply temporal splitting for realistic offline evaluation',
      'Design A/B tests for recommender system experiments',
      'Measure beyond accuracy: diversity, serendipity, coverage, fairness',
      'Connect recommendation metrics to business KPIs (CTR, revenue)',
    ],
  },
  {
    slug: 'recsys-production',
    title: 'RecSys in Production',
    description:
      'Architect and operate recommendation systems at scale — retrieval, ranking, and serving.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 35,
    learningObjectives: [
      'Design the retrieval-ranking-reranking pipeline',
      'Serve recommendations in real time with feature stores',
      'Apply multi-armed bandits for exploration vs exploitation',
      'Handle A/B test interference in recommendation experiments',
      'Monitor recommendation quality drift in production',
    ],
  },
  {
    slug: 'recsys-fairness',
    title: 'Fairness & Ethics in RecSys',
    description:
      'Address bias, fairness, and filter bubbles in recommendation systems.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Identify sources of bias: popularity bias, exposure bias, feedback loops',
      'Apply popularity debiasing techniques',
      'Measure and optimize for diversity to break filter bubbles',
      'Apply fairness constraints for underrepresented groups',
      'Design responsible recommendation policies',
    ],
  },
  {
    slug: 'recsys-learning-to-rank',
    title: 'Learning to Rank',
    description:
      'Train ranking models that directly optimize ordering quality using pointwise, pairwise, and listwise objectives.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 32,
    learningObjectives: [
      'Contrast pointwise, pairwise, and listwise loss formulations and their gradient behavior',
      'Train gradient-boosted ranking models with LambdaMART in LightGBM or XGBoost',
      'Optimize differentiable surrogates of NDCG such as LambdaRank and ApproxNDCG',
      'Engineer query-item ranking features and handle position bias in click logs',
      "Calibrate ranker scores and reconcile them with the candidate retriever's recall ceiling",
    ],
  },
  {
    slug: 'recsys-bandits-online-learning',
    title: 'Bandits & Online Learning',
    description:
      'Balance exploration and exploitation in live recommendation loops using multi-armed and contextual bandit algorithms.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 33,
    learningObjectives: [
      'Compare epsilon-greedy, UCB, and Thompson sampling on regret and convergence',
      'Implement LinUCB and contextual Thompson sampling for feature-conditioned arms',
      'Apply off-policy evaluation with inverse propensity scoring and doubly robust estimators',
      'Mitigate delayed-reward and feedback-loop bias in streaming interaction data',
      'Diagnose cold-start and non-stationarity failure modes and apply sliding-window resets',
    ],
  },
  {
    slug: 'recsys-feature-store',
    title: 'Feature Engineering & Feature Stores',
    description:
      'Build and serve consistent recommendation features across training and inference to eliminate skew.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Engineer user, item, and cross features including counters, recency, and aggregations',
      'Design point-in-time-correct training datasets to prevent label leakage',
      'Operate online and offline feature stores with Feast, Tecton, or DynamoDB',
      'Eliminate training-serving skew through shared transformation logic',
      'Manage feature freshness, TTLs, and backfill strategies under latency budgets',
    ],
  },
  {
    slug: 'recsys-graph-gnn',
    title: 'Graph-Based & GNN Recommenders',
    description:
      'Model users, items, and their interactions as a graph and learn embeddings with graph neural networks.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 34,
    learningObjectives: [
      'Represent user-item interactions as a bipartite graph for message passing',
      'Apply LightGCN and PinSage convolutions to propagate collaborative signal',
      'Scale GNN training with neighbor sampling and mini-batch graph construction',
      'Incorporate side information and knowledge-graph edges into node embeddings',
      'Handle oversmoothing and scalability failure modes in deep graph layers',
    ],
  },
  {
    slug: 'recsys-reranking-business-rules',
    title: 'Reranking & Business Rules',
    description:
      'Apply a final reranking stage that enforces diversity, freshness, and business constraints on top of model scores.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 28,
    learningObjectives: [
      'Apply Maximal Marginal Relevance and determinantal point processes for diversity',
      'Enforce hard and soft business constraints such as inventory, contracts, and blocklists',
      'Balance relevance, freshness, and exploration in a single reranking objective',
      'Implement slot-level constraints and deduplication across a recommendation feed',
      'Measure the relevance-versus-diversity trade-off and tune it against business KPIs',
    ],
  },
];
