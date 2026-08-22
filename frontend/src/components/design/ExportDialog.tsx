import { useState, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Box,
  Cloud,
  Server,
  GitBranch,
  Loader2,
  Copy,
  Download,
  Check,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import { exportService } from '@/services/export.service';
import { getApiErrorMessage } from '@/lib/api-error';
import { trackInteraction } from '@/lib/activity-tracker';
import type { ExportFormat, ExportResult } from '@/types';

interface ExportDialogProps {
  sessionId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FormatOption {
  format: ExportFormat;
  label: string;
  description: string;
  icon: React.ReactNode;
}

const FORMAT_OPTIONS: FormatOption[] = [
  {
    format: 'docker-compose',
    label: 'Docker Compose',
    description: 'Container orchestration for local development and deployment',
    icon: <Box className="h-6 w-6" />,
  },
  {
    format: 'terraform',
    label: 'Terraform',
    description: 'Infrastructure as code for cloud resource provisioning',
    icon: <Cloud className="h-6 w-6" />,
  },
  {
    format: 'kubernetes',
    label: 'Kubernetes',
    description: 'Container orchestration manifests for production workloads',
    icon: <Server className="h-6 w-6" />,
  },
  {
    format: 'github-actions',
    label: 'GitHub Actions',
    description: 'CI/CD pipeline workflows for automated deployments',
    icon: <GitBranch className="h-6 w-6" />,
  },
];

export function ExportDialog({
  sessionId,
  open,
  onOpenChange,
}: ExportDialogProps) {
  const [loading, setLoading] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat | null>(
    null
  );
  const [result, setResult] = useState<ExportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleReset = useCallback(() => {
    setSelectedFormat(null);
    setResult(null);
    setError(null);
    setCopied(false);
  }, []);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        // Reset state on close
        handleReset();
      }
      onOpenChange(nextOpen);
    },
    [onOpenChange, handleReset]
  );

  const handleExport = useCallback(
    async (format: ExportFormat) => {
      setSelectedFormat(format);
      setLoading(true);
      setError(null);
      setResult(null);
      try {
        const data = await exportService.exportDesign(sessionId, format, { suppressErrorToast: true });
        setResult(data);
        trackInteraction('diagram_exported', { format });
      } catch (err: unknown) {
        setError(getApiErrorMessage(err).message);
      } finally {
        setLoading(false);
      }
    },
    [sessionId]
  );

  const handleCopy = useCallback(async () => {
    if (!result?.code) return;
    try {
      await navigator.clipboard.writeText(result.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: select the text
      const pre = document.querySelector('[data-export-code]');
      if (pre) {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    }
  }, [result]);

  const handleDownload = useCallback(() => {
    if (!result) return;
    const blob = new Blob([result.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [result]);

  const formatLabel = selectedFormat
    ? FORMAT_OPTIONS.find((f) => f.format === selectedFormat)?.label
    : '';

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Export Infrastructure Code</DialogTitle>
          <DialogDescription>
            {result
              ? `Generated ${formatLabel} configuration for your architecture.`
              : 'Choose a format to generate infrastructure-as-code from your design.'}
          </DialogDescription>
        </DialogHeader>

        {/* Error banner */}
        {error && (
          <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <Button variant="ghost" size="xs" onClick={handleReset}>
              Try again
            </Button>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12 gap-4">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
              <div className="relative rounded-full bg-primary/10 p-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            </div>
            <div className="text-center space-y-1">
              <p className="font-medium text-sm">
                Generating {formatLabel} code...
              </p>
              <p className="text-xs text-muted-foreground">
                This may take a moment
              </p>
            </div>
          </div>
        )}

        {/* Format selection grid */}
        {!loading && !result && !error && (
          <div className="grid grid-cols-2 gap-3">
            {FORMAT_OPTIONS.map((opt) => (
              <button
                key={opt.format}
                onClick={() => handleExport(opt.format)}
                className="group relative flex flex-col items-start gap-3 rounded-lg border p-4 text-left transition-all hover:bg-muted/50 hover:border-primary/30 hover:shadow-sm"
              >
                <div className="rounded-lg bg-primary/10 p-2.5 text-primary transition-colors group-hover:bg-primary/15">
                  {opt.icon}
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium">{opt.label}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {opt.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Generated code result */}
        {!loading && result && (
          <div className="flex flex-col gap-3 min-h-0 flex-1">
            {/* Toolbar */}
            <div className="flex items-center justify-between">
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to formats
              </Button>
              <div className="flex items-center gap-1.5">
                <Button variant="outline" size="sm" onClick={handleCopy}>
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? 'Copied!' : 'Copy'}
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownload}>
                  <Download className="h-3.5 w-3.5" />
                  Download
                </Button>
              </div>
            </div>

            {/* Filename */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-md px-3 py-1.5">
              <span className="font-mono">{result.filename}</span>
            </div>

            {/* Code preview */}
            <div className="flex-1 min-h-0 overflow-auto rounded-lg border bg-zinc-950">
              <pre
                data-export-code
                className="p-4 text-xs leading-relaxed text-zinc-100 font-mono whitespace-pre overflow-x-auto"
              >
                {result.code}
              </pre>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
