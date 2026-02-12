import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Tradeoff } from '@/types';

interface TradeoffsPanelProps {
  tradeoffs: Tradeoff[];
}

export function TradeoffsPanel({ tradeoffs }: TradeoffsPanelProps) {
  if (!tradeoffs?.length) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No tradeoff analysis available.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {tradeoffs.map((tradeoff, index) => (
        <Card key={index}>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{tradeoff.decision}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs font-medium mb-1">Reasoning</p>
              <p className="text-sm text-muted-foreground">
                {tradeoff.reasoning}
              </p>
            </div>
            {tradeoff.alternatives?.length > 0 && (
              <div>
                <p className="text-xs font-medium mb-1">
                  Alternatives Considered
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {tradeoff.alternatives.map((alt, i) => (
                    <Badge key={i} variant="outline" className="text-xs">
                      {alt}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {tradeoff.risks && (
              <div>
                <p className="text-xs font-medium mb-0.5">Risks</p>
                <p className="text-sm text-destructive/80">{tradeoff.risks}</p>
              </div>
            )}
            {tradeoff.reversibility && (
              <div>
                <p className="text-xs font-medium mb-0.5">Reversibility</p>
                <p className="text-sm text-muted-foreground italic">
                  {tradeoff.reversibility}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
