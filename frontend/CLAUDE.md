# Frontend CLAUDE.md

## Framework & Stack
- **React 19.2** + TypeScript 5.9
- **Vite 7.3** build tool
- **TailwindCSS 4.1** styling
- **Zustand 5** state management
- **React Router 7** routing
- **Dev port:** 5173

## Key Scripts
```bash
npm run dev        # Start dev server → http://localhost:5173
npm run build      # tsc + vite build → dist/
npm run lint       # ESLint
npm run preview    # Preview production build
```

## Directory Structure
```
src/
├── App.tsx           # All routes defined here
├── pages/            # 32 page components (route-level)
├── components/
│   ├── auth/         # ProtectedRoute, AdminRoute
│   ├── layout/       # Layout, Navbar
│   ├── chat/         # Chat UI + SSE streaming
│   ├── diagrams/     # Mermaid + React Flow renderers
│   ├── design/       # Architecture output panels
│   ├── learn/        # Learning UI
│   ├── interview/    # Interview interface
│   └── ui/           # shadcn/ui components
├── services/         # Axios API clients
├── store/            # Zustand stores
├── hooks/            # Custom hooks
├── lib/              # Utilities
│   └── learn-categories.ts   # 444 lines — category definitions
└── types/            # TypeScript interfaces
```

## State Management (Zustand)
- `auth.store.ts` — user, tokens, login/logout
- `chat.store.ts` — sessions, messages, streaming state
- Access tokens stored in Zustand (persisted to localStorage)

## API Communication
```typescript
// services/api.ts — Axios instance with interceptor
// Base URL: VITE_API_URL env var
// Auth header auto-added from store

// SSE streaming example:
const response = await fetch(`${API_URL}/chat/sessions/${id}/stream`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
});
const reader = response.body?.getReader();
```

## UI Components
- **shadcn/ui** — use existing components from `src/components/ui/`
- **Mermaid** — wrap in `<MermaidDiagram>` component
- **React Flow** — interactive architecture graphs
- **Monaco Editor** — code editing (interview mode)
- **Excalidraw** — whiteboarding

## Environment Variables
```
VITE_API_URL=http://localhost:3000/api
```
Prefix all env vars with `VITE_` for Vite access.

## Adding New Pages
1. Create component in `src/pages/`
2. Add route to `src/App.tsx`
3. Wrap with `<ProtectedRoute>` if auth required
4. Wrap with `<AdminRoute>` if admin only

## Learn Categories
- Defined in `src/lib/learn-categories.ts` (444 lines)
- 70+ categories — must stay in sync with backend `LearnCategory` enum
- When adding new categories: update BOTH frontend lib and backend enum + migration
