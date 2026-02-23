import { useState, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import type { ApiContract } from '@/types';
import { ChevronDown, Server } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ApiContractsPanelProps {
  apiContracts: ApiContract[];
}

const methodStyles: Record<string, { bg: string; text: string; dot: string }> = {
  GET:    { bg: 'bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', dot: 'bg-emerald-500' },
  POST:   { bg: 'bg-blue-500/10',    text: 'text-blue-600 dark:text-blue-400',       dot: 'bg-blue-500' },
  PUT:    { bg: 'bg-amber-500/10',   text: 'text-amber-600 dark:text-amber-400',     dot: 'bg-amber-500' },
  PATCH:  { bg: 'bg-orange-500/10',  text: 'text-orange-600 dark:text-orange-400',   dot: 'bg-orange-500' },
  DELETE: { bg: 'bg-red-500/10',     text: 'text-red-600 dark:text-red-400',         dot: 'bg-red-500' },
};

const defaultMethodStyle = { bg: 'bg-muted', text: 'text-muted-foreground', dot: 'bg-muted-foreground' };

export function ApiContractsPanel({ apiContracts }: ApiContractsPanelProps) {
  const [expandedApis, setExpandedApis] = useState<Set<number>>(new Set());
  const [collapsedServices, setCollapsedServices] = useState<Set<string>>(new Set());

  const grouped = useMemo(() => {
    if (!apiContracts?.length) return {};
    const groups: Record<string, { api: ApiContract; idx: number }[]> = {};
    apiContracts.forEach((api, idx) => {
      const service = api.service || 'General';
      if (!groups[service]) groups[service] = [];
      groups[service].push({ api, idx });
    });
    return groups;
  }, [apiContracts]);

  if (!apiContracts?.length) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No API contracts data available.
      </p>
    );
  }

  const toggleApi = (idx: number) => {
    setExpandedApis((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const toggleService = (service: string) => {
    setCollapsedServices((prev) => {
      const next = new Set(prev);
      if (next.has(service)) next.delete(service);
      else next.add(service);
      return next;
    });
  };

  const serviceNames = Object.keys(grouped);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {apiContracts.length} endpoint{apiContracts.length !== 1 ? 's' : ''} across {serviceNames.length} service{serviceNames.length !== 1 ? 's' : ''}
        </p>
        <div className="flex gap-2">
          {Object.entries(methodStyles).map(([method, style]) => {
            const count = apiContracts.filter((a) => a.method?.toUpperCase() === method).length;
            if (!count) return null;
            return (
              <span key={method} className={cn('text-[10px] font-mono font-bold px-1.5 py-0.5 rounded', style.bg, style.text)}>
                {method} ({count})
              </span>
            );
          })}
        </div>
      </div>

      {serviceNames.map((service) => {
        const apis = grouped[service];
        const isCollapsed = collapsedServices.has(service);

        return (
          <div key={service} className="rounded-xl border overflow-hidden">
            <button
              onClick={() => toggleService(service)}
              className="w-full flex items-center gap-3 px-4 py-3 bg-muted/30 hover:bg-muted/50 transition-colors"
            >
              <Server className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-semibold flex-1 text-left">{service}</span>
              <Badge variant="secondary" className="text-[10px]">
                {apis.length} endpoint{apis.length !== 1 ? 's' : ''}
              </Badge>
              <ChevronDown
                className={cn(
                  'w-4 h-4 text-muted-foreground transition-transform duration-200',
                  isCollapsed && '-rotate-90',
                )}
              />
            </button>

            <div className={cn(
              'grid transition-all duration-200 ease-in-out',
              isCollapsed ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]',
            )}>
              <div className="overflow-hidden">
                <div className="divide-y divide-border/50">
                  {apis.map(({ api, idx }) => {
                    const isOpen = expandedApis.has(idx);
                    const style = methodStyles[api.method?.toUpperCase()] || defaultMethodStyle;
                    const hasDetails = api.requestBody || api.responseBody || api.errorCases;

                    return (
                      <div key={idx}>
                        <button
                          onClick={() => hasDetails && toggleApi(idx)}
                          className={cn(
                            'w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors',
                            hasDetails && 'hover:bg-muted/30 cursor-pointer',
                            !hasDetails && 'cursor-default',
                          )}
                        >
                          <span
                            className={cn(
                              'text-[11px] font-mono font-bold px-2 py-0.5 rounded min-w-[60px] text-center shrink-0',
                              style.bg, style.text,
                            )}
                          >
                            {api.method}
                          </span>
                          <code className="text-sm font-mono flex-1 truncate">
                            {api.endpoint}
                          </code>
                          {api.authentication && (
                            <Badge variant="outline" className="text-[10px] shrink-0">
                              {api.authentication}
                            </Badge>
                          )}
                          {hasDetails && (
                            <ChevronDown
                              className={cn(
                                'w-3.5 h-3.5 text-muted-foreground shrink-0 transition-transform duration-200',
                                isOpen && 'rotate-180',
                              )}
                            />
                          )}
                        </button>

                        <div className={cn(
                          'grid transition-all duration-200 ease-in-out',
                          isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                        )}>
                          <div className="overflow-hidden">
                            <div className="px-4 pb-3 pt-1 ml-[76px] space-y-2.5 border-t border-border/30">
                              <p className="text-sm text-muted-foreground">
                                {api.description}
                              </p>

                              {api.requestBody && (
                                <div>
                                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                                    Request Body
                                  </p>
                                  <pre className="text-xs bg-muted/50 p-3 rounded-lg overflow-x-auto whitespace-pre-wrap font-mono border border-border/30">
                                    {api.requestBody}
                                  </pre>
                                </div>
                              )}

                              {api.responseBody && (
                                <div>
                                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                                    Response
                                  </p>
                                  <pre className="text-xs bg-emerald-500/5 p-3 rounded-lg overflow-x-auto whitespace-pre-wrap font-mono border border-emerald-500/10">
                                    {api.responseBody}
                                  </pre>
                                </div>
                              )}

                              {api.errorCases && (
                                <div>
                                  <p className="text-[10px] font-semibold uppercase tracking-wider text-red-500/70 mb-1">
                                    Error Cases
                                  </p>
                                  <p className="text-sm text-red-600/70 dark:text-red-400/70 bg-red-500/5 p-2.5 rounded-lg border border-red-500/10">
                                    {api.errorCases}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
