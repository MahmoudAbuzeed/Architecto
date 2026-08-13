import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LevelBadge } from '@/components/learn/LevelBadge';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import {
  getCachedCategoryTopics,
  getCategoryByParam,
  loadCategoryTopics,
  type TopicData,
} from '@/lib/topics-data';

const BASE_URL = 'https://www.archeticto.com';
const LEVEL_ORDER: TopicData['level'][] = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];
const LEVEL_HEADINGS: Record<TopicData['level'], string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
};

export default function TopicCategoryPage() {
  const { category: param } = useParams<{ category: string }>();
  const category = param ? getCategoryByParam(param) : undefined;
  const [topics, setTopics] = useState<TopicData[] | undefined>(() =>
    category ? getCachedCategoryTopics(category.slug) : undefined,
  );

  useEffect(() => {
    if (!category) return;
    let cancelled = false;
    loadCategoryTopics(category.slug).then((t) => {
      if (!cancelled) setTopics(t);
    });
    return () => {
      cancelled = true;
    };
  }, [category]);

  if (!category) return <Navigate to="/topics" replace />;

  const title = `${category.name} Topics — Learn Interactively | Architecto`;
  const url = `${BASE_URL}/topics/category/${category.param}`;

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={category.description} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={category.description} />
        <meta property="og:url" content={url} />
      </Helmet>

      <Link
        to="/topics"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All topics
      </Link>

      <header className="mb-8">
        <p className="text-sm text-muted-foreground mb-1">{category.branchLabel}</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
          {category.name}
        </h1>
        <p className="text-lg text-muted-foreground">{category.description}</p>
      </header>

      {!topics ? (
        <p className="text-sm text-muted-foreground">Loading topics…</p>
      ) : (
        LEVEL_ORDER.map((level) => {
          const levelTopics = topics
            .filter((t) => t.level === level)
            .sort((a, b) => a.order - b.order);
          if (!levelTopics.length) return null;
          return (
            <section key={level} className="mb-8">
              <h2 className="text-lg font-semibold tracking-tight mb-3">
                {LEVEL_HEADINGS[level]}
              </h2>
              <div className="space-y-2">
                {levelTopics.map((t) => (
                  <Link key={t.slug} to={`/topics/${t.slug}`} className="block">
                    <Card className="transition-colors hover:border-primary/50">
                      <CardContent className="flex items-center justify-between gap-4 p-4">
                        <div className="min-w-0">
                          <h3 className="font-medium">{t.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {t.description}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" /> {t.minutes} min
                          </span>
                          <LevelBadge level={t.level} size="sm" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          );
        })
      )}

      <div className="mt-12 rounded-lg border bg-primary/5 p-6 text-center">
        <h2 className="text-xl font-bold mb-2">Learn {category.name} interactively</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Every topic is a live lesson with an AI tutor that draws diagrams while it
          teaches. Free to start.
        </p>
        <Button asChild>
          <Link to="/register">
            Start learning free <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
