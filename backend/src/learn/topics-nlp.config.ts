import type { TopicConfig } from './topics.config';

export const NLP_TOPICS: TopicConfig[] = [
  {
    slug: 'nlp-text-preprocessing',
    title: 'Text Preprocessing & Tokenization',
    description:
      'Transform raw text into machine-readable form — tokenization, normalization, stemming, and lemmatization.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply tokenization (word, sentence, subword) to text data',
      'Normalize text: lowercasing, punctuation removal, stopword filtering',
      'Apply stemming (Porter) and lemmatization (spaCy)',
      'Handle multilingual text preprocessing',
      'Use the Hugging Face tokenizers library',
    ],
  },
  {
    slug: 'nlp-text-representation',
    title: 'Text Representation: Bag of Words to Embeddings',
    description:
      'Represent text numerically — from bag-of-words and TF-IDF to dense word embeddings.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Create a Bag-of-Words representation',
      'Apply TF-IDF weighting for relevance scoring',
      'Use Word2Vec and GloVe pre-trained embeddings',
      'Explain how word embeddings capture semantic meaning',
      'Apply embeddings for text similarity with cosine distance',
    ],
  },
  {
    slug: 'nlp-sentiment-analysis',
    title: 'Sentiment Analysis',
    description:
      'Classify text as positive, negative, or neutral — from rule-based to deep learning approaches.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Implement rule-based sentiment with VADER',
      'Train a logistic regression sentiment classifier',
      'Apply a pre-trained BERT model for sentiment classification',
      'Evaluate sentiment models with precision, recall, F1',
      'Handle sarcasm and domain-specific sentiment challenges',
    ],
  },
  {
    slug: 'nlp-ner',
    title: 'Named Entity Recognition (NER)',
    description:
      'Extract entities (persons, organizations, locations) from text using sequence labeling models.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain the NER task and BIO tagging scheme',
      'Use spaCy for off-the-shelf NER',
      'Fine-tune a BERT-based NER model with Hugging Face',
      'Evaluate NER models with entity-level F1',
      'Apply NER to information extraction pipelines',
    ],
  },
  {
    slug: 'nlp-transformers',
    title: 'Transformers & BERT',
    description:
      'Understand the transformer architecture and BERT family models — the foundation of modern NLP.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the transformer architecture: self-attention, multi-head attention, positional encoding',
      'Distinguish encoder (BERT) vs decoder (GPT) vs encoder-decoder (T5) models',
      'Fine-tune BERT for text classification with Hugging Face Trainer',
      'Apply tokenizer padding, truncation, and attention masks',
      'Use sentence-transformers for semantic similarity',
    ],
  },
  {
    slug: 'nlp-text-generation',
    title: 'Text Generation & Language Models',
    description:
      'Build text generation systems with autoregressive language models.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain autoregressive language modeling (next token prediction)',
      'Use GPT-2 for text generation with Hugging Face',
      'Apply greedy, beam search, and sampling decoding strategies',
      'Control generation with temperature, top-k, and top-p sampling',
      'Apply LLMs for summarization, translation, and QA',
    ],
  },
  {
    slug: 'nlp-information-extraction',
    title: 'Information Extraction & Text Classification',
    description:
      'Extract structured information from unstructured text — relation extraction, document classification.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Implement document classification with fine-tuned BERT',
      'Apply relation extraction for knowledge graph construction',
      'Use zero-shot and few-shot classification with LLMs',
      'Build a text classification pipeline with scikit-learn and spaCy',
      'Handle class imbalance in text classification',
    ],
  },
  {
    slug: 'nlp-search',
    title: 'Semantic Search & RAG',
    description:
      'Build semantic search systems with dense retrievers and Retrieval-Augmented Generation.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 35,
    learningObjectives: [
      'Build a dense passage retrieval system with bi-encoders',
      'Index embeddings for approximate nearest neighbor search (FAISS)',
      'Implement a RAG pipeline with an LLM + retriever',
      'Apply hybrid search: dense + sparse (BM25)',
      'Evaluate retrieval quality with MRR and NDCG',
    ],
  },
  {
    slug: 'nlp-llm-fine-tuning',
    title: 'LLM Fine-Tuning & PEFT',
    description:
      'Fine-tune large language models efficiently with LoRA, QLoRA, and PEFT techniques.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 40,
    learningObjectives: [
      'Apply LoRA (Low-Rank Adaptation) for efficient fine-tuning',
      'Use QLoRA for fine-tuning quantized models on consumer GPUs',
      'Prepare instruction tuning datasets (JSONL format)',
      'Fine-tune Llama or Mistral with Hugging Face PEFT',
      'Evaluate fine-tuned models on domain benchmarks',
    ],
  },
  {
    slug: 'nlp-production',
    title: 'NLP Systems in Production',
    description:
      'Deploy and serve NLP models efficiently — batching, quantization, and model serving.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Serve transformer models with TorchServe or Triton Inference Server',
      'Apply INT8 quantization to reduce model size and latency',
      'Use vLLM for high-throughput LLM serving',
      'Monitor NLP model quality drift in production',
      'Build an NLP data labeling and feedback loop pipeline',
    ],
  },
  {
    slug: 'nlp-machine-translation',
    title: 'Neural Machine Translation',
    description:
      'Build sequence-to-sequence translation systems with encoder-decoder transformers, handling subword vocabularies and decoding constraints.',
    level: 'INTERMEDIATE',
    order: 11,
    estimatedMinutes: 32,
    learningObjectives: [
      'Train an encoder-decoder transformer (e.g. MarianMT, T5) for translation with cross-attention',
      'Build shared subword vocabularies using BPE and SentencePiece to handle rare and OOV tokens',
      'Apply beam search with length normalization and coverage penalties to reduce repetition and truncation',
      'Evaluate translation quality with BLEU, chrF, and COMET, and explain why BLEU misjudges paraphrase',
      "Diagnose failure modes like hallucinated content, exposure bias, and degradation on low-resource language pairs",
    ],
  },
  {
    slug: 'nlp-topic-modeling',
    title: 'Topic Modeling & Document Clustering',
    description:
      'Discover latent themes in large document collections using probabilistic and embedding-based clustering, then evaluate and label the resulting topics.',
    level: 'INTERMEDIATE',
    order: 12,
    estimatedMinutes: 28,
    learningObjectives: [
      'Fit Latent Dirichlet Allocation and explain the generative process behind document-topic and topic-word distributions',
      'Build embedding-based topic models with BERTopic combining UMAP dimensionality reduction and HDBSCAN clustering',
      'Tune topic count and granularity using coherence (c_v, UMass) instead of perplexity',
      "Apply c-TF-IDF to extract representative keywords and human-readable labels per cluster",
      'Compare trade-offs between LDA interpretability and embedding-model semantic quality on short noisy text',
    ],
  },
  {
    slug: 'nlp-evaluation-benchmarking',
    title: 'NLP Evaluation & Benchmarking',
    description:
      'Design rigorous evaluation for NLP and LLM systems beyond accuracy, covering benchmark leakage, statistical significance, and model-graded scoring.',
    level: 'ADVANCED',
    order: 13,
    estimatedMinutes: 30,
    learningObjectives: [
      'Select task-appropriate metrics (F1, ROUGE, BERTScore, exact match) and explain what each over- and under-penalizes',
      'Detect and mitigate train-test contamination and benchmark leakage in pretrained-model evaluation',
      'Apply bootstrap resampling and paired significance tests to decide whether a model delta is real',
      'Build LLM-as-judge pipelines and quantify their bias, position effects, and agreement with human raters',
      "Interpret aggregate suites like GLUE, SuperGLUE, and MMLU while accounting for their saturation and construct-validity limits",
    ],
  },
  {
    slug: 'nlp-attention-long-context',
    title: 'Attention Internals & Long-Context Models',
    description:
      'Examine the mechanics and quadratic cost of self-attention, and the architectural techniques that extend transformers to long sequences efficiently.',
    level: 'ADVANCED',
    order: 14,
    estimatedMinutes: 34,
    learningObjectives: [
      'Derive the O(n^2) time and memory cost of scaled dot-product attention and locate the KV-cache bottleneck during decoding',
      'Compare sparse and linear attention variants (Longformer, BigBird, Performer) and the approximations each makes',
      'Explain FlashAttention tiling and recomputation to cut HBM traffic without changing the output',
      'Contrast positional schemes (absolute, ALiBi, RoPE) and how each affects extrapolation beyond training length',
      "Apply GQA and multi-query attention to shrink KV-cache size and analyze the resulting quality-throughput trade-off",
    ],
  },
  {
    slug: 'nlp-alignment-rlhf',
    title: 'LLM Alignment, RLHF & Safety',
    description:
      'Understand how base language models are aligned to human preferences via reward modeling, RLHF, and DPO, plus the safety failure modes that remain.',
    level: 'ADVANCED',
    order: 15,
    estimatedMinutes: 35,
    learningObjectives: [
      'Trace the alignment pipeline from supervised fine-tuning through preference data collection to policy optimization',
      'Train a reward model from pairwise preferences and explain reward hacking and over-optimization (Goodhart) risks',
      'Compare PPO-based RLHF against DPO and explain why DPO removes the explicit reward model and rollout loop',
      'Apply the KL penalty to the reference policy and reason about the alignment-tax trade-off it controls',
      "Identify residual safety failures such as jailbreaks, sycophancy, and prompt injection, and design red-teaming evaluations for them",
    ],
  },
];
