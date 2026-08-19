import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { exportService } from '@/services/export.service';
import { log } from '@/lib/log';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Loader2,
  GraduationCap,
  CheckCircle,
  ScanSearch,
  Swords,
  FileText,
  Share2,
  Download,
} from 'lucide-react';

interface SessionHeaderProps {
  title: string;
  description?: string | null;
  status: string;
  sessionId: string;
  fromPathName?: string | null;
  backPath: string;
  isLearnMode: boolean;
  isAnalyzeMode: boolean;
  isInterviewMode: boolean;
  showAdrSave: boolean;
  adrSaving: boolean;
  adrSaved: boolean;
  onSaveAdr: () => void;
  onShare: () => void;
}

export function SessionHeader({
  title,
  description,
  status,
  sessionId,
  fromPathName,
  backPath,
  isLearnMode,
  isAnalyzeMode,
  isInterviewMode,
  showAdrSave,
  adrSaving,
  adrSaved,
  onSaveAdr,
  onShare,
}: SessionHeaderProps) {
  const navigate = useNavigate();
  const [exportingPdf, setExportingPdf] = useState(false);
  const teamsEnabled = useFeatureFlagStore((s) => s.isEnabled('teams'));
  const showExportShare =
    !isLearnMode && !isAnalyzeMode && !isInterviewMode && status === 'COMPLETED';

  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      const { html, filename } = await exportService.exportPdf(sessionId);
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || `${title.replace(/[^a-zA-Z0-9]/g, '_')}_report.html`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      log.error('PDF export failed');
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="flex items-center gap-2 sm:gap-3 px-2 sm:px-4 py-2 border-b bg-background shrink-0">
      <Button variant="ghost" size="icon" onClick={() => navigate(backPath)}>
        <ArrowLeft className="h-4 w-4" />
      </Button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          {isLearnMode && <GraduationCap className="h-4 w-4 text-primary shrink-0" />}
          <h1 className="font-semibold truncate">{title}</h1>
        </div>
        {fromPathName && (
          <p className="text-[10px] text-primary/70 truncate">Path: {fromPathName}</p>
        )}
        {description && (
          <p className="text-xs text-muted-foreground truncate">{description}</p>
        )}
      </div>

      {showAdrSave && !adrSaved && (
        <Button
          size="sm"
          className="gap-1.5 bg-amber-500 hover:bg-amber-600 text-white border-0"
          disabled={adrSaving}
          onClick={onSaveAdr}
        >
          {adrSaving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <FileText className="h-3.5 w-3.5" />
          )}
          {adrSaving ? 'Extracting ADR...' : 'Save as ADR'}
        </Button>
      )}
      {showAdrSave && adrSaved && (
        <Badge className="bg-green-500/10 text-green-600 border-green-500/20 gap-1">
          <CheckCircle className="h-3 w-3" /> ADR Saved
        </Badge>
      )}

      {showExportShare && (
        <>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            disabled={exportingPdf}
            onClick={handleExportPdf}
          >
            {exportingPdf ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">Export</span>
          </Button>
          {teamsEnabled && (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={onShare}>
              <Share2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Share</span>
            </Button>
          )}
        </>
      )}

      {isLearnMode ? (
        <Badge className="bg-primary/10 text-primary border-primary/20 shrink-0">
          <GraduationCap className="h-3 w-3 mr-1" />
          Learn
        </Badge>
      ) : isAnalyzeMode ? (
        <Badge className="bg-orange-500/10 text-orange-500 border-orange-500/20 shrink-0 text-xs">
          <ScanSearch className="h-3 w-3 mr-1" />
          <span className="hidden sm:inline">Analyze</span>
        </Badge>
      ) : isInterviewMode ? (
        <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20 shrink-0 text-xs">
          <Swords className="h-3 w-3 mr-1" />
          <span className="hidden sm:inline">Interview</span>
        </Badge>
      ) : (
        <Badge
          variant={status === 'COMPLETED' ? 'default' : 'secondary'}
          className="shrink-0 text-xs"
        >
          {status === 'INTERVIEWING'
            ? 'In Progress'
            : status === 'GENERATING'
              ? 'Generating...'
              : 'Completed'}
        </Badge>
      )}
    </div>
  );
}
