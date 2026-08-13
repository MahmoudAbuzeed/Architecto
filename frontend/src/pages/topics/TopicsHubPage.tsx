import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { CATEGORY_INFO, getBranches } from '@/lib/topics-data';

const BASE_URL = 'https://www.archeticto.com';

export default function TopicsHubPage() {
  const branches = getBranches();
  const totalTopics = CATEGORY_INFO.reduce((sum, c) => sum + c.topicCount, 0);
  const title = `Browse ${totalTopics}+ Software Engineering Topics | Architecto`;
  const description = `Learn any of ${totalTopics}+ curated software engineering topics interactively with an AI tutor that teaches on a whiteboard — system design, web, mobile, data & AI, infrastructure, testing, and more. Free to start.`;

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`${BASE_URL}/topics`} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={`${BASE_URL}/topics`} />
      </Helmet>

      <header className="mb-10 max-w-3xl">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
          Learn any software engineering topic
        </h1>
        <p className="text-lg text-muted-foreground">
          {totalTopics}+ curated topics across {CATEGORY_INFO.length} categories, each taught
          interactively by an AI tutor that draws on a whiteboard while it explains. Pick a
          category — or search for anything once you're inside.
        </p>
      </header>

      {branches.map((branch) => (
        <section key={branch.slug} className="mb-10">
          <h2 className="text-xl font-semibold tracking-tight mb-4">{branch.label}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {branch.categories.map((cat) => (
              <Link key={cat.slug} to={`/topics/category/${cat.param}`}>
                <Card className="h-full transition-colors hover:border-primary/50">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-semibold">{cat.name}</h3>
                      <Badge variant="secondary" className="shrink-0 font-mono text-[10px]">
                        {cat.topicCount} topics
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {cat.description}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <div className="mt-12 rounded-lg border bg-primary/5 p-6 text-center">
        <h2 className="text-xl font-bold mb-2">Learn it interactively, free</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Every topic here is a live, interactive lesson — an AI tutor that sketches
          diagrams, asks you questions, and adapts to your level.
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
