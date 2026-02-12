import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { ApiContract } from '@/types';

interface ApiContractsPanelProps {
  apiContracts: ApiContract[];
}

const methodColors: Record<string, string> = {
  GET: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  POST: 'bg-green-500/10 text-green-600 border-green-500/20',
  PUT: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  PATCH: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
  DELETE: 'bg-red-500/10 text-red-600 border-red-500/20',
};

export function ApiContractsPanel({ apiContracts }: ApiContractsPanelProps) {
  if (!apiContracts?.length) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No API contracts data available.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {apiContracts.map((api, index) => (
        <Card key={index}>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className={methodColors[api.method] || ''}>
                {api.method}
              </Badge>
              <code className="text-sm font-mono font-semibold">
                {api.endpoint}
              </code>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">{api.description}</p>
            <div className="flex items-center gap-1.5 flex-wrap">
              {api.service && (
                <Badge variant="outline" className="text-xs">
                  {api.service}
                </Badge>
              )}
              {api.authentication && (
                <Badge variant="secondary" className="text-xs">
                  {api.authentication}
                </Badge>
              )}
            </div>
            {api.requestBody && (
              <div>
                <p className="text-xs font-medium mb-0.5">Request</p>
                <pre className="text-xs bg-muted p-2 rounded overflow-x-auto whitespace-pre-wrap">
                  {api.requestBody}
                </pre>
              </div>
            )}
            {api.responseBody && (
              <div>
                <p className="text-xs font-medium mb-0.5">Response</p>
                <pre className="text-xs bg-muted p-2 rounded overflow-x-auto whitespace-pre-wrap">
                  {api.responseBody}
                </pre>
              </div>
            )}
            {api.errorCases && (
              <div>
                <p className="text-xs font-medium mb-0.5">Error Cases</p>
                <p className="text-sm text-destructive/80">{api.errorCases}</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
