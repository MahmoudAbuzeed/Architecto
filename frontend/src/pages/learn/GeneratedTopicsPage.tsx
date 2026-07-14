import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Play, Sparkles, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { SEO } from '@/components/SEO';
import { learnService } from '@/services/learn.service';
import { useChatStore } from '@/store/chat.store';
import { useCategoriesStore } from '@/store/categories.store';
import { log } from '@/lib/log';
import type { GeneratedTopic } from '@/types';

export function GeneratedTopicsPage() {
  const navigate = useNavigate();
  const { labels, fetchCategories } = useCategoriesStore();
  const [topics, setTopics] = useState<GeneratedTopic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [startingSlug, setStartingSlug] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories();
    (async () => {
      try {
        const data = await learnService.getMyGeneratedTopics();
        setTopics(data);
      } catch (error) {
        log.error('Failed to load generated topics', error);
      } finally {
        setIsLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStart = async (slug: string) => {
    try {
      setStartingSlug(slug);
      const result = await learnService.startGeneratedTopic(slug);
      navigate(`/session/${result.sessionId}`);
    } catch (error) {
      const code = (error as { response?: { data?: { code?: string } } })?.response?.data?.code;
      if (code === 'UPGRADE_REQUIRED') {
        useChatStore.getState().setShowUpgradeToPro(true, 'generate-topics');
      } else {
        log.error('Failed to start generated topic', error);
      }
    } finally {
      setStartingSlug(null);
    }
  };

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <SEO
        title="My AI Topics"
        description="Learning topics you generated with AI."
        path="/learn/generated"
      />

      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate('/learn')}
        className="mb-3 -ml-2 text-muted-foreground text-xs"
      >
        <ArrowLeft className="h-3.5 w-3.5 mr-1" />
        Back to Learn
      </Button>

      <div className="flex items-center gap-3 mb-1">
        <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-violet-500/10">
          <Sparkles className="h-5 w-5 text-violet-500" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">My AI Topics</h1>
      </div>
      <p className="text-muted-foreground text-xs sm:text-sm mb-8">
        Topics you asked AI to create for you. Pick one back up anytime.
      </p>

      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : topics.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
          <div className="h-12 w-12 rounded-full flex items-center justify-center bg-violet-500/10">
            <Sparkles className="h-6 w-6 text-violet-500" />
          </div>
          <p className="text-sm font-medium">No AI-generated topics yet</p>
          <p className="text-sm text-muted-foreground max-w-sm">
            Search for any topic on the Learn page — if it isn't in the curriculum,
            you can have AI build a lesson on it instantly.
          </p>
          <Button size="sm" className="mt-2" onClick={() => navigate('/learn')}>
            Go to Learn
          </Button>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {topics.map((t) => (
            <Card key={t.slug} className="flex flex-col gap-3 p-4">
              <div className="flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-violet-500 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold leading-snug">{t.title}</p>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{t.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="secondary" className="text-[10px] py-0">AI Generated</Badge>
                <Badge variant="outline" className="text-[10px] py-0">{t.level}</Badge>
                {labels[t.category] && (
                  <span className="text-[11px] text-muted-foreground">{labels[t.category]}</span>
                )}
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {t.estimatedMinutes}m
                </span>
              </div>
              <Button
                size="sm"
                onClick={() => handleStart(t.slug)}
                disabled={startingSlug === t.slug}
                className="h-7 text-xs mt-auto self-start"
              >
                {startingSlug === t.slug ? (
                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                ) : (
                  <Play className="h-3 w-3 mr-1" />
                )}
                Start Learning
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
