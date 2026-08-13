/**
 * Minimal SSR entry for prerendering the public /topics catalogue
 * (scripts/prerender-topics.mjs). Deliberately imports ONLY the topic pages +
 * their data — never App.tsx, which drags in browser-only heavyweights
 * (Excalidraw, Monaco, mermaid, socket.io) that break under Node.
 *
 * The client mounts with createRoot().render() (not hydrate), so the static
 * HTML is simply replaced on load — no hydration-mismatch risk.
 */
/* eslint-disable react-refresh/only-export-components -- build-time SSR entry, never hot-reloaded */
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider, type HelmetServerState } from 'react-helmet-async';
import TopicsHubPage from '@/pages/topics/TopicsHubPage';
import TopicCategoryPage from '@/pages/topics/TopicCategoryPage';
import TopicLandingPage from '@/pages/topics/TopicLandingPage';
import {
  CATEGORY_INFO,
  TOPIC_CATEGORY,
  getCategoryByParam,
  loadCategoryTopics,
} from '@/lib/topics-data';

// Route inventory + data for the prerender script (sitemap + page loop).
export { CATEGORY_INFO, TOPIC_CATEGORY };
export { blogPosts } from '@/lib/blog-posts';

export interface RenderedPage {
  bodyHtml: string;
  headHtml: string;
}

export async function render(path: string): Promise<RenderedPage> {
  // Preload the category module the route needs so the pages' cache-seeded
  // useState initializers find data and renderToString emits the full page.
  const categoryMatch = path.match(/^\/topics\/category\/([^/]+)$/);
  const topicMatch = path.match(/^\/topics\/([^/]+)$/);
  if (categoryMatch) {
    const category = getCategoryByParam(categoryMatch[1]);
    if (category) await loadCategoryTopics(category.slug);
  } else if (topicMatch && topicMatch[1] !== 'category') {
    const categorySlug = TOPIC_CATEGORY[topicMatch[1]];
    if (categorySlug) await loadCategoryTopics(categorySlug);
  }

  const helmetContext: { helmet?: HelmetServerState } = {};
  const bodyHtml = renderToString(
    <HelmetProvider context={helmetContext}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/topics" element={<TopicsHubPage />} />
          <Route path="/topics/category/:category" element={<TopicCategoryPage />} />
          <Route path="/topics/:slug" element={<TopicLandingPage />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>,
  );

  const helmet = helmetContext.helmet;
  const headHtml = helmet
    ? [
        helmet.title.toString(),
        helmet.meta.toString(),
        helmet.link.toString(),
        helmet.script.toString(),
      ]
        .filter(Boolean)
        .join('\n    ')
    : '';

  return { bodyHtml, headHtml };
}
