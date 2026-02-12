import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { DatabaseDesign } from '@/types';

interface DatabaseDesignPanelProps {
  databaseDesign: DatabaseDesign;
}

export function DatabaseDesignPanel({
  databaseDesign,
}: DatabaseDesignPanelProps) {
  if (!databaseDesign) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No database design data available.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {databaseDesign.recommendation && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Strategy Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {databaseDesign.recommendation}
            </p>
          </CardContent>
        </Card>
      )}

      {databaseDesign.databases?.map((db) => (
        <Card key={db.name}>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">{db.name}</CardTitle>
              <Badge variant="secondary">{db.type}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <p className="text-xs font-medium mb-0.5">Purpose</p>
              <p className="text-sm text-muted-foreground">{db.purpose}</p>
            </div>
            {db.schema && (
              <div>
                <p className="text-xs font-medium mb-0.5">Schema</p>
                <pre className="text-xs bg-muted p-2 rounded overflow-x-auto whitespace-pre-wrap">
                  {db.schema}
                </pre>
              </div>
            )}
            {db.scalingStrategy && (
              <div>
                <p className="text-xs font-medium mb-0.5">Scaling Strategy</p>
                <p className="text-sm text-muted-foreground">
                  {db.scalingStrategy}
                </p>
              </div>
            )}
            {db.backupStrategy && (
              <div>
                <p className="text-xs font-medium mb-0.5">Backup Strategy</p>
                <p className="text-sm text-muted-foreground">
                  {db.backupStrategy}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
