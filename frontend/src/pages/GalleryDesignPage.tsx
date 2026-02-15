import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { galleryService } from '@/services/gallery.service';
import { useAuthStore } from '@/store/auth.store';
import type { PublishedDesign } from '@/types';
import { DesignPanel } from '@/components/design/DesignPanel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ArrowLeft,
  Eye,
  GitFork,
  Heart,
  Loader2,
  Calendar,
  User,
  AlertCircle,
  LogIn,
} from 'lucide-react';

function formatCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return String(count);
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function GalleryDesignPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  const [design, setDesign] = useState<PublishedDesign | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isTogglingLike, setIsTogglingLike] = useState(false);
  const [isForking, setIsForking] = useState(false);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [authAction, setAuthAction] = useState<'like' | 'fork'>('like');

  const loadDesign = useCallback(async () => {
    if (!slug) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await galleryService.getBySlug(slug);
      setDesign(data);
      setLikeCount(data.likeCount);
    } catch {
      setError('Failed to load design. It may not exist or has been removed.');
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

  // Check if the current user has liked this design
  const checkLiked = useCallback(async () => {
    if (!slug || !isAuthenticated) return;
    try {
      const { liked } = await galleryService.isLiked(slug);
      setIsLiked(liked);
    } catch {
      // Silently fail — non-critical
    }
  }, [slug, isAuthenticated]);

  useEffect(() => {
    loadDesign();
  }, [loadDesign]);

  useEffect(() => {
    checkLiked();
  }, [checkLiked]);

  const requireAuth = (action: 'like' | 'fork'): boolean => {
    if (!isAuthenticated) {
      setAuthAction(action);
      setShowAuthDialog(true);
      return false;
    }
    return true;
  };

  const handleToggleLike = async () => {
    if (!slug || !requireAuth('like')) return;
    setIsTogglingLike(true);
    try {
      if (isLiked) {
        await galleryService.unlike(slug);
        setIsLiked(false);
        setLikeCount((c) => Math.max(0, c - 1));
      } else {
        await galleryService.like(slug);
        setIsLiked(true);
        setLikeCount((c) => c + 1);
      }
    } catch {
      // Revert optimistic UI would go here
    } finally {
      setIsTogglingLike(false);
    }
  };

  const handleFork = async () => {
    if (!slug || !requireAuth('fork')) return;
    setIsForking(true);
    try {
      const { sessionId } = await galleryService.fork(slug);
      navigate(`/session/${sessionId}`);
    } catch {
      setError('Failed to fork design. Please try again.');
    } finally {
      setIsForking(false);
    }
  };

  /* ────── Loading ────── */
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="mt-3 text-sm text-muted-foreground">
          Loading design...
        </p>
      </div>
    );
  }

  /* ────── Error ────── */
  if (error || !design) {
    return (
      <div className="container mx-auto max-w-7xl px-4 py-8">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/gallery')}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Gallery
        </Button>
        <div className="flex flex-col items-center justify-center py-20">
          <AlertCircle className="h-10 w-10 text-destructive mb-3" />
          <p className="text-destructive mb-4">
            {error ?? 'Design not found.'}
          </p>
          <Button variant="outline" onClick={() => navigate('/gallery')}>
            Browse Gallery
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      {/* Back button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate('/gallery')}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Gallery
      </Button>

      {/* ──── Header ──── */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {design.title}
            </h1>
            <p className="text-muted-foreground mt-2 max-w-2xl">
              {design.description}
            </p>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" />
                {design.author?.name ?? 'Anonymous'}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(design.createdAt)}
              </span>
              <Badge variant="secondary">{design.category}</Badge>
            </div>

            {/* Tags */}
            {design.tags && design.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {design.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="text-xs font-normal"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2 shrink-0">
            <Button
              variant={isLiked ? 'default' : 'outline'}
              size="sm"
              onClick={handleToggleLike}
              disabled={isTogglingLike}
              className="gap-1.5"
            >
              <Heart
                className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`}
              />
              {isLiked ? 'Liked' : 'Like'}
            </Button>

            <Button
              size="sm"
              onClick={handleFork}
              disabled={isForking}
              className="gap-1.5"
            >
              {isForking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <GitFork className="h-4 w-4" />
              )}
              Fork This Design
            </Button>
          </div>
        </div>
      </div>

      {/* ──── Stats Bar ──── */}
      <div className="flex items-center gap-4 sm:gap-6 rounded-lg border bg-muted/30 px-3 sm:px-5 py-3 mb-6 overflow-x-auto scrollbar-hide">
        <StatItem icon={<Eye className="h-4 w-4" />} label="Views" value={design.viewCount} />
        <StatItem icon={<GitFork className="h-4 w-4" />} label="Forks" value={design.forkCount} />
        <StatItem icon={<Heart className="h-4 w-4" />} label="Likes" value={likeCount} />
      </div>

      {/* ──── Design Panel ──── */}
      <div className="rounded-lg border bg-card overflow-hidden">
        <DesignPanel design={design.designJson} />
      </div>

      {/* ──── Auth Dialog ──── */}
      <Dialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <LogIn className="h-5 w-5" />
              Sign in required
            </DialogTitle>
            <DialogDescription>
              You need to be signed in to{' '}
              {authAction === 'like' ? 'like' : 'fork'} designs. Create a free
              account or log in to continue.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowAuthDialog(false)}>
              Cancel
            </Button>
            <Button onClick={() => navigate('/login')}>
              <LogIn className="mr-2 h-4 w-4" />
              Sign In
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ─── Stat Item ────────────────────────────────────────────────────── */

function StatItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">{icon}</span>
      <span className="font-semibold">{formatCount(value)}</span>
      <span className="text-muted-foreground hidden sm:inline">{label}</span>
    </div>
  );
}
