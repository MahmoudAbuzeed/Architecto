import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// WebMCP — https://webmachinelearning.github.io/webmcp/
// Registers site-scoped tools on navigator.modelContext when the API is available.
// If the browser does not implement WebMCP, the hook is a no-op.

type WebMCPTool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
};

type WebMCPContext = {
  provideContext?: (input: { tools: WebMCPTool[] }) => { revoke?: () => void } | undefined;
};

type NavigatorWithWebMCP = Navigator & { modelContext?: WebMCPContext };

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api';

async function fetchJson(path: string) {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

export function useWebMCP() {
  const navigate = useNavigate();

  useEffect(() => {
    const nav = navigator as NavigatorWithWebMCP;
    if (!nav.modelContext?.provideContext) return;

    const tools: WebMCPTool[] = [
      {
        name: 'search_gallery',
        description: 'Search public system design examples in the Architecto gallery.',
        inputSchema: {
          type: 'object',
          properties: {
            search: { type: 'string', description: 'Free-text search query' },
            category: { type: 'string', description: 'Category slug filter (optional)' },
            sort: { type: 'string', enum: ['popular', 'recent', 'most-forked'], default: 'popular' },
            limit: { type: 'number', description: 'Results per page (default 20)', default: 20 },
          },
        },
        execute: async ({ search, category, sort, limit }) => {
          const qs = new URLSearchParams();
          if (typeof search === 'string') qs.set('search', search);
          if (typeof category === 'string') qs.set('category', category);
          if (typeof sort === 'string') qs.set('sort', sort);
          if (typeof limit === 'number') qs.set('limit', String(limit));
          return fetchJson(`/gallery?${qs.toString()}`);
        },
      },
      {
        name: 'list_templates',
        description: 'List curated public system design templates.',
        inputSchema: { type: 'object', properties: {} },
        execute: async () => fetchJson('/template/public'),
      },
      {
        name: 'check_status',
        description: 'Health probe — returns service + database status.',
        inputSchema: { type: 'object', properties: {} },
        execute: async () => {
          const res = await fetch('/health');
          return res.json();
        },
      },
      {
        name: 'view_pricing',
        description: 'Navigate the current user to the pricing page.',
        inputSchema: { type: 'object', properties: {} },
        execute: () => {
          navigate('/pricing');
          return { ok: true, route: '/pricing' };
        },
      },
      {
        name: 'start_design_session',
        description: 'Open the design dashboard to start a new system-design session.',
        inputSchema: { type: 'object', properties: {} },
        execute: () => {
          navigate('/dashboard/design');
          return { ok: true, route: '/dashboard/design' };
        },
      },
    ];

    const ctx = nav.modelContext.provideContext({ tools });
    return () => ctx?.revoke?.();
  }, [navigate]);
}
