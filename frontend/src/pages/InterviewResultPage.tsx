import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { interviewService } from '@/services/interview.service';
import { InterviewResultPanel } from '@/components/interview/InterviewResultPanel';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, MessageSquare } from 'lucide-react';
import type { InterviewResult } from '@/types';

export function InterviewResultPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [result, setResult] = useState<InterviewResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    interviewService
      .getResult(id)
      .then((r) => setResult(r))
      .catch(() => setError('Interview result not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-muted-foreground">{error || 'Result not found'}</p>
        <Button variant="outline" onClick={() => navigate('/interview')}>
          Back to Interview Prep
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5"
          onClick={() => navigate('/interview')}
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <div className="flex-1">
          <h1 className="font-semibold">
            {result.session?.title || 'Interview Result'}
          </h1>
          <p className="text-xs text-muted-foreground">
            {result.completedAt
              ? new Date(result.completedAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : 'In progress'}
          </p>
        </div>
        {result.sessionId && (
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => navigate(`/session/${result.sessionId}`)}
          >
            <MessageSquare className="h-4 w-4" />
            View Chat
          </Button>
        )}
      </div>

      {/* Results */}
      <InterviewResultPanel result={result} />
    </div>
  );
}
