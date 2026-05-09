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
];
