import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChatStore } from '@/store/chat.store';
import { useAuthStore } from '@/store/auth.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { getUserTier } from '@/hooks/useSubscription';
import { galleryService } from '@/services/gallery.service';
import { ChallengeBrowser } from '@/components/design/ChallengeBrowser';
import { FirstLoopCard } from '@/components/learn/FirstLoopCard';
import { FreeTierBanner } from '@/components/credits/FreeTierBanner';
import { SEO } from '@/components/SEO';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ErrorDialog } from '@/components/ui/error-dialog';
import { log } from '@/lib/log';
import { EMPTY_QUIPS, pickQuip } from '@/lib/quips';
import { ShareWithTeamDialog } from '@/components/team/ShareWithTeamDialog';
import { TiltCard } from '@/components/animations/TiltCard';
import { SpotlightOverlay } from '@/components/animations/SpotlightCard';
import { StarBorder } from '@/components/animations/StarBorder';
import { GradientText } from '@/components/animations/GradientText';
import {
  Plus,
  MessageSquare,
  CheckCircle,
  Clock,
  Loader2,
  Trash2,
  Share2,
  Users,
  Lock,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

export function DesignDashboardPage() {
  const { sessions, isLoading, loadSessions, createSession, deleteSession } =
    useChatStore();
  const setShowUpgradeToPro = useChatStore((s) => s.setShowUpgradeToPro);
  const user = useAuthStore((s) => s.user);
  const lockFreeDesign = useAuthStore((s) => s.lockFreeDesign);
  const designLocked = useAuthStore((s) => s.user?.freeDesignLocked ?? false);
  const learnEnabled = useFeatureFlagStore((s) => s.isEnabled('learn'));
  const teamsEnabled = useFeatureFlagStore((s) => s.isEnabled('teams'));
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<{ title?: string; message: string } | null>(null);
  const [successDialog, setSuccessDialog] = useState<{ title: string; message: string } | null>(null);
  const [shareTarget, setShareTarget] = useState<{ id: string; title: string } | null>(null);
  const [emptyQuip] = useState(() => pickQuip(EMPTY_QUIPS));

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleNewDesign = async () => {
    if (isCreating) return;
    // Free user who already spent their one design: close the door here instead
    // of creating a session that would fail mid-stream. Server still enforces.
    if (designLocked) {
      setShowUpgradeToPro(true);
      return;
    }
    setIsCreating(true);
    try {
      const sessionId = await createSession('New Chat');
      // Free tier gets a single design — optimistically lock the door now so the
      // dashboard reflects it immediately; server's freeDesignLocked is
      // authoritative on the next profile load.
      if (getUserTier(user) === 'free') lockFreeDesign();
      navigate(`/session/${sessionId}`);
    } catch (error) {
      // Server may reject (free user already used their design) — surface the
      // upgrade prompt instead of a silent failure.
      const code = (error as { response?: { data?: { code?: string } } })
        ?.response?.data?.code;
      if (code === 'UPGRADE_REQUIRED') {
        lockFreeDesign();
        setShowUpgradeToPro(true);
      } else {
        log.error('Failed to create session', error);
      }
    } finally {
      setIsCreating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'INTERVIEWING':
        return (
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" />
            In Progress
          </Badge>
        );
      case 'GENERATING':
        return (
          <Badge className="gap-1 bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
            <Loader2 className="h-3 w-3 animate-spin" />
            Generating
          </Badge>
        );
      case 'COMPLETED':
        return (
          <Badge className="gap-1 bg-green-500/10 text-green-600 border-green-500/20">
            <CheckCircle className="h-3 w-3" />
            Completed
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <SEO title="Your Designs" description="Manage your system architecture designs." path="/design" />
      <ErrorDialog
        open={!!error}
        onOpenChange={() => setError(null)}
        title={error?.title}
        message={error?.message || ''}
      />

      <Dialog open={!!successDialog} onOpenChange={() => setSuccessDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/10">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <DialogTitle>{successDialog?.title}</DialogTitle>
            </div>
            <DialogDescription className="pt-2">
              {successDialog?.message}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setSuccessDialog(null)}>OK</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <FreeTierBanner context="design" />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Your Designs</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Create and manage your system architecture designs
          </p>
        </div>
        {(() => {
          const btn = (
            <Button
              size="lg"
              onClick={handleNewDesign}
              disabled={isCreating}
              variant={designLocked ? 'outline' : 'default'}
              className="w-full sm:w-auto"
              title={designLocked ? 'Go Pro to design unlimited systems' : undefined}
            >
              {isCreating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : designLocked ? (
                <>
                  <Lock className="mr-2 h-4 w-4" />
                  Upgrade to design more
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  New Design
                </>
              )}
            </Button>
          );
          return designLocked || isCreating ? (
            btn
          ) : (
            <StarBorder rounded="rounded-md" className="w-full sm:w-auto">
              {btn}
            </StarBorder>
          );
        })()}
      </div>

      {learnEnabled && <FirstLoopCard />}

      {learnEnabled && <ChallengeBrowser />}

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : sessions.filter((s) => s.mode === 'DESIGN').length === 0 ? (
        <Card className="text-center py-16">
          <CardContent>
            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-1">
              <GradientText>No sessions yet</GradientText>
            </h3>
            <p className="text-sm text-muted-foreground/80 mb-3 italic">{emptyQuip}</p>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Start your first session — design a system from scratch, solve a
              specific problem, compare technologies, or get an architecture review.
            </p>
            <Button onClick={handleNewDesign} disabled={isCreating}>
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Design
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sessions.filter((s) => s.mode === 'DESIGN').map((session) => (
            <TiltCard key={session.id} className="h-full" max={5}>
            <Card
              className="relative h-full overflow-hidden cursor-pointer hover:shadow-md transition-shadow group"
              onClick={() => navigate(`/session/${session.id}`)}
            >
              <SpotlightOverlay color="color-mix(in oklab, var(--primary) 16%, transparent)" />
              <CardHeader className="pb-3 relative">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg line-clamp-2 break-words">
                      {session.title}
                    </CardTitle>
                    {session.description && (
                      <CardDescription className="mt-1 line-clamp-2 break-words">
                        {session.description}
                      </CardDescription>
                    )}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    {session.status === 'COMPLETED' && (
                      <>
                        {teamsEnabled && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Share with Team"
                            onClick={(e) => {
                              e.stopPropagation();
                              setShareTarget({ id: session.id, title: session.title });
                            }}
                          >
                            <Users className="h-4 w-4 text-blue-500" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Publish to Gallery"
                          onClick={(e) => {
                            e.stopPropagation();
                            galleryService.publish({
                              sessionId: session.id,
                              title: session.title,
                              description: session.description || session.title,
                              category: 'General',
                            }, { suppressErrorToast: true }).then(() => {
                              setSuccessDialog({
                                title: 'Published!',
                                message: 'Your design has been published to the gallery successfully.',
                              });
                            }).catch(() => {
                              setError({
                                title: 'Publish Failed',
                                message: 'Failed to publish design. It may already be published or there was an error.',
                              });
                            });
                          }}
                        >
                          <Share2 className="h-4 w-4 text-primary" />
                        </Button>
                      </>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSession(session.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  {getStatusBadge(session.status)}
                  <span className="text-xs text-muted-foreground">
                    {new Date(session.updatedAt).toLocaleDateString()}
                  </span>
                </div>
                {session._count && (
                  <p className="text-xs text-muted-foreground mt-2">
                    {session._count.messages} messages
                  </p>
                )}
              </CardContent>
            </Card>
            </TiltCard>
          ))}
        </div>
      )}
      {/* Share with Team Dialog */}
      {shareTarget && (
        <ShareWithTeamDialog
          open={!!shareTarget}
          onOpenChange={(open) => { if (!open) setShareTarget(null); }}
          sessionId={shareTarget.id}
          sessionTitle={shareTarget.title}
        />
      )}
    </div>
  );
}
