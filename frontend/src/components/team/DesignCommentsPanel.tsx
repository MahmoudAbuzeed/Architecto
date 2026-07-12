import { useEffect, useState, useCallback } from 'react';
import { teamService } from '@/services/team.service';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Loader2,
  MessageSquare,
  Send,
  Trash2,
  Reply,
  CornerDownRight,
} from 'lucide-react';
import type { DesignComment } from '@/types';

interface DesignCommentsPanelProps {
  sessionId: string;
  currentUserId?: string;
}

export function DesignCommentsPanel({ sessionId, currentUserId }: DesignCommentsPanelProps) {
  const [comments, setComments] = useState<DesignComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState<{ id: string; name: string } | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadComments = useCallback(() => {
    teamService
      .getComments(sessionId)
      .then(setComments)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [sessionId]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleSubmit = async () => {
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      await teamService.addComment(sessionId, newComment.trim());
      setNewComment('');
      loadComments();
    } catch {
      // Failure surfaced by the global error toast; keep the typed comment so
      // the user can retry without losing what they wrote.
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async () => {
    if (!replyContent.trim() || !replyTo) return;
    setSubmitting(true);
    try {
      await teamService.addComment(sessionId, replyContent.trim(), replyTo.id);
      setReplyContent('');
      setReplyTo(null);
      loadComments();
    } catch {
      // Failure surfaced by the global error toast; keep the typed reply.
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      await teamService.deleteComment(commentId);
      loadComments();
    } catch {
      // ignore
    }
  };

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 60000) return 'just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return d.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Comments list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {comments.length === 0 ? (
          <div className="text-center py-8">
            <MessageSquare className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
            <p className="text-sm text-muted-foreground">
              No comments yet. Start the conversation!
            </p>
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="space-y-2">
              {/* Top-level comment */}
              <div className="rounded-lg border p-3 group">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-medium text-primary">
                      {comment.user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-xs font-medium">{comment.user.name}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {formatTime(comment.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setReplyTo({ id: comment.id, name: comment.user.name })}
                      className="text-muted-foreground hover:text-foreground p-1 rounded"
                      title="Reply"
                    >
                      <Reply className="h-3 w-3" />
                    </button>
                    {currentUserId === comment.user.id && (
                      <button
                        onClick={() => handleDelete(comment.id)}
                        className="text-muted-foreground hover:text-destructive p-1 rounded"
                        title="Delete"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
              </div>

              {/* Replies */}
              {comment.replies && comment.replies.length > 0 && (
                <div className="ml-6 space-y-2">
                  {comment.replies.map((reply) => (
                    <div key={reply.id} className="rounded-lg border border-dashed p-3 group">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <CornerDownRight className="h-3 w-3 text-muted-foreground" />
                          <div className="w-5 h-5 rounded-full bg-muted flex items-center justify-center text-[10px] font-medium">
                            {reply.user.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-xs font-medium">{reply.user.name}</span>
                          <span className="text-[10px] text-muted-foreground">
                            {formatTime(reply.createdAt)}
                          </span>
                        </div>
                        {currentUserId === reply.user.id && (
                          <button
                            onClick={() => handleDelete(reply.id)}
                            className="text-muted-foreground hover:text-destructive p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Delete"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                      <p className="text-sm whitespace-pre-wrap ml-8">{reply.content}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Inline Reply */}
              {replyTo?.id === comment.id && (
                <div className="ml-6 flex gap-2">
                  <Textarea
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder={`Reply to ${replyTo.name}...`}
                    rows={2}
                    className="text-sm"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                        handleReply();
                      }
                    }}
                  />
                  <div className="flex flex-col gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={handleReply}
                      disabled={submitting || !replyContent.trim()}
                      className="h-8 w-8"
                    >
                      {submitting ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Send className="h-3 w-3" />
                      )}
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => { setReplyTo(null); setReplyContent(''); }}
                      className="h-8 w-8 text-xs"
                    >
                      &times;
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* New comment input */}
      <div className="border-t p-3 shrink-0">
        <div className="flex gap-2">
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            rows={2}
            className="text-sm"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                handleSubmit();
              }
            }}
          />
          <Button
            size="icon"
            onClick={handleSubmit}
            disabled={submitting || !newComment.trim()}
            className="shrink-0 self-end"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground mt-1">
          Press Cmd+Enter to submit
        </p>
      </div>
    </div>
  );
}
