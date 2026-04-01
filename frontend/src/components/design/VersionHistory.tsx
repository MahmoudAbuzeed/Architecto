import { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  GitBranch,
  RotateCcw,
  Loader2,
  AlertCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
} from 'lucide-react';
import { versionService } from '@/services/version.service';
import type { DesignVersion } from '@/types';

interface VersionHistoryProps {
  sessionId?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onVersionSelect?: (designJson: any) => void;
}

function formatTimestamp(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;

  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function VersionHistory({
  sessionId,
  onVersionSelect,
}: VersionHistoryProps) {
  const [versions, setVersions] = useState<DesignVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchVersions = useCallback(async () => {
    if (!sessionId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await versionService.getVersions(sessionId);
      // Sort by version number descending (newest first)
      const sorted = [...data].sort((a, b) => b.version - a.version);
      setVersions(sorted);
    } catch {
      setError('Failed to load version history');
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    fetchVersions();
  }, [fetchVersions]);

  const handleRestore = useCallback(
    async (versionId: string) => {
      if (!sessionId) return;
      setRestoringId(versionId);
      setError(null);
      try {
        await versionService.restoreVersion(sessionId, versionId);
        await fetchVersions();
      } catch {
        setError('Failed to restore version');
      } finally {
        setRestoringId(null);
      }
    },
    [sessionId, fetchVersions]
  );

  const handleVersionClick = useCallback(
    (version: DesignVersion) => {
      // Toggle expanded state
      setExpandedId((prev) => (prev === version.id ? null : version.id));
      // Notify parent if handler provided
      if (onVersionSelect && version.designJson) {
        onVersionSelect(version.designJson);
      }
    },
    [onVersionSelect]
  );

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-10 gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Loading versions...
          </span>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <GitBranch className="h-4 w-4 text-primary" />
          Version History
        </CardTitle>
        <CardDescription>
          {versions.length === 0
            ? 'No versions saved yet.'
            : `${versions.length} version${versions.length !== 1 ? 's' : ''}`}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-1">
        {error && (
          <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2 mb-3">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {versions.length === 0 && !error && (
          <p className="text-sm text-muted-foreground text-center py-4">
            Versions will appear here as your design evolves.
          </p>
        )}

        {/* Vertical timeline */}
        <div className="relative">
          {versions.map((version, idx) => {
            const isCurrent = idx === 0;
            const isExpanded = expandedId === version.id;
            const isRestoring = restoringId === version.id;

            return (
              <div key={version.id} className="relative flex gap-3">
                {/* Timeline line + dot */}
                <div className="flex flex-col items-center">
                  <div
                    className={`h-3 w-3 rounded-full shrink-0 mt-1 border-2 ${
                      isCurrent
                        ? 'bg-primary border-primary'
                        : 'bg-background border-muted-foreground/40'
                    }`}
                  />
                  {idx < versions.length - 1 && (
                    <div className="w-px flex-1 bg-border min-h-[24px]" />
                  )}
                </div>

                {/* Version content */}
                <div
                  className={`flex-1 pb-4 ${idx === versions.length - 1 ? 'pb-0' : ''}`}
                >
                  <button
                    onClick={() => handleVersionClick(version)}
                    className={`w-full text-left rounded-lg border p-3 transition-colors hover:bg-muted/50 ${
                      isCurrent ? 'border-primary/30 bg-primary/5' : ''
                    } ${isExpanded ? 'bg-muted/50' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm font-semibold shrink-0">
                          v{version.version}
                        </span>
                        {version.label && (
                          <span className="text-sm text-foreground truncate">
                            {version.label}
                          </span>
                        )}
                        {isCurrent && (
                          <Badge
                            variant="default"
                            className="text-[10px] px-1.5 py-0 shrink-0"
                          >
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            Current
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {timeAgo(version.createdAt)}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                        )}
                      </div>
                    </div>

                    {/* Expanded details */}
                    {isExpanded && (
                      <div className="mt-2 space-y-2">
                        {version.changeNote && (
                          <p className="text-xs text-muted-foreground leading-relaxed bg-background rounded px-2 py-1.5 border">
                            {version.changeNote}
                          </p>
                        )}
                        <p className="text-[11px] text-muted-foreground">
                          {formatTimestamp(version.createdAt)}
                        </p>
                      </div>
                    )}
                  </button>

                  {/* Restore button (only for non-current versions) */}
                  {isExpanded && !isCurrent && (
                    <div className="mt-1.5 pl-1">
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRestore(version.id);
                        }}
                        disabled={isRestoring}
                      >
                        {isRestoring ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <RotateCcw className="h-3 w-3" />
                        )}
                        {isRestoring ? 'Restoring...' : 'Restore this version'}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
