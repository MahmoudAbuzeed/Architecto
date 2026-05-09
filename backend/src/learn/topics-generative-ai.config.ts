import type { TopicConfig } from './topics.config';

export const GENERATIVE_AI_TOPICS: TopicConfig[] = [
  {
    slug: 'genai-llm-intro',
    title: 'LLMs: How They Work',
    description:
      'Understand how large language models like GPT-4, Claude, and Llama are built and how they generate text.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain transformer-based LLMs at a high level',
      'Understand tokenization and context windows',
      'Describe pre-training, instruction tuning, and RLHF',
      'Explain temperature, top-p, and sampling parameters',
      'Identify different LLM families: GPT, Claude, Llama, Mistral',
    ],
  },
  {
    slug: 'genai-prompt-engineering',
    title: 'Prompt Engineering',
    description:
      'Write prompts that get reliable, high-quality outputs from LLMs.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Apply zero-shot, one-shot, and few-shot prompting',
      'Use chain-of-thought (CoT) prompting for reasoning tasks',
      'Apply structured output prompting (JSON mode)',
      'Implement role-based prompting for personas',
      'Test and iterate on prompts systematically',
    ],
  },
  {
    slug: 'genai-llm-apis',
    title: 'Working with LLM APIs',
    description:
      'Use OpenAI, Anthropic, and open-source LLM APIs to build AI-powered applications.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 20,
    learningObjectives: [
      'Use the OpenAI Chat Completions API',
      'Apply the Anthropic Claude API',
      'Handle streaming responses for real-time output',
      'Manage API costs with caching and token optimization',
      'Use LiteLLM for a unified interface across LLM providers',
    ],
  },
  {
    slug: 'genai-rag',
    title: 'Retrieval-Augmented Generation (RAG)',
    description:
      'Build RAG systems that ground LLM responses in your own data.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the RAG architecture: retrieve then generate',
      'Build a RAG pipeline with LangChain or LlamaIndex',
      'Chunk and embed documents for vector storage',
      'Retrieve relevant chunks with semantic similarity search',
      'Evaluate RAG quality with RAGAS metrics',
    ],
  },
  {
    slug: 'genai-vector-dbs',
    title: 'Vector Databases',
    description:
      'Store and query embeddings efficiently with Pinecone, Weaviate, Chroma, and pgvector.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain vector embeddings and approximate nearest neighbor search',
      'Set up and use Pinecone for production vector storage',
      'Use Chroma for local development and testing',
      'Apply metadata filtering alongside vector search',
      'Compare vector databases: Pinecone, Weaviate, Qdrant, pgvector',
    ],
  },
  {
    slug: 'genai-agents',
    title: 'AI Agents & Tool Use',
    description:
      'Build LLM agents that use tools, search the web, and take actions to complete tasks.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain the ReAct pattern for tool-using agents',
      'Build an agent with function calling (OpenAI, Claude)',
      'Define and register custom tools for agents',
      'Implement multi-agent systems with LangGraph',
      'Handle agent errors, retries, and infinite loops',
    ],
  },
  {
    slug: 'genai-fine-tuning',
    title: 'Fine-Tuning LLMs',
    description:
      'Fine-tune LLMs for specific tasks and domains — instruction tuning, domain adaptation, and LoRA.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 35,
    learningObjectives: [
      'Prepare instruction fine-tuning datasets (system + user + assistant format)',
      'Fine-tune Llama or Mistral with Hugging Face PEFT + LoRA',
      'Apply QLoRA for fine-tuning on consumer GPUs',
      'Evaluate fine-tuned models on benchmarks',
      'Push fine-tuned adapters to Hugging Face Hub',
    ],
  },
  {
    slug: 'genai-evaluation',
    title: 'LLM Evaluation',
    description:
      'Evaluate LLM applications rigorously — human evaluation, LLM-as-judge, and automated benchmarks.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply LLM-as-judge for automated response evaluation',
      'Design human evaluation rubrics for GenAI products',
      'Use RAGAS for RAG pipeline evaluation',
      'Benchmark LLMs with MMLU, HumanEval, and HellaSwag',
      'Build a continuous evaluation pipeline for GenAI features',
    ],
  },
  {
    slug: 'genai-guardrails',
    title: 'Guardrails & LLM Safety',
    description:
      'Build safe GenAI applications — prompt injection prevention, content filtering, and output validation.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Detect and prevent prompt injection attacks',
      'Apply NEMO Guardrails or Guardrails.ai for output control',
      'Implement content moderation with OpenAI Moderation API',
      'Apply Constitutional AI principles for safe outputs',
      'Build a red-teaming process for GenAI applications',
    ],
  },
  {
    slug: 'genai-production',
    title: 'GenAI in Production',
    description:
      'Deploy and operate GenAI applications at scale — latency, cost, observability, and reliability.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply semantic caching to reduce LLM API costs',
      'Use streaming for perceived performance improvements',
      'Implement prompt versioning and A/B testing',
      'Monitor LLM latency, cost, and quality in production',
      'Apply LLM gateway patterns (Kong AI Gateway, Portkey)',
    ],
  },
];
