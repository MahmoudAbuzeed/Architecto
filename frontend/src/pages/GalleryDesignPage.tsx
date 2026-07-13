import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { galleryService, type GalleryComment } from '@/services/gallery.service';
import { useAuthStore } from '@/store/auth.store';
import type { PublishedDesign } from '@/types';
import { DesignPanel } from '@/components/design/DesignPanel';
import { SEO } from '@/components/SEO';
import { ShareButtons } from '@/components/gallery/ShareButtons';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GradientText } from '@/components/animations/GradientText';
import { useJuice } from '@/hooks/useJuice';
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
  MessageCircle,
  Send,
  Trash2,
  Reply,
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

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(dateStr);
}

export function GalleryDesignPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const juice = useJuice();

  const [design, setDesign] = useState<PublishedDesign | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isTogglingLike, setIsTogglingLike] = useState(false);
  const [isForking, setIsForking] = useState(false);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [authAction, setAuthAction] = useState<'like' | 'fork' | 'comment'>('like');

  // Comments state
  const [comments, setComments] = useState<GalleryComment[]>([]);
  const [commentCount, setCommentCount] = useState(0);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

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

  const checkLiked = useCallback(async () => {
    if (!slug || !isAuthenticated) return;
    try {
      const { liked } = await galleryService.isLiked(slug);
      setIsLiked(liked);
    } catch {
      // non-critical
    }
  }, [slug, isAuthenticated]);

  const loadComments = useCallback(async () => {
    if (!slug) return;
    setCommentsLoading(true);
    try {
      const [commentsData, { count }] = await Promise.all([
        galleryService.getComments(slug),
        galleryService.getCommentCount(slug),
      ]);
      setComments(commentsData);
      setCommentCount(count);
    } catch {
      // non-critical
    } finally {
      setCommentsLoading(false);
    }
  }, [slug]);

  useEffect(() => { loadDesign(); }, [loadDesign]);
  useEffect(() => { checkLiked(); }, [checkLiked]);
  useEffect(() => { loadComments(); }, [loadComments]);

  const requireAuth = (action: 'like' | 'fork' | 'comment'): boolean => {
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

  const handleAddComment = async () => {
    if (!slug || !newComment.trim() || !requireAuth('comment')) return;
    setSubmittingComment(true);
    try {
      await galleryService.addComment(slug, newComment.trim());
      setNewComment('');
      await loadComments();
    } catch {
      // handled silently
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleReply = async (parentId: string) => {
    if (!slug || !replyContent.trim() || !requireAuth('comment')) return;
    setSubmittingComment(true);
    try {
      await galleryService.addComment(slug, replyContent.trim(), parentId);
      setReplyContent('');
      setReplyingTo(null);
      await loadComments();
    } catch {
      // handled silently
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await galleryService.deleteComment(commentId);
      await loadComments();
    } catch {
      // handled silently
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
      <SEO
        title={design.title}
        description={(design.description || '').slice(0, 160)}
        path={`/gallery/${design.slug}`}
      />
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
              <GradientText>{design.title}</GradientText>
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
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button
              variant={isLiked ? 'default' : 'outline'}
              size="sm"
              onClick={handleToggleLike}
              disabled={isTogglingLike}
              className="gap-1.5"
            >
              <motion.span
                key={isLiked ? 'liked' : 'unliked'}
                animate={isLiked ? juice.pop : undefined}
                transition={juice.popTransition}
                className="inline-flex"
              >
                <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
              </motion.span>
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

            <ShareButtons title={design.title} slug={design.slug} />
          </div>
        </div>
      </div>

      {/* ──── Stats Bar ──── */}
      <div className="flex items-center gap-4 sm:gap-6 rounded-lg border bg-muted/30 px-3 sm:px-5 py-3 mb-6 overflow-x-auto scrollbar-hide">
        <StatItem icon={<Eye className="h-4 w-4" />} label="Views" value={design.viewCount} />
        <StatItem icon={<GitFork className="h-4 w-4" />} label="Forks" value={design.forkCount} />
        <StatItem icon={<Heart className="h-4 w-4" />} label="Likes" value={likeCount} />
        <StatItem icon={<MessageCircle className="h-4 w-4" />} label="Comments" value={commentCount} />
      </div>

      {/* ──── Design Panel ──── */}
      <div className="rounded-lg border bg-card overflow-hidden">
        <DesignPanel design={design.designJson} />
      </div>

      {/* ──── Comments Section ──── */}
      <div className="mt-8 rounded-lg border bg-card p-4 sm:p-6">
        <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
          <MessageCircle className="h-5 w-5" />
          Community Discussion
          {commentCount > 0 && (
            <Badge variant="secondary" className="text-xs">
              {commentCount}
            </Badge>
          )}
        </h2>

        {/* Add comment form */}
        <div className="mb-6">
          {isAuthenticated ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your thoughts on this design..."
                className="flex-1 rounded-md border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAddComment();
                  }
                }}
              />
              <Button
                size="sm"
                onClick={handleAddComment}
                disabled={!newComment.trim() || submittingComment}
              >
                {submittingComment ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          ) : (
            <div className="rounded-md border border-dashed p-4 text-center">
              <p className="text-sm text-muted-foreground mb-2">
                Sign in to join the discussion
              </p>
              <Button size="sm" variant="outline" onClick={() => navigate('/login')}>
                <LogIn className="h-4 w-4 mr-1.5" />
                Sign In
              </Button>
            </div>
          )}
        </div>

        {/* Comments list */}
        {commentsLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : comments.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-8">
            No comments yet. Be the first to share your thoughts!
          </p>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <CommentThread
                key={comment.id}
                comment={comment}
                currentUserId={user?.id}
                replyingTo={replyingTo}
                replyContent={replyContent}
                submittingComment={submittingComment}
                onSetReplyingTo={setReplyingTo}
                onSetReplyContent={setReplyContent}
                onReply={handleReply}
                onDelete={handleDeleteComment}
                onRequireAuth={() => requireAuth('comment')}
              />
            ))}
          </div>
        )}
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
              {authAction === 'like' ? 'like' : authAction === 'fork' ? 'fork' : 'comment on'}{' '}
              designs. Create a free account or log in to continue.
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

/* ─── Comment Thread ──────────────────────────────────────────────── */

function CommentThread({
  comment,
  currentUserId,
  replyingTo,
  replyContent,
  submittingComment,
  onSetReplyingTo,
  onSetReplyContent,
  onReply,
  onDelete,
  onRequireAuth,
}: {
  comment: GalleryComment;
  currentUserId?: string;
  replyingTo: string | null;
  replyContent: string;
  submittingComment: boolean;
  onSetReplyingTo: (id: string | null) => void;
  onSetReplyContent: (s: string) => void;
  onReply: (parentId: string) => void;
  onDelete: (commentId: string) => void;
  onRequireAuth: () => boolean;
}) {
  return (
    <div className="border-b last:border-0 pb-4 last:pb-0">
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-medium shrink-0">
          {comment.user.name?.[0]?.toUpperCase() ?? '?'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium">{comment.user.name}</span>
            <span className="text-xs text-muted-foreground">{timeAgo(comment.createdAt)}</span>
          </div>
          <p className="text-sm mt-1 break-words">{comment.content}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <button
              onClick={() => {
                if (!onRequireAuth()) return;
                onSetReplyingTo(replyingTo === comment.id ? null : comment.id);
                onSetReplyContent('');
              }}
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              <Reply className="h-3 w-3" />
              Reply
            </button>
            {currentUserId === comment.userId && (
              <button
                onClick={() => onDelete(comment.id)}
                className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1"
              >
                <Trash2 className="h-3 w-3" />
                Delete
              </button>
            )}
          </div>

          {/* Reply form */}
          {replyingTo === comment.id && (
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={replyContent}
                onChange={(e) => onSetReplyContent(e.target.value)}
                placeholder={`Reply to ${comment.user.name}...`}
                className="flex-1 rounded-md border bg-background px-3 py-1.5 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    onReply(comment.id);
                  }
                }}
                autoFocus
              />
              <Button
                size="sm"
                variant="outline"
                className="h-7 px-2"
                onClick={() => onReply(comment.id)}
                disabled={!replyContent.trim() || submittingComment}
              >
                {submittingComment ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Send className="h-3 w-3" />
                )}
              </Button>
            </div>
          )}

          {/* Replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-3 ml-4 border-l-2 pl-3 space-y-3">
              {comment.replies.map((reply) => (
                <div key={reply.id} className="flex items-start gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs font-medium shrink-0">
                    {reply.user.name?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-medium">{reply.user.name}</span>
                      <span className="text-[11px] text-muted-foreground">{timeAgo(reply.createdAt)}</span>
                    </div>
                    <p className="text-xs mt-0.5 break-words">{reply.content}</p>
                    {currentUserId === reply.userId && (
                      <button
                        onClick={() => onDelete(reply.id)}
                        className="text-[11px] text-muted-foreground hover:text-destructive flex items-center gap-0.5 mt-1"
                      >
                        <Trash2 className="h-2.5 w-2.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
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
