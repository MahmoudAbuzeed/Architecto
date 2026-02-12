import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { DesignComponent } from '@/types';

interface ComponentsTableProps {
  components: DesignComponent[];
}

export function ComponentsTable({ components }: ComponentsTableProps) {
  if (!components?.length) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No components data available.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {components.map((comp) => (
        <Card key={comp.name}>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 flex-wrap">
              <CardTitle className="text-base">{comp.name}</CardTitle>
              <Badge variant="outline" className="capitalize">
                {comp.type}
              </Badge>
              <Badge variant="secondary">{comp.technology}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">{comp.description}</p>
            {comp.responsibilities?.length > 0 && (
              <div>
                <p className="text-xs font-medium mb-1">Responsibilities:</p>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-0.5">
                  {comp.responsibilities.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
            {comp.scalingApproach && (
              <div>
                <p className="text-xs font-medium mb-0.5">Scaling Approach:</p>
                <p className="text-sm text-muted-foreground">
                  {comp.scalingApproach}
                </p>
              </div>
            )}
            {comp.failureMode && (
              <div>
                <p className="text-xs font-medium mb-0.5">Failure Mode:</p>
                <p className="text-sm text-orange-600 dark:text-orange-400">
                  {comp.failureMode}
                </p>
              </div>
            )}
            {comp.communicatesWith?.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-medium">Connects to:</span>
                {comp.communicatesWith.map((c) => (
                  <Badge key={c} variant="outline" className="text-xs">
                    {c}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
