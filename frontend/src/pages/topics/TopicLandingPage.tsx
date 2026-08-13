import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LevelBadge } from '@/components/learn/LevelBadge';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Lightbulb } from 'lucide-react';
import {
  getCachedCategoryTopics,
  getCategoryBySlug,
  loadTopic,
  LEVEL_LABELS,
  TOPIC_CATEGORY,
  TOPIC_PREREQUISITES,
  type CategoryInfo,
  type TopicData,
} from '@/lib/topics-data';

const BASE_URL = 'https://www.archeticto.com';
const LEVEL_ORDER: TopicData['level'][] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

/** Category topics in reading order (level, then curriculum order). */
function sortCurriculum(topics: TopicData[]): TopicData[] {
  return [...topics].sort(
    (a, b) =>
      LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level) || a.order - b.order,
  );
}

/** Best-effort display title for a prerequisite outside the loaded category. */
function humanizeSlug(slug: string): string {
  return slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

interface LoadedTopic {
  topic: TopicData;
  category: CategoryInfo;
  topics: TopicData[];
}

export default function TopicLandingPage() {
  const { slug } = useParams<{ slug: string }>();
  const [state, setState] = useState<LoadedTopic | null | undefined>(() => {
    // Seed synchronously from the cache so the SSG prerenderer (which preloads
    // the category module) renders the full page in one renderToString pass.
    if (!slug) return null;
    const categorySlug = TOPIC_CATEGORY[slug];
    const category = categorySlug ? getCategoryBySlug(categorySlug) : undefined;
    const topics = categorySlug ? getCachedCategoryTopics(categorySlug) : undefined;
    const topic = topics?.find((t) => t.slug === slug);
    return topic && category && topics ? { topic, category, topics } : undefined;
  });

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    loadTopic(slug).then((result) => {
      if (!cancelled) setState(result);
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (state === null) return <Navigate to="/topics" replace />;
  if (!state) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-12 text-sm text-muted-foreground">
        Loading topic…
      </div>
    );
  }

  const { topic, category, topics } = state;
  const url = `${BASE_URL}/topics/${topic.slug}`;
  const pageTitle = `Learn ${topic.title} — Interactive AI Lesson | Architecto`;
  const curriculum = sortCurriculum(topics);
  const index = curriculum.findIndex((t) => t.slug === topic.slug);
  const prev = index > 0 ? curriculum[index - 1] : undefined;
  const next = index < curriculum.length - 1 ? curriculum[index + 1] : undefined;
  const prerequisites = (TOPIC_PREREQUISITES[topic.slug] ?? []).map((preSlug) => ({
    slug: preSlug,
    title: topics.find((t) => t.slug === preSlug)?.title ?? humanizeSlug(preSlug),
  }));

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={topic.description} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={topic.description} />
        <meta property="og:url" content={url} />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Course',
            name: topic.title,
            description: topic.description,
            url,
            provider: { '@type': 'Organization', name: 'Architecto', url: BASE_URL },
            educationalLevel: LEVEL_LABELS[topic.level],
            timeRequired: `PT${topic.minutes}M`,
            teaches: topic.objectives,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
              category: 'Free tier',
            },
            hasCourseInstance: {
              '@type': 'CourseInstance',
              courseMode: 'online',
              courseWorkload: `PT${topic.minutes}M`,
            },
          })}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Topics', item: `${BASE_URL}/topics` },
              {
                '@type': 'ListItem',
                position: 2,
                name: category.name,
                item: `${BASE_URL}/topics/category/${category.param}`,
              },
              { '@type': 'ListItem', position: 3, name: topic.title, item: url },
            ],
          })}
        </script>
      </Helmet>

      <Link
        to={`/topics/category/${category.param}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> {category.name}
      </Link>

      <article>
        <header className="mb-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <LevelBadge level={topic.level} />
            <Badge variant="outline" className="gap-1 text-xs">
              <Clock className="h-3 w-3" /> ~{topic.minutes} min
            </Badge>
            <Badge variant="secondary" className="text-xs">
              {category.name}
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Learn {topic.title}
          </h1>
          <p className="text-lg text-muted-foreground">{topic.description}</p>
        </header>

        {topic.hook && (
          <blockquote className="mb-8 border-l-2 border-primary pl-4 italic text-muted-foreground">
            {topic.hook}
          </blockquote>
        )}

        <section className="mb-8">
          <h2 className="text-xl font-semibold tracking-tight mb-3">What you'll learn</h2>
          <ul className="space-y-2">
            {topic.objectives.map((objective) => (
              <li key={objective} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{objective}</span>
              </li>
            ))}
          </ul>
        </section>

        {topic.analogy && (
          <section className="mb-8 rounded-lg border bg-muted/50 p-4">
            <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <Lightbulb className="h-4 w-4 text-primary" /> An analogy to hold onto
            </h2>
            <p className="text-sm text-muted-foreground">{topic.analogy}</p>
            {topic.analogyBreaks && (
              <p className="mt-2 text-sm text-muted-foreground">
                Where it breaks down: {topic.analogyBreaks}
              </p>
            )}
          </section>
        )}

        {prerequisites.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xl font-semibold tracking-tight mb-3">Learn this first</h2>
            <div className="flex flex-wrap gap-2">
              {prerequisites.map((pre) => (
                <Button key={pre.slug} asChild variant="outline" size="sm">
                  <Link to={`/topics/${pre.slug}`}>{pre.title}</Link>
                </Button>
              ))}
            </div>
          </section>
        )}
      </article>

      <div className="mt-10 rounded-lg border bg-primary/5 p-6 text-center">
        <h2 className="text-xl font-bold mb-2">Ready to actually learn it?</h2>
        <p className="text-sm text-muted-foreground mb-4">
          This is just the syllabus. The real lesson is interactive — an AI tutor draws
          the diagrams stroke by stroke, quizzes you, and adapts to your answers.
        </p>
        <Button asChild>
          <Link to={`/register?topic=${topic.slug}`}>
            Start this lesson free <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="mt-8 flex justify-between gap-4">
        {prev ? (
          <Link
            to={`/topics/${prev.slug}`}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {prev.title}
          </Link>
        ) : (
          <div />
        )}
        {next ? (
          <Link
            to={`/topics/${next.slug}`}
            className="flex items-center gap-2 text-right text-sm text-muted-foreground hover:text-foreground"
          >
            {next.title} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}
