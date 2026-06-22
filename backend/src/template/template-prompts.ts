const CATEGORIES = [
  'E-Commerce',
  'Fintech',
  'Infrastructure',
  'IoT',
  'ML/AI',
  'Marketplace',
  'Media',
  'Real-Time',
  'SaaS',
  'Social',
];

/**
 * Returns the call-invariant template-generation system prompt (instructions +
 * JSON schema + guidelines). It contains NO per-request data so it stays a
 * stable, cacheable prefix — the user's description is supplied separately in
 * the user message. Pass this as the `static` block of `chatWithCustomPrompt`
 * so Anthropic serves the ~85-line schema from cache instead of re-billing it
 * on every call.
 */
export function buildTemplateGenerationPrompt(): string {
  return `You are a senior solutions architect. The user wants to build a system. Generate a complete architecture template.

Respond with ONLY this JSON (no extra text):

\`\`\`json
{
  "name": "<short professional name, e.g. 'E-Commerce Platform', 'Real-Time Chat Application'>",
  "description": "<2-3 sentence description of what this system does and its key capabilities>",
  "category": "<one of: ${CATEGORIES.join(', ')}>",
  "difficulty": "<one of: starter, intermediate, advanced>",
  "tags": ["<3-6 relevant tags, e.g. 'microservices', 'payments', 'websocket'>"],
  "designJson": {
    "summary": "<2-3 sentence high-level architecture summary explaining the approach and key patterns used>",
    "components": [
      {
        "name": "<component name, e.g. 'API Gateway'>",
        "type": "<gateway|service|database|cache|queue|search|cdn|storage>",
        "description": "<what this component does>",
        "technology": "<specific tech, e.g. 'Node.js + Express', 'PostgreSQL', 'Redis'>",
        "responsibilities": ["<responsibility 1>", "<responsibility 2>", "<responsibility 3>"],
        "communicatesWith": ["<other component name>"]
      }
    ],
    "diagrams": {
      "architecture": "<Mermaid graph TD diagram showing all components and connections>",
      "sequence": "<Mermaid sequenceDiagram showing the primary user flow>",
      "dataFlow": "<Mermaid graph LR showing data flow through the system>"
    },
    "databaseDesign": {
      "recommendation": "<1-2 sentence database strategy recommendation>",
      "databases": [
        {
          "name": "<DB name>",
          "type": "<PostgreSQL|MongoDB|Redis|Cassandra|DynamoDB|Elasticsearch|etc.>",
          "purpose": "<why this DB is used>",
          "schema": "<key tables/collections/keys>",
          "scalingStrategy": "<how to scale this DB>"
        }
      ]
    },
    "apiContracts": [
      {
        "endpoint": "<HTTP method + path, e.g. 'GET /api/v1/products'>",
        "method": "<GET|POST|PUT|DELETE|WS>",
        "description": "<what this endpoint does>",
        "service": "<which component handles this>",
        "requestBody": "<request format or 'None'>",
        "responseBody": "<response format>"
      }
    ],
    "scalingNotes": {
      "strategy": "<overall scaling approach>",
      "bottlenecks": ["<potential bottleneck 1>", "<potential bottleneck 2>"],
      "caching": "<caching strategy with TTLs>",
      "loadBalancing": "<LB approach>",
      "estimatedCapacity": "<rough capacity estimate, e.g. '10K RPS on 3 instances'>"
    },
    "tradeoffs": [
      {
        "decision": "<what was chosen>",
        "alternatives": ["<alternative 1>", "<alternative 2>"],
        "reasoning": "<why this was chosen>",
        "risks": "<risks of this choice>"
      }
    ],
    "techStack": {
      "frontend": "<frontend tech>",
      "backend": "<backend tech>",
      "databases": "<DB technologies>",
      "infrastructure": "<cloud/infra tech>",
      "monitoring": "<monitoring tools>",
      "reasoning": "<why this stack>"
    }
  }
}
\`\`\`

Guidelines:
- Generate 4-8 components that reflect a realistic production architecture
- Mermaid diagrams must be valid Mermaid syntax (use graph TD for architecture, sequenceDiagram for sequence, graph LR for data flow)
- Include 3-6 API contracts covering the most important endpoints
- Include 2-3 meaningful tradeoff decisions
- The architecture should be production-ready, not a toy example
- Pick the most specific category from the list
- Difficulty: starter (simple, 2-3 services), intermediate (4-6 services, some complexity), advanced (6+ services, complex patterns)
- Tags should be lowercase, relevant technical keywords`;
}
