import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { galleryService } from '@/services/gallery.service';
import type { PublishedDesign } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { TiltCard } from '@/components/animations/TiltCard';
import { SpotlightOverlay } from '@/components/animations/SpotlightCard';
import { GradientText } from '@/components/animations/GradientText';
import {
  Search,
  Eye,
  GitFork,
  Heart,
  Loader2,
  LayoutGrid,
  ChevronDown,
  Award,
  ClipboardCheck,
} from 'lucide-react';

const CATEGORIES = [
  'All',
  'E-Commerce',
  'Fintech',
  'Real-Time',
  'SaaS',
  'Social Media',
  'Healthcare',
  'IoT',
  'AI/ML',
  'DevOps',
  'Other',
] as const;

const SORT_OPTIONS = [
  { value: 'recent', label: 'Recent' },
  { value: 'popular', label: 'Popular' },
  { value: 'most-forked', label: 'Most Forked' },
] as const;

const PAGE_SIZE = 12;

function formatCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return String(count);
}

export function GalleryPage() {
  const navigate = useNavigate();

  const [designs, setDesigns] = useState<PublishedDesign[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('recent');

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchDesigns = useCallback(
    async (
      opts: {
        search?: string;
        category?: string;
        sort?: string;
        page?: number;
        append?: boolean;
      } = {},
    ) => {
      const isAppend = opts.append ?? false;
      if (isAppend) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const params: Record<string, string | number> = {
          page: opts.page ?? 1,
          limit: PAGE_SIZE,
          sort: opts.sort ?? sort,
        };
        const searchVal = opts.search ?? search;
        if (searchVal.trim()) params.search = searchVal.trim();
        const catVal = opts.category ?? category;
        if (catVal !== 'All') params.category = catVal;

        const data = await galleryService.browse(params);
        if (isAppend) {
          setDesigns((prev) => [...prev, ...data.designs]);
        } else {
          setDesigns(data.designs);
        }
        setTotal(data.total);
      } catch {
        setError('Failed to load designs. Please try again.');
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [search, category, sort],
  );

  // Initial load
  useEffect(() => {
    fetchDesigns({ page: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When filters change, reset and reload
  const handleCategoryChange = (value: string) => {
    setCategory(value);
    setPage(1);
    fetchDesigns({ category: value, page: 1 });
  };

  const handleSortChange = (value: string) => {
    setSort(value);
    setPage(1);
    fetchDesigns({ sort: value, page: 1 });
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      fetchDesigns({ search: value, page: 1 });
    }, 400);
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchDesigns({ page: nextPage, append: true });
  };

  const hasMore = designs.length < total;

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <SEO
        title="Architecture Gallery"
        description="Explore real-world system architecture designs created by the community. Browse e-commerce, fintech, real-time, and more architecture patterns."
        path="/gallery"
      />
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Architecture Gallery
        </h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm sm:text-base">
          Browse community-designed system architectures.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search designs..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Category Filter */}
        <div className="relative">
          <select
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="h-9 w-full sm:w-44 appearance-none rounded-md border border-input bg-background px-3 pr-8 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        </div>

        {/* Sort Filter */}
        <div className="relative">
          <select
            value={sort}
            onChange={(e) => handleSortChange(e.target.value)}
            className="h-9 w-full sm:w-40 appearance-none rounded-md border border-input bg-background px-3 pr-8 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">
            Loading designs...
          </p>
        </div>
      ) : error ? (
        /* Error State */
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-destructive mb-4">{error}</p>
          <Button
            variant="outline"
            onClick={() => fetchDesigns({ page: 1 })}
          >
            Try Again
          </Button>
        </div>
      ) : designs.length === 0 ? (
        /* Empty State */
        <Card className="text-center py-16">
          <CardContent>
            <LayoutGrid className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">
              <GradientText>No designs found</GradientText>
            </h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              {search || category !== 'All'
                ? 'Try adjusting your search or filters to find what you are looking for.'
                : 'No designs have been published yet. Be the first to share your architecture!'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Results count */}
          <p className="text-sm text-muted-foreground mb-4">
            Showing {designs.length} of {total} design
            {total !== 1 ? 's' : ''}
          </p>

          {/* Design Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {designs.map((design) => (
              <DesignCard
                key={design.id}
                design={design}
                onView={() => navigate(`/gallery/${design.slug}`)}
              />
            ))}
          </div>

          {/* Load More */}
          {hasMore && (
            <div className="flex justify-center mt-8">
              <Button
                variant="outline"
                size="lg"
                onClick={handleLoadMore}
                disabled={isLoadingMore}
              >
                {isLoadingMore ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  'Load More'
                )}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ─── Design Card ─────────────────────────────────────────────────────── */

function DesignCard({
  design,
  onView,
}: {
  design: PublishedDesign;
  onView: () => void;
}) {
  return (
    <TiltCard className="h-full" max={5}>
    <Card className="group relative flex h-full flex-col overflow-hidden hover:shadow-md transition-shadow">
      <SpotlightOverlay color="color-mix(in oklab, var(--primary) 16%, transparent)" />
      <CardHeader className="pb-2 relative">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-snug line-clamp-1">
            {design.title}
          </CardTitle>
          <Badge variant="secondary" className="shrink-0 text-[11px]">
            {design.category}
          </Badge>
        </div>
        <CardDescription className="line-clamp-2 mt-1">
          {design.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1">
        {/* Tags */}
        {design.tags && design.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {design.tags.slice(0, 4).map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="text-[10px] px-1.5 py-0 font-normal"
              >
                {tag}
              </Badge>
            ))}
            {design.tags.length > 4 && (
              <span className="text-[10px] text-muted-foreground self-center">
                +{design.tags.length - 4}
              </span>
            )}
          </div>
        )}

        {/* AI grade badge — social proof for scored designs */}
        {design.score && (
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <Award className="h-3 w-3" />
              AI score {design.score.overallScore.toFixed(1)}/10
            </span>
            {design.score.rubricTotal > 0 && (
              <span
                className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/5 px-2 py-0.5 text-[11px] font-medium text-primary"
                title={
                  design.score.challengeTitle
                    ? `Challenge: ${design.score.challengeTitle}`
                    : undefined
                }
              >
                <ClipboardCheck className="h-3 w-3" />
                Rubric {design.score.rubricMet}/{design.score.rubricTotal}
              </span>
            )}
          </div>
        )}

        {/* Author */}
        <p className="text-xs text-muted-foreground">
          by{' '}
          <span className="font-medium text-foreground">
            {design.author?.name ?? 'Anonymous'}
          </span>
        </p>
      </CardContent>

      <CardFooter className="flex items-center justify-between border-t pt-4">
        {/* Stats */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" />
            {formatCount(design.viewCount)}
          </span>
          <span className="flex items-center gap-1">
            <GitFork className="h-3.5 w-3.5" />
            {formatCount(design.forkCount)}
          </span>
          <span className="flex items-center gap-1">
            <Heart className="h-3.5 w-3.5" />
            {formatCount(design.likeCount)}
          </span>
        </div>

        <Button variant="outline" size="sm" onClick={onView}>
          View
        </Button>
      </CardFooter>
    </Card>
    </TiltCard>
  );
}
