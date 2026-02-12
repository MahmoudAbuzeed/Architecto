import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useChatStore } from '@/store/chat.store';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { DesignPanel } from '@/components/design/DesignPanel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Loader2 } from 'lucide-react';

export function SessionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    currentSession,
    currentDesign,
    isLoading,
    messages,
    loadSession,
    streamInitial,
    clearCurrentSession,
  } = useChatStore();

  useEffect(() => {
    if (id) {
      loadSession(id);
    }
    return () => {
      clearCurrentSession();
    };
  }, [id, loadSession, clearCurrentSession]);

  // Once session is loaded, if there's only a user message and no assistant reply, stream the initial response
  useEffect(() => {
    if (
      currentSession &&
      messages.length === 1 &&
      messages[0].role === 'USER'
    ) {
      streamInitial();
    }
  }, [currentSession, messages, streamInitial]);

  if (isLoading && !currentSession) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!currentSession) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] gap-4">
        <p className="text-muted-foreground">Session not found</p>
        <Button variant="outline" onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Session Header */}
      <div className="flex items-center gap-3 px-4 py-2 border-b bg-background shrink-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/dashboard')}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="font-semibold truncate">{currentSession.title}</h1>
          {currentSession.description && (
            <p className="text-xs text-muted-foreground truncate">
              {currentSession.description}
            </p>
          )}
        </div>
        <Badge
          variant={
            currentSession.status === 'COMPLETED' ? 'default' : 'secondary'
          }
        >
          {currentSession.status === 'INTERVIEWING'
            ? 'In Progress'
            : currentSession.status === 'GENERATING'
              ? 'Generating...'
              : 'Completed'}
        </Badge>
      </div>

      {/* Split View */}
      <div className="flex-1 flex min-h-0">
        {/* Chat Panel - Left */}
        <div
          className={
            currentDesign
              ? 'w-1/2 border-r flex flex-col min-h-0'
              : 'w-full flex flex-col min-h-0'
          }
        >
          <ChatPanel />
        </div>

        {/* Design Panel - Right (shown when design is generated) */}
        {currentDesign && (
          <div className="w-1/2 flex flex-col min-h-0">
            <DesignPanel design={currentDesign} />
          </div>
        )}
      </div>
    </div>
  );
}
