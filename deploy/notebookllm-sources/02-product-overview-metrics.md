# Architecto - Product Overview & Technical Metrics

## Product Summary

Architecto is the first AI-powered platform that unifies system design, learning, codebase analysis, and interview preparation into a single workspace. It serves individual developers, engineering teams, and enterprises looking to standardize architecture practices, upskill teams, and streamline system design workflows.

**Tagline:** "Design. Learn. Analyze. Interview."
**Full tagline:** "Like Architecto, but for your architecture. One AI-powered workspace to design production-ready systems, learn at your pace, scan your codebase, and ace system design interviews."

---

## Product Metrics & Scale

### Content Scale
- **121 learning categories** organized across 10 knowledge branches
- **32+ interview questions** across Easy, Medium, and Hard difficulty
- **11 template categories** with pre-built architecture patterns
- **11 gallery categories** for community designs
- **20+ supported languages** including Arabic dialects
- **3 difficulty levels** per learning category: Beginner, Intermediate, Advanced
- **4 learning phases** per topic with assessments
- **7 design scoring dimensions**
- **6 interview scoring dimensions**

### Platform Architecture
- **50+ database models** in PostgreSQL schema
- **45 frontend page components**
- **8 backend modules:** Auth, Chat, Design, Learn, Interview, Subscription, Admin, Team
- **87 files** in the Learn module alone (17,000+ lines of code)
- **Real-time streaming** via Server-Sent Events (SSE)

### AI Integration
- **Claude Sonnet** for standard interactions (cost-effective, fast)
- **Claude Opus** for priority users (Pro+, Team, Enterprise)
- **Streaming responses** for real-time AI interaction
- **Context-aware generation** that adapts to user requirements
- Token tracking and cost analytics per model

---

## Pricing & Plans

### Free - $0/month
- 50,000 monthly credits
- 3 design sessions
- 1 architecture analysis
- Basic learning (assessment only)
- Community gallery access

### Pro - $29/month (Launch: $15/month)
- 1,430,000 monthly credits
- Unlimited design sessions
- Unlimited architecture analyses
- Full learning curriculum (121 categories)
- 5 mock interviews/month
- All IaC export formats
- Design scoring & versioning
- Priority email support
- **Annual: $290/year (2 months free)**

### Pro+ - $49/month (Launch: $25/month)
- 2,420,000 monthly credits
- Everything in Pro
- Unlimited interview prep
- Priority AI (Claude Opus for all modes)
- CI/CD integration (1 repo)
- Architecture intelligence benchmarks
- Priority support
- **Annual: $490/year**

### Team - $149/month (Launch: $110/month)
- 7,360,000 base + 1,470,000 credits per seat
- 5 team seats included
- Everything in Pro+
- Shared design workspace with comment threads
- Architecture Decision Records (ADRs)
- CI/CD integration (unlimited repos)
- Architecture intelligence & benchmarks
- Dedicated support
- **Annual: $1,490/year**

### Enterprise - Custom Pricing
- Custom seat counts (unlimited)
- Custom credit allocation per seat
- Custom billing cycles
- Custom contract terms
- All features unlocked
- SSO + audit logs
- Dedicated account management
- On-premise analysis option

### Credit Top-Ups (One-Time Purchases)
| Pack | Price | Credits |
|------|-------|---------|
| Small | $4.99 | 250,000 |
| Medium | $9.99 | 500,000 |
| Large | $19.99 | 1,000,000 |

---

## Technology Stack

### Backend
| Component | Technology | Version |
|-----------|-----------|---------|
| Framework | NestJS | 11.0.1 |
| ORM | Prisma | 5.22.0 |
| Database | PostgreSQL | 16 |
| Language | TypeScript | 5.x |
| Auth | JWT + Passport | - |
| OAuth | Google OAuth 2.0 | - |
| Payments | Lemon Squeezy | - |
| Email | Resend (SMTP) | - |
| AI | Anthropic Claude API | - |

### Frontend
| Component | Technology | Version |
|-----------|-----------|---------|
| Framework | React | 19.2.0 |
| Build Tool | Vite | 7.3.1 |
| Styling | TailwindCSS | 4.1 |
| State | Zustand | 5.0 |
| Components | shadcn/ui | - |
| Diagrams | Mermaid | 10.9 |
| Graphs | React Flow | 12 |
| Whiteboard | Excalidraw | - |
| Code Editor | Monaco Editor | - |
| Animations | Framer Motion | - |

### Infrastructure
| Component | Technology |
|-----------|-----------|
| Compute | AWS ECS (Fargate) |
| Database | AWS RDS PostgreSQL |
| CDN | AWS CloudFront |
| Storage | AWS S3 |
| DNS | AWS Route 53 |
| Containers | Docker |
| CI/CD | Docker Compose |
| CLI | tsup + ESM |

---

## Design Mode Outputs

When a user describes their system, Architecto generates:

1. **Architecture Diagram** - Mermaid-based system component visualization with data flows
2. **Tech Stack Recommendations** - Frontend, backend, database, infrastructure, messaging
3. **Database Schema Design** - Entity relationships, indexing strategies, normalization
4. **API Contracts** - OpenAPI specifications, GraphQL schemas, request/response examples
5. **Infrastructure as Code** - Terraform, CloudFormation, Pulumi, Docker configurations
6. **Scaling Strategy** - Horizontal scaling, caching, load balancing, database optimization
7. **Trade-off Analysis** - Pros/cons of architectural choices, cost vs. performance
8. **Design Score** - 7-dimension assessment (Reliability, Scalability, Security, Cost, Maintainability, Performance, Overall)

---

## Interview Mode Capabilities

### Question Categories
Web Services, Social Media, Real-time Systems, Infrastructure, Databases, Data Systems, E-Commerce, Media & Streaming, Geospatial, Financial, Storage, Developer Tools, OOP Design

### Scoring Dimensions
1. Overall Score (0-10)
2. Requirements Understanding
3. High-Level Design
4. Deep Dive Analysis
5. Trade-offs Discussion
6. Communication

### Code Execution
- Multi-language support (JavaScript, TypeScript, Python, Java, C++, Go)
- Real-time execution with test cases
- Submission status tracking: Pending, Running, Accepted, Wrong Answer, Runtime Error, Time Limit Exceeded, Compilation Error

### Interview Limits by Plan
| Plan | Monthly Limit |
|------|--------------|
| Free | 0 |
| Pro | 5 |
| Pro+ | Unlimited |
| Team | Unlimited |
| Enterprise | Unlimited |

---

## Learning Mode Features

### Gamification System
- **XP Points** - Earned per topic, exercise, and daily challenge
- **Streaks** - Daily learning consistency tracking
- **Achievements** - Badge categories: Learning, Coding, Streak, Mastery, Special
- **Leaderboards** - Global and per-category rankings
- **Daily Challenges** - Three types: Coding, Quiz, Scenario
- **Career Paths** - Curated and AI-generated learning progressions
- **Certificates** - Professional certificates saved to cloud, viewable in profile

### Learning Analytics
- Per-user profile tracking (completion %, current level, activity)
- Category mastery with spaced repetition (SM-2 algorithm)
- Quiz attempt history and accuracy rates
- Challenge submission tracking with code quality
- Topic mastery levels: Learned, Reviewed, Mastered

---

## Deployment Architecture

```
User -> CloudFront CDN -> ALB -> ECS Fargate (Backend)
                      -> S3 (Frontend Static)
                      -> RDS PostgreSQL (Database)
                      -> S3 (User Uploads: Avatars, Certificates)
```

### Production Environment
- ECS Fargate containers with auto-scaling
- RDS PostgreSQL with automated backups
- CloudFront distribution for global CDN
- S3 for static frontend hosting and user uploads
- Route 53 for DNS management
- Docker-based deployment with health checks
- Auto-migration on deployment (with P3009 retry logic)

---

## Competitive Positioning

### vs. Lucidchart / Miro / Draw.io
Architecto doesn't just draw diagrams - it generates complete architectures from natural language, including code, APIs, and infrastructure templates. It's AI-native, not diagram-first.

### vs. Educative / LeetCode
Architecto combines system design learning with hands-on architecture generation. Users don't just learn theory - they build real systems with AI guidance across 121 categories.

### vs. Pramp / Interviewing.io
Architecto offers AI-powered interview simulation with real-time whiteboarding, code execution, and 6-dimension scoring, available 24/7 without scheduling.

### Unique Value Proposition
The only platform combining design generation + learning + analysis + interview prep in one AI-powered workspace. Engineers move from learning to building to interviewing without switching tools.
