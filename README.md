# ArchitectAI - AI System Design Assistant

An AI-powered system design assistant that acts as a senior architect with 50+ years of experience. Describe your system idea, answer targeted clarifying questions, and receive production-ready architecture with diagrams, database design, API contracts, scaling strategies, and tradeoff analysis.

## Features

- **Interactive Discovery** - AI asks structured clarifying questions about requirements, scale, constraints, and goals
- **Architecture Diagrams** - Auto-generated Mermaid diagrams (system architecture, sequence, data flow) + interactive React Flow editor
- **Database Design** - Optimal database choices with schema suggestions and scaling strategies
- **API Contracts** - Suggested endpoints with request/response specifications
- **Scaling Strategy** - Capacity estimates, bottleneck analysis, caching, and load balancing recommendations
- **Tradeoff Analysis** - Every decision includes alternatives considered, risks, and reasoning
- **Tech Stack Guidance** - Frontend, backend, infrastructure, and monitoring recommendations
- **Export** - Download architecture as Markdown or JSON
- **User Authentication** - JWT-based auth to save and manage your designs
- **Real-time Streaming** - SSE streaming for smooth AI response experience

## Tech Stack

| Layer          | Technology                                    |
|----------------|-----------------------------------------------|
| Frontend       | React 18, Vite, TypeScript, TailwindCSS, shadcn/ui |
| State          | Zustand                                       |
| Diagrams       | Mermaid.js, React Flow                        |
| Backend        | NestJS, TypeScript                            |
| Database       | PostgreSQL, Prisma ORM                        |
| AI             | Anthropic Claude API                          |
| Auth           | JWT (access + refresh tokens), Passport       |
| Rate Limiting  | @nestjs/throttler                             |

## Prerequisites

- **Node.js** >= 18
- **Docker** (for PostgreSQL)
- **Anthropic API Key** ([Get one here](https://console.anthropic.com/))

## Getting Started

### 1. Clone and install

```bash
git clone <your-repo-url>
cd ai-system-design-assistant

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Start PostgreSQL

```bash
# From the project root
docker compose up -d
```

This starts PostgreSQL on `localhost:5432` with:
- User: `architect`
- Password: `architect_secret`
- Database: `ai_architect`

### 3. Configure environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and set your Anthropic API key:

```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

### 4. Run database migrations

```bash
cd backend
npx prisma migrate dev --name init
```

### 5. Start the development servers

**Backend** (from `backend/`):

```bash
npm run start:dev
```

The API will be available at `http://localhost:3000`.

**Frontend** (from `frontend/`):

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

## Project Structure

```
ai-system-design-assistant/
├── frontend/                    # React + Vite SPA
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat/            # Chat UI (messages, input, panel)
│   │   │   ├── diagrams/        # Mermaid + React Flow renderers
│   │   │   ├── design/          # Design output panels (DB, API, scaling...)
│   │   │   ├── auth/            # Protected route wrapper
│   │   │   ├── layout/          # Navbar, Layout
│   │   │   └── ui/              # shadcn/ui components
│   │   ├── pages/               # Landing, Login, Register, Dashboard, Session
│   │   ├── hooks/               # Custom hooks (export)
│   │   ├── services/            # API client, auth/chat/design services
│   │   ├── store/               # Zustand stores (auth, chat)
│   │   └── types/               # TypeScript interfaces
│   └── ...
├── backend/                     # NestJS API
│   ├── src/
│   │   ├── auth/                # JWT auth (register, login, refresh, profile)
│   │   ├── chat/                # Chat sessions & SSE streaming
│   │   ├── design/              # Design retrieval
│   │   ├── ai/                  # Anthropic Claude integration + system prompt
│   │   ├── prisma/              # Prisma service
│   │   └── common/              # Guards, decorators
│   ├── prisma/
│   │   └── schema.prisma        # Database schema
│   └── ...
├── docker-compose.yml           # PostgreSQL
└── README.md
```

## API Endpoints

### Auth
| Method | Endpoint           | Description          |
|--------|--------------------|----------------------|
| POST   | /api/auth/register | Register new user    |
| POST   | /api/auth/login    | Login                |
| POST   | /api/auth/refresh  | Refresh JWT tokens   |
| GET    | /api/auth/profile  | Get current user     |

### Chat Sessions
| Method | Endpoint                        | Description                    |
|--------|---------------------------------|--------------------------------|
| POST   | /api/chat/sessions              | Create new design session      |
| GET    | /api/chat/sessions              | List user's sessions           |
| GET    | /api/chat/sessions/:id          | Get session with messages      |
| DELETE | /api/chat/sessions/:id          | Delete a session               |
| POST   | /api/chat/sessions/:id/stream   | Stream initial AI response     |
| POST   | /api/chat/sessions/:id/messages | Send message & stream response |

### Designs
| Method | Endpoint                 | Description              |
|--------|--------------------------|--------------------------|
| GET    | /api/designs             | List user's designs      |
| GET    | /api/designs/:sessionId  | Get design for a session |

## How It Works

1. **User describes their system** - "I want to design a ride-sharing platform..."
2. **AI asks clarifying questions** - Scale, requirements, constraints, budget, team size...
3. **User answers questions** - Typically 2-4 rounds of Q&A
4. **AI generates architecture** - Structured JSON with diagrams, components, DB design, APIs, scaling notes, tradeoffs
5. **User views & exports** - Interactive diagrams, tabbed panels, download as Markdown/JSON

## License.

MIT
