import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ScalingNotes } from '@/types';

interface ScalingPanelProps {
  scalingNotes: ScalingNotes;
}

export function ScalingPanel({ scalingNotes }: ScalingPanelProps) {
  if (!scalingNotes) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No scaling notes available.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {scalingNotes.strategy && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Scaling Strategy</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {scalingNotes.strategy}
            </p>
          </CardContent>
        </Card>
      )}

      {scalingNotes.bottlenecks?.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Potential Bottlenecks</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {scalingNotes.bottlenecks.map((b, i) => (
                <li
                  key={i}
                  className="text-sm text-muted-foreground flex items-start gap-2"
                >
                  <span className="text-yellow-500 shrink-0 mt-0.5">!</span>
                  {b}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {scalingNotes.caching && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Caching Strategy</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {scalingNotes.caching}
            </p>
          </CardContent>
        </Card>
      )}

      {scalingNotes.loadBalancing && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Load Balancing</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {scalingNotes.loadBalancing}
            </p>
          </CardContent>
        </Card>
      )}

      {scalingNotes.estimatedCapacity && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Estimated Capacity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {scalingNotes.estimatedCapacity}
            </p>
          </CardContent>
        </Card>
      )}

      {scalingNotes.growthPath && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Growth Path (10x / 100x)</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {scalingNotes.growthPath}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
