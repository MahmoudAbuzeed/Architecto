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

## Design System Rules (READ BEFORE BUILDING A NEW FEATURE)

The app has ONE visual language. Every new page/feature must look like it belongs next to `DesignDashboardPage`, `LearnPage`, and the existing dashboards. Do not invent a feature-specific aesthetic.

**Mandatory:**
- Build with shadcn primitives from `src/components/ui/`: `Card`, `Button`, `Badge`, `Tabs`, `Dialog`, `Input`, `Textarea`, `Sheet`, `Tooltip`, etc. Don't hand-roll equivalents in CSS.
- Use the existing color tokens (`bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-primary`, `bg-destructive`, `bg-card`, `bg-muted`). Don't introduce new color palettes.
- Use the app's default sans-serif font. Use `font-mono` (JetBrains Mono) only for code/numerics.
- Use Tailwind utility classes for layout; reach for shadcn components for surfaces.

**Forbidden without explicit user approval:**
- **Do not add new `*.css` files** under `src/` or `src/styles/`. The only CSS file should be `src/index.css`. There is exactly one historical exception (`src/styles/screening-atelier.css`) and we are migrating away from it — do not create new ones.
- **Do not load new web fonts** (no `<link>` to fonts.googleapis.com beyond the existing JetBrains Mono).
- **Do not invent feature-scoped CSS classes** (e.g. `.atelier-*`, `.standards-*`, `.my-feature-*`). If you find yourself wanting a special class, you almost certainly want a shadcn component or a Tailwind utility.
- **Do not redefine CSS custom properties** (`--font-display`, `--my-feature-ink`, etc.). The shadcn tokens in `index.css` are the only source of truth.
- **Avoid editorial flourishes** unless the user asks for them: drop-caps, italic emphasis, Roman numerals, ornamental dividers, serif display faces, "chapter" / "folio" / "errata" / "volume" language, decorative corner ticks.

**When in doubt:**
- Open `DesignDashboardPage.tsx` or `LearnPage.tsx` and copy the patterns used there.
- Ask: "Would this look out of place next to the Learn page?" If yes, simplify.

**Why this matters:** features built in isolation across separate sessions tend to develop their own visual personality (the screening workspace acquired a Fraunces-serif "atelier" theme this way). Each divergence makes the app feel like a collection of unrelated tools instead of one product.

## Environment Variables
```
VITE_API_URL=http://localhost:3000/api
VITE_LAMMA_API_URL=            # Lamma's API for /admin/lamma; blank in dev = Vite proxies /lamma-api to 127.0.0.1:3100
```
Prefix all env vars with `VITE_` for Vite access.

## Lamma admin pages (`/admin/lamma/*`)
- One lazy chunk (`src/pages/admin/lamma/LammaAdminRoutes.tsx`); the pack editor
  (`src/components/admin/lamma/editor/`) is a chunk of its own because of Monaco.
- Calls go through `src/services/lamma/client.ts`: an in-memory token minted by Architecto's
  `POST /api/admin/lamma/token`, minted again once on a Lamma 401. It must never touch
  `tokenStorage` or redirect: a Lamma error never signs anyone out of Architecto.
- Lamma content is Arabic: give text cells and inputs `dir="auto"`. Sidebar entries are the
  `group: 'Lamma'` rows of `ADMIN_NAV` (`AdminCommandPalette.tsx`).
- Lamma's admin lists are paged by number (`?page=` from 0, answer `{ items, total, page,
  pageSize }`): a list page uses `usePagedList` with `ListFooter` under it (`Pager` alone where
  the page number lives in the address, as on the questions page).

## Adding New Pages
1. Create component in `src/pages/`
2. Add route to `src/App.tsx`
3. Wrap with `<ProtectedRoute>` if auth required
4. Wrap with `<AdminRoute>` if admin only

## Learn Categories
- Defined in `src/lib/learn-categories.ts` (444 lines)
- 70+ categories — must stay in sync with backend `LearnCategory` enum
- When adding new categories: update BOTH frontend lib and backend enum + migration
