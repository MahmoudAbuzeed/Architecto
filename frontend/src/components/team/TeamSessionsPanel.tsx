import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DesignCommentsPanel } from '@/components/team/DesignCommentsPanel';
import { ReviewStatusBadge } from '@/components/team/ReviewStatusBadge';
import {
  AlertTriangle,
  CheckCircle,
  Eye,
  ExternalLink,
  MessageSquare,
  MoreVertical,
  PenTool,
  Plus,
} from 'lucide-react';
import type { ReviewStatus, TeamSession } from '@/types';

interface Props {
  sessions: TeamSession[];
  filteredSessions: TeamSession[];
  sessionFilter: 'all' | ReviewStatus;
  onSessionFilterChange: (value: 'all' | ReviewStatus) => void;
  sessionSort: 'date' | 'comments';
  onSessionSortChange: (value: 'date' | 'comments') => void;
  isOwnerOrAdmin: boolean;
  currentUserId: string | undefined;
  commentsSessionId: string | null;
  onOpenComments: (sessionId: string | null) => void;
  onNewDesign: () => void;
  onNavigateToSession: (sessionId: string) => void;
  onRequestReview: (ts: TeamSession) => void;
  onReviewAction: (ts: TeamSession, status: ReviewStatus) => void;
}

export function TeamSessionsPanel({
  sessions,
  filteredSessions,
  sessionFilter,
  onSessionFilterChange,
  sessionSort,
  onSessionSortChange,
  isOwnerOrAdmin,
  currentUserId,
  commentsSessionId,
  onOpenComments,
  onNewDesign,
  onNavigateToSession,
  onRequestReview,
  onReviewAction,
}: Props) {
  return (
    <div className="space-y-4">
      {/* Actions bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <select
            value={sessionFilter}
            onChange={(e) =>
              onSessionFilterChange(e.target.value as 'all' | ReviewStatus)
            }
            className="text-xs border rounded px-2 py-1.5 bg-background shrink-0"
          >
            <option value="all">All Status</option>
            <option value="DRAFT">Draft</option>
            <option value="PENDING_REVIEW">Pending</option>
            <option value="IN_REVIEW">In Review</option>
            <option value="CHANGES_REQUESTED">Changes</option>
            <option value="APPROVED">Approved</option>
          </select>
          <select
            value={sessionSort}
            onChange={(e) =>
              onSessionSortChange(e.target.value as 'date' | 'comments')
            }
            className="text-xs border rounded px-2 py-1.5 bg-background shrink-0"
          >
            <option value="date">Sort: Date</option>
            <option value="comments">Sort: Comments</option>
          </select>
        </div>
        <Button
          size="sm"
          className="gap-1 w-full sm:w-auto shrink-0"
          onClick={onNewDesign}
        >
          <PenTool className="h-4 w-4" />
          <span className="sm:inline">New Team Design</span>
        </Button>
      </div>

      {/* Comments slide-over */}
      {commentsSessionId && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Comments
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onOpenComments(null)}
              >
                Close
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0 max-h-96 overflow-hidden">
            <DesignCommentsPanel
              sessionId={commentsSessionId}
              currentUserId={currentUserId}
            />
          </CardContent>
        </Card>
      )}

      {/* Session cards */}
      {filteredSessions.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <PenTool className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
            <p className="text-sm text-muted-foreground mb-3">
              {sessions.length === 0
                ? 'No shared designs yet. Create a new team design or share one from your dashboard.'
                : 'No designs match the selected filter.'}
            </p>
            {sessions.length === 0 && (
              <Button size="sm" onClick={onNewDesign}>
                <Plus className="h-3 w-3 mr-1" /> Create Design
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {filteredSessions.map((ts) => (
            <Card
              key={ts.id}
              className="hover:shadow-md transition-shadow group cursor-pointer"
              onClick={() => onNavigateToSession(ts.session.id)}
            >
              <CardContent className="py-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {ts.session.title}
                    </p>
                    {ts.session.design?.summary && (
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {ts.session.design.summary}
                      </p>
                    )}
                  </div>
                  <div onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0"
                        >
                          <MoreVertical className="h-3.5 w-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => onNavigateToSession(ts.session.id)}
                        >
                          <ExternalLink className="h-3 w-3 mr-2" /> View Design
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onOpenComments(ts.sessionId)}
                        >
                          <MessageSquare className="h-3 w-3 mr-2" /> Comments
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {ts.reviewStatus === 'DRAFT' && (
                          <DropdownMenuItem onClick={() => onRequestReview(ts)}>
                            <Eye className="h-3 w-3 mr-2" /> Request Review
                          </DropdownMenuItem>
                        )}
                        {isOwnerOrAdmin && ts.reviewStatus === 'PENDING_REVIEW' && (
                          <>
                            <DropdownMenuItem
                              onClick={() => onReviewAction(ts, 'APPROVED')}
                            >
                              <CheckCircle className="h-3 w-3 mr-2" /> Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                onReviewAction(ts, 'CHANGES_REQUESTED')
                              }
                            >
                              <AlertTriangle className="h-3 w-3 mr-2" /> Request
                              Changes
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap mt-2">
                  <ReviewStatusBadge status={ts.reviewStatus} size="sm" />
                  <Badge variant="outline" className="text-[10px]">
                    {ts.session.mode}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">
                    by {ts.session.user.name}
                  </span>
                </div>

                <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                  <span>{ts.session._count.messages} messages</span>
                  {ts.session._count.comments > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenComments(ts.sessionId);
                      }}
                      className="flex items-center gap-0.5 hover:text-foreground transition-colors"
                    >
                      <MessageSquare className="h-3 w-3" />
                      {ts.session._count.comments}
                    </button>
                  )}
                  <span className="ml-auto">
                    {new Date(ts.sharedAt).toLocaleDateString()}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
