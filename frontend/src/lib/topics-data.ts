/**
 * Runtime access to the generated public topic catalogue (src/data/topics/,
 * emitted by scripts/build-topics-data.mjs). Category topic lists are
 * code-split per category and cached synchronously after first load so the
 * SSG prerenderer can await the load once and then renderToString with data
 * present (pages seed useState from the cache).
 */
import { CATEGORY_LOADERS } from '@/data/topics/loaders';
import {
  CATEGORY_INFO,
  TOPIC_CATEGORY,
  TOPIC_PREREQUISITES,
  type CategoryInfo,
} from '@/data/topics/index';

export interface TopicData {
  slug: string;
  title: string;
  description: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  order: number;
  minutes: number;
  objectives: string[];
  hook?: string;
  analogy?: string;
  analogyBreaks?: string;
}

export { CATEGORY_INFO, TOPIC_CATEGORY, TOPIC_PREREQUISITES };
export type { CategoryInfo };

export const LEVEL_LABELS: Record<TopicData['level'], string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
};

export function getCategoryByParam(param: string): CategoryInfo | undefined {
  return CATEGORY_INFO.find((c) => c.param === param);
}

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  return CATEGORY_INFO.find((c) => c.slug === slug);
}

/** Branch groups in catalogue order, for the /topics hub. */
export function getBranches(): Array<{
  slug: string;
  label: string;
  categories: CategoryInfo[];
}> {
  const branches: Array<{ slug: string; label: string; categories: CategoryInfo[] }> = [];
  for (const cat of CATEGORY_INFO) {
    let branch = branches.find((b) => b.slug === cat.branchSlug);
    if (!branch) {
      branch = { slug: cat.branchSlug, label: cat.branchLabel, categories: [] };
      branches.push(branch);
    }
    branch.categories.push(cat);
  }
  return branches;
}

const cache = new Map<string, TopicData[]>();

/** Synchronous cache read — populated for the SSG path before render. */
export function getCachedCategoryTopics(categorySlug: string): TopicData[] | undefined {
  return cache.get(categorySlug);
}

export async function loadCategoryTopics(categorySlug: string): Promise<TopicData[]> {
  const cached = cache.get(categorySlug);
  if (cached) return cached;
  const loader = CATEGORY_LOADERS[categorySlug];
  if (!loader) return [];
  const mod = await loader();
  cache.set(categorySlug, mod.TOPICS);
  return mod.TOPICS;
}

/** Load the category module that canonically owns a topic slug. */
export async function loadTopic(
  slug: string,
): Promise<{ topic: TopicData; category: CategoryInfo; topics: TopicData[] } | null> {
  const categorySlug = TOPIC_CATEGORY[slug];
  const category = categorySlug ? getCategoryBySlug(categorySlug) : undefined;
  if (!categorySlug || !category) return null;
  const topics = await loadCategoryTopics(categorySlug);
  const topic = topics.find((t) => t.slug === slug);
  return topic ? { topic, category, topics } : null;
}
