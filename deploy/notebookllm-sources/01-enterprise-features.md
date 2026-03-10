# Architecto - Enterprise Features & Capabilities

## What is Architecto?

Architecto is an AI-powered system design platform that combines architecture design, learning, codebase analysis, and interview preparation in a single workspace. It uses Anthropic's Claude AI to generate production-ready system architectures, teach software engineering concepts, analyze codebases, and simulate system design interviews.

**Website:** www.archeticto.com

---

## Four Core Modes

### 1. Design Mode
Users describe their system requirements in natural language. The AI Chief Architect interviews them about requirements, constraints, and scale, then generates:
- Architecture diagrams (Mermaid + React Flow interactive graphs)
- Complete tech stack recommendations
- Database schema designs
- API contracts (OpenAPI/GraphQL)
- Infrastructure as Code templates (Terraform, CloudFormation, Pulumi)
- Scaling strategies and cost estimation
- Trade-off analysis between different approaches

Designs are scored across 7 dimensions: Overall, Reliability, Scalability, Security, Cost Efficiency, Maintainability, and Performance.

### 2. Learn Mode - 121 Categories Across 10 Branches
A comprehensive, gamified learning platform covering the full spectrum of software engineering:

**Fundamentals Branch (11 topics):** System Design, Problem Solving, Data Structures, Algorithms, OOP, Functional Programming, Concurrency, Database Fundamentals, Clean Code, Software Engineering, Computer Networks

**Web Development Branch (11 topics):** Frontend, Backend, Fullstack, React Ecosystem, TypeScript, CSS Architecture, Web Performance, Accessibility, GraphQL, PWA, Realtime Web

**Architecture Branch (11 topics):** Distributed Systems, Event-Driven Architecture, Cloud Architecture, Domain-Driven Design, API Design, Database Design, Messaging Systems, Serverless, Caching Strategies, Microservices, Design Patterns

**Infrastructure Branch (11 topics):** DevOps, Docker, Kubernetes, Terraform, Cloud Platforms, Networking, Observability, SRE, Linux, Service Mesh

**Data & AI Branch (11 topics):** AI/ML, NLP, Computer Vision, MLOps, Big Data, Deep Learning, Generative AI, Data Science, Data Visualization, Recommender Systems, Data Engineering

**Quality & Testing Branch (12 topics):** Testing Fundamentals, TDD, Automation, Manual Testing, API Testing, Performance Testing, Security Testing, Accessibility Testing, Test Management, Database Testing, Mobile QA, CI/CD

**Mobile Development Branch (11 topics):** Mobile Fundamentals, iOS, Android, React Native, Flutter, Kotlin Multiplatform, Mobile Architecture, Mobile Performance, Mobile CI/CD, AR/VR, Cross-Platform

**Agile & Process Branch (11 topics):** Scrum Master, Product Owner, Agile Coaching, Kanban, Lean, Project Management, SAFe, Sprint Planning, Retrospectives, Agile Metrics, Release Management

**Product Management Branch (11 topics):** Product Strategy, Product Discovery, Product Analytics, Growth, UX Research, Roadmapping, User Story Mapping, Prioritization, A/B Testing, Product-Led Growth, Market Research

**UX & Design Branch (11 topics):** UI Design, Interaction Design, UX Design, Design Systems, User Testing, Information Architecture, Accessibility Design, Motion Design, Design Thinking, Content Strategy

Each topic includes phased learning (4 phases), interactive quizzes (MCQ, True/False, Code Output, Fill-in-the-Blank), coding challenges with test cases, and spaced repetition review scheduling using the SM-2 algorithm.

### 3. Analyze Mode
Engineers point Architecto at their repository (via CLI: `npx architecto-cli analyze`) and receive:
- Architecture scorecards with letter grades (A+ through D)
- Risk assessment and vulnerability identification
- Actionable recommendations for improvement
- Code structure and dependency analysis
- Performance optimization suggestions

### 4. Interview Mode
32+ curated system design interview questions across Easy, Medium, and Hard difficulty levels. Features include:
- Real-time whiteboard (Excalidraw integration)
- Code editor with execution (Monaco Editor)
- Scoring across 6 dimensions: Overall, Requirements Understanding, High-Level Design, Deep Dive Analysis, Trade-offs Discussion, Communication
- Performance tracking with interview history
- Category-specific leaderboards

---

## Enterprise-Specific Features

### Team Workspace & Collaboration
- **Multi-seat team management** with configurable seat counts
- **Role-based access control:** Owner, Admin, Member, Viewer
- **Hierarchical teams** supporting parent-child relationships for organizational structure
- **Invite code system** for team onboarding
- **Design sharing** across team members with comment threads
- **Design review workflow:** Draft, Pending Review, In Review, Changes Requested, Approved
- **Activity feed** tracking all team actions over 30-day windows

### Architecture Decision Records (ADRs)
- Create decisions with full context: decision, alternatives, consequences
- **Decision status workflow:** Proposed, Accepted, Deprecated, Superseded
- Link decisions to design sessions for traceability
- Full audit trail of all decision changes
- Team-based decision management and collaboration

### Team Learning & Career Paths
- **Career path assignments** for team-based skill development
- **Team learning dashboard** showing aggregate progress
- **Per-member analytics:**
  - Total XP and topics completed
  - Highest achieved level
  - Current and longest streaks
  - Challenge solving and quiz accuracy rates
  - Last activity timestamps
- **Active learner tracking** (7-day activity windows)

### CI/CD Integration
- Repository connections (GitHub, GitLab)
- Architecture health monitoring against CI/CD setup
- Pro: 1 repo, Pro+/Team/Enterprise: Unlimited repos

### API & Webhook Infrastructure
- **API keys** with scoped permissions (designs:read, designs:write, learn:read, etc.)
- **Custom webhook endpoints** with event subscriptions:
  - design.created, design.scored, interview.completed
- Signature verification and retry logic
- Delivery history with status tracking

### Audit & Compliance
- Comprehensive audit logging of all admin actions
- Tracks: user login, registration, subscription changes, credit adjustments
- Records: timestamp, IP address, user agent, action type, resource
- Queryable by action, resource, user
- Contact inquiry tracking from sales to provisioning

### Enterprise Account Management
- Custom seat counts (unlimited)
- Custom credit allocation per seat
- Custom billing cycles (monthly/annual)
- Contract lifecycle tracking (start/end dates)
- Status management (active/inactive/paused)
- Admin notes for internal tracking
- Direct linking from sales inquiry to provisioned account

### Admin Dashboard
- **Usage analytics:** Total users, signups (today/week/month), active subscriptions by plan
- **Revenue metrics:** Estimated MRR by plan, AI token cost breakdown by model
- **User management:** Search, filter, plan assignment, credit adjustments
- **Content management:** Templates, interview questions, published designs, learning topics
- **Enterprise management:** Provision accounts, view usage, edit terms, bulk operations
- **AI cost analytics:** Token tracking by model, cost breakdown, margin calculation

---

## Gamification System

### XP & Progression
- Experience points earned for topic completion, exercise accuracy, daily challenges
- Per-category XP tracking with difficulty-based rewards
- Level progression: Beginner, Intermediate, Advanced

### Streaks & Achievements
- Daily learning streak tracking (current and longest)
- Achievement badges across categories: Learning, Coding, Streak, Mastery, Special
- Unlock conditions with progress tracking

### Leaderboards
- Global and per-category rankings
- Metrics: Total XP, topics completed, challenges solved, quiz accuracy
- Streak rankings (current and longest)

### Daily Challenges
- Three types: Coding, Quiz, Scenario
- Category-specific challenges
- XP rewards for completion

### Certificates
- Professional certificates of completion for each topic
- Saved to S3 cloud storage
- Viewable in user profile
- Shareable with unique certificate IDs
- Include: user name, topic title, category, performance rating, XP earned, completion date

---

## Multi-Language Support

Architecto supports 20+ languages for learning, including:
- English, Arabic (Egyptian, Gulf, Levantine, Moroccan dialects), French, Spanish, German, Portuguese, Chinese, Japanese, Korean, Hindi, Russian, Turkish, Italian, Dutch, Polish, Swedish, Danish, Norwegian, Finnish, Indonesian, Malay, Thai, Vietnamese, and more.

Right-to-left (RTL) layout support for Arabic and Hebrew.

---

## Technical Architecture

- **Backend:** NestJS 11 + Prisma 5 + PostgreSQL 16
- **Frontend:** React 19 + Vite 7 + TailwindCSS 4
- **AI:** Anthropic Claude API (Sonnet for standard, Opus for priority)
- **Auth:** JWT + Google OAuth 2.0 + CLI device flow
- **Payments:** Lemon Squeezy
- **Storage:** AWS S3 + CloudFront CDN
- **Hosting:** AWS ECS (Fargate) + RDS + CloudFront
- **State:** Zustand 5 (frontend)
- **Diagrams:** Mermaid 10.9, React Flow 12, Excalidraw
- **Code Editor:** Monaco Editor
- **Email:** Resend (SMTP)

---

## Security Features

- JWT authentication with 6-hour access tokens and 7-day refresh tokens (rotation on refresh)
- Google OAuth 2.0 integration
- Two-factor authentication (TOTP)
- Rate limiting (3 req/1s short, 20 req/10s medium, 60 req/60s long)
- Input validation with whitelist-based sanitization
- HMAC-SHA256 webhook signature verification
- Audit logging for compliance
- Role-based access control across all resources
