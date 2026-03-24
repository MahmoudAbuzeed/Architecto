import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { learnService } from '@/services/learn.service';
import { useAuthStore } from '@/store/auth.store';
import type { CategoryBranchResponse, CategoryMeta } from '@/types';
import { LEARNING_TRACKS } from '@/lib/learning-tracks';
import { Button } from '@/components/ui/button';
import { ArrowRight, BookOpen, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

/** Maps URL-friendly slug to LearningTrack enum */
const SLUG_TO_TRACK: Record<string, string> = {
  'system-design': 'SYSTEM_DESIGN',
  'web-development': 'WEB_DEVELOPMENT',
  'mobile-development': 'MOBILE_DEVELOPMENT',
  'data-ai': 'DATA_AI',
  'infrastructure': 'INFRASTRUCTURE',
  'quality-testing': 'QUALITY_TESTING',
  'agile': 'AGILE_PROCESS',
  'product-management': 'PRODUCT_MANAGEMENT',
  'ux-design': 'UX_DESIGN',
  'fundamentals': 'FUNDAMENTALS',
};

export function TrackLearnPage() {
  const { trackSlug } = useParams<{ trackSlug: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [branches, setBranches] = useState<CategoryBranchResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const trackKey = trackSlug ? SLUG_TO_TRACK[trackSlug] : undefined;
  const trackInfo = LEARNING_TRACKS.find((t) => t.value === trackKey);

  useEffect(() => {
    if (!trackKey) return;
    setLoading(true);
    learnService.getCategories(trackKey).then((data) => {
      setBranches(data.branches);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [trackKey]);

  if (!trackInfo) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Track not found</h1>
        <p className="text-muted-foreground mb-6">The learning track "{trackSlug}" doesn't exist.</p>
        <Link to="/learn">
          <Button>Go to Learn</Button>
        </Link>
      </div>
    );
  }

  const allCategories = branches.flatMap((b) => b.categories);

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8 sm:py-12">
      {/* Hero */}
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen className="h-5 w-5 text-primary" />
          <span className="text-sm font-medium text-primary">Learning Track</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">
          {trackInfo.label}
        </h1>
        <p className="text-muted-foreground text-base sm:text-lg max-w-2xl">
          {trackInfo.description}
        </p>
        <div className="flex gap-3 mt-6">
          <Button onClick={() => navigate('/learn')}>
            Start Learning <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          {!user && (
            <Link to={`/register`}>
              <Button variant="outline">Sign up free</Button>
            </Link>
          )}
        </div>
      </div>

      {/* Categories grid */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div>
          <h2 className="text-lg font-semibold mb-4">
            {allCategories.length} topics available
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {allCategories.filter(Boolean).map((cat: CategoryMeta, i: number) => (
              <motion.div
                key={cat.slug}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: i * 0.03 }}
              >
                <button
                  onClick={() => navigate(`/learn?category=${cat.slug}`)}
                  className="w-full text-left rounded-xl border bg-card p-4 hover:shadow-md hover:border-primary/30 transition-all group"
                >
                  <h3 className="font-semibold text-sm mb-1 group-hover:text-primary transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {cat.description}
                  </p>
                  {cat.locked && (
                    <span className="inline-block mt-2 text-[10px] font-medium bg-amber-500/10 text-amber-600 px-2 py-0.5 rounded-full">
                      Premium
                    </span>
                  )}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Other tracks */}
      <div className="mt-16">
        <h2 className="text-lg font-semibold mb-4">Explore other tracks</h2>
        <div className="flex flex-wrap gap-2">
          {LEARNING_TRACKS.filter((t) => t.value !== trackKey).map((t) => {
            const slug = Object.entries(SLUG_TO_TRACK).find(([, v]) => v === t.value)?.[0];
            return (
              <Link
                key={t.value}
                to={`/learn/track/${slug}`}
                className="px-3 py-1.5 rounded-full border text-sm font-medium hover:border-primary/50 hover:bg-primary/5 transition-colors"
              >
                {t.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
