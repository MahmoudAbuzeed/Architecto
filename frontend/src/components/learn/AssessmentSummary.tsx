import { CheckCircle, Zap } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import type { LearnerProgress } from '@/types';

interface AssessmentSummaryProps {
  progress: LearnerProgress;
}

export function AssessmentSummary({ progress }: AssessmentSummaryProps) {
  const summary = progress.profile.assessmentSummary;
  if (!summary || summary.skipped) return null;

  return (
    <Card className="mb-8 border-border/40 bg-card/60 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Your Assessment Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">{summary.notes}</p>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium text-xs uppercase tracking-wider text-emerald-500 mb-2">Strengths</h4>
            <ul className="space-y-1.5">
              {(summary.strengths ?? []).map((s, i) => (
                <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-xs uppercase tracking-wider text-amber-500 mb-2">Areas to Improve</h4>
            <ul className="space-y-1.5">
              {(summary.weaknesses ?? []).map((w, i) => (
                <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                  <Zap className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  {w}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
