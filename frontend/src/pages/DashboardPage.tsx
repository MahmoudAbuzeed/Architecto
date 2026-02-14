import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChatStore } from '@/store/chat.store';
import { galleryService } from '@/services/gallery.service';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Plus,
  MessageSquare,
  CheckCircle,
  Clock,
  Loader2,
  Trash2,
  Share2,
  GraduationCap,
  Cpu,
  ScanSearch,
} from 'lucide-react';

export function DashboardPage() {
  const { sessions, isLoading, loadSessions, createSession, deleteSession } =
    useChatStore();
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleNewDesign = async () => {
    if (isCreating) return;
    setIsCreating(true);
    try {
      const sessionId = await createSession('New Chat');
      navigate(`/session/${sessionId}`);
    } catch (error) {
      console.error('Failed to create session:', error);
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
      {/* Mode Tabs */}
      <div className="flex items-center gap-2 mb-6">
        <Button variant="default" size="sm" className="gap-1.5">
          <Cpu className="h-4 w-4" />
          Design Mode
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => navigate('/learn')}
        >
          <GraduationCap className="h-4 w-4" />
          Learn Mode
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => navigate('/analyze')}
        >
          <ScanSearch className="h-4 w-4" />
          Analyze Mode
        </Button>
      </div>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Your Designs</h1>
          <p className="text-muted-foreground mt-1">
            Create and manage your system architecture designs
          </p>
        </div>
        <Button size="lg" onClick={handleNewDesign} disabled={isCreating}>
          {isCreating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating...
            </>
          ) : (
            <>
              <Plus className="mr-2 h-4 w-4" />
              New Design
            </>
          )}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : sessions.filter((s) => s.mode === 'DESIGN').length === 0 ? (
        <Card className="text-center py-16">
          <CardContent>
            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No sessions yet</h3>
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
            <Card
              key={session.id}
              className="cursor-pointer hover:shadow-md transition-shadow group"
              onClick={() => navigate(`/session/${session.id}`)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg truncate">
                      {session.title}
                    </CardTitle>
                    {session.description && (
                      <CardDescription className="mt-1 line-clamp-2">
                        {session.description}
                      </CardDescription>
                    )}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2">
                    {session.status === 'COMPLETED' && (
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
                          }).then(() => {
                            alert('Published to gallery!');
                          }).catch(() => {
                            alert('Failed to publish or already published.');
                          });
                        }}
                      >
                        <Share2 className="h-4 w-4 text-primary" />
                      </Button>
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
          ))}
        </div>
      )}
    </div>
  );
}
