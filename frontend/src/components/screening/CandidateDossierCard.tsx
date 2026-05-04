import { useState } from 'react';
import { screeningService, type CandidateScreening } from '@/services/screening.service';
import { useTriageStore } from '@/store/screening-triage.store';
import { useScreeningTeamId } from '@/pages/enterprise/screening/screening-context';
import { StatusPill } from './atoms/StatusPill';
import { PROMOTABLE, REJECTABLE, type ScreeningStatus } from './atoms/screening-status';
import { RecommendationBadge } from './atoms/RecommendationBadge';
import { ScoreBadge } from './atoms/ScoreBadge';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { ErrorDialog } from '@/components/ui/error-dialog';
import { useConfirm } from '@/components/ui/confirm-dialog';
import {
  MoreHorizontal, Send, Loader2, Sparkles, ThumbsUp, ThumbsDown, Mail,
  RefreshCw, FileCheck2, ChevronRight, Trash2,
} from 'lucide-react';

type Props = {
  candidate: CandidateScreening;
  index: number;
  cvThreshold?: number;
  onUpdate: (c: CandidateScreening) => void;
  onDelete?: (id: string) => void;
  variant?: 'default' | 'compact';
};

export function CandidateDossierCard({ candidate: cand, index, cvThreshold = 60, onUpdate, onDelete, variant = 'default' }: Props) {
  const teamId = useScreeningTeamId();
  const openDrawer = useTriageStore((s) => s.openDrawer);
  const scoringId = useTriageStore((s) => s.scoringId);
  const setScoringId = useTriageStore((s) => s.setScoringId);

  const [pending, setPending] = useState<null | 'invite' | 'score' | 'promote' | 'reject' | 'accept-email' | 'reject-email' | 'reanalyze' | 'delete'>(null);
  const [errorDialog, setErrorDialog] = useState<{ title: string; message: string } | null>(null);
  const { confirm, dialog: confirmDialog } = useConfirm();

  const summary = (cand.cvAnalysis as { summary?: string } | null)?.summary ?? null;
  const reportData = cand.report as { integrityScore?: number; integrityVerdict?: string } | null;
  const integrityScore = reportData?.integrityScore;

  const initial = (cand.candidateName || '?').trim().charAt(0).toUpperCase();

  // Status-aware primary action
  const primary = derivePrimaryAction(cand.status as ScreeningStatus);

  async function run<T>(label: typeof pending, fn: () => Promise<T>): Promise<T | null> {
    if (!teamId) return null;
    setPending(label);
    try {
      return await fn();
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || (err as Error).message
        || 'Action failed';
      setErrorDialog({ title: 'Action failed', message: msg });
      return null;
    } finally {
      setPending(null);
    }
  }

  async function handleInviteWithGate(e: React.MouseEvent) {
    e.stopPropagation();
    if (!teamId) return;
    if (cand.cvFitScore == null) {
      const ok = await confirm({
        title: 'No CV score yet',
        description: 'This candidate has not been scored against your CV threshold. Send the task anyway?',
        confirmLabel: 'Send task',
      });
      if (!ok) return;
    } else if (cand.cvFitScore < cvThreshold) {
      const ok = await confirm({
        title: 'CV below threshold',
        description: `CV scored ${cand.cvFitScore}/100, below your ${cvThreshold} threshold. Send the task anyway?`,
        confirmLabel: 'Send task',
      });
      if (!ok) return;
    }
    const updated = await run('invite', () => screeningService.inviteCandidate(teamId, cand.id));
    if (updated) onUpdate(updated);
  }

  async function handleScore(e: React.MouseEvent) {
    e.stopPropagation();
    if (!teamId || scoringId) return;
    setScoringId(cand.id);
    setPending('score');
    try {
      const updated = await screeningService.scoreCandidate(teamId, cand.id);
      onUpdate(updated);
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Scoring failed.';
      setErrorDialog({ title: 'Scoring failed', message: msg });
    } finally {
      setPending(null);
      setScoringId(null);
    }
  }

  async function handlePromote(e: React.MouseEvent) {
    e.stopPropagation();
    const updated = await run('promote', () => screeningService.promoteCandidate(teamId!, cand.id));
    if (updated) onUpdate(updated);
  }

  async function handleReject(e: React.MouseEvent) {
    e.stopPropagation();
    const updated = await run('reject', () => screeningService.rejectCandidate(teamId!, cand.id));
    if (updated) onUpdate(updated);
  }

  async function handleAcceptEmail(e: React.MouseEvent) {
    e.stopPropagation();
    const updated = await run('accept-email', () => screeningService.sendAcceptanceEmail(teamId!, cand.id));
    if (updated) onUpdate(updated);
  }

  async function handleRejectEmail(e: React.MouseEvent) {
    e.stopPropagation();
    const updated = await run('reject-email', () => screeningService.sendRejectionEmail(teamId!, cand.id));
    if (updated) onUpdate(updated);
  }

  async function handleReanalyze(e: React.MouseEvent) {
    e.stopPropagation();
    const updated = await run('reanalyze', () => screeningService.reanalyzeCv(teamId!, cand.id));
    if (updated) onUpdate(updated);
  }

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    if (!teamId) return;
    const ok = await confirm({
      title: `Delete ${cand.candidateName}?`,
      description: 'This cannot be undone — their interview, scores, and reports will be permanently removed.',
      confirmLabel: 'Delete candidate',
      variant: 'destructive',
    });
    if (!ok) return;
    const result = await run('delete', () => screeningService.deleteCandidate(teamId, cand.id));
    if (result) onDelete?.(cand.id);
  }

  return (
    <>
    <ErrorDialog
      open={!!errorDialog}
      onOpenChange={(o) => { if (!o) setErrorDialog(null); }}
      title={errorDialog?.title}
      message={errorDialog?.message ?? ''}
    />
    {confirmDialog}
    <article
      className="atelier-lift atelier-rise rounded-sm overflow-hidden"
      style={{ animationDelay: `${Math.min(index * 30, 480)}ms` }}
    >
      <button
        type="button"
        onClick={() => openDrawer(cand.id)}
        className="w-full text-left flex items-stretch gap-0"
      >
        {/* Monogram avatar */}
        <div
          className="flex items-center justify-center shrink-0 font-semibold text-muted-foreground bg-muted border-r border-border"
          style={{
            width: variant === 'compact' ? 52 : 64,
            fontSize: variant === 'compact' ? 20 : 24,
          }}
          aria-hidden
        >
          {initial}
        </div>

        {/* Main column */}
        <div className="flex-1 min-w-0 px-4 py-3 flex flex-col gap-2 justify-center">
          <header className="flex items-center gap-2.5 flex-wrap">
            <h3
              className="font-semibold tracking-tight"
              style={{
                fontSize: variant === 'compact' ? 15 : 16,
                lineHeight: 1.2,
              }}
            >
              {cand.candidateName}
            </h3>
            <StatusPill status={cand.status} />
            {cand.recommendation && <RecommendationBadge recommendation={cand.recommendation} />}
          </header>

          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-xs text-muted-foreground">
              {cand.candidateEmail}
            </span>
            {cand.blueprint && (
              <span className="text-[11px] text-muted-foreground">
                · {cand.blueprint.role}
              </span>
            )}
            {cand.cvUrl && (
              <span
                className="inline-flex items-center gap-1 text-[10px]"
                style={{ color: 'var(--atelier-sage)' }}
              >
                <FileCheck2 className="h-3 w-3" />
                CV
              </span>
            )}
          </div>

          {/* Scoreline */}
          <div className="flex items-baseline gap-3 flex-wrap pt-0.5">
            <ScoreBadge score={cand.cvFitScore} label="CV" size="sm" emphasised animate />
            <span style={{ color: 'var(--atelier-rule-strong)' }}>·</span>
            <ScoreBadge score={cand.overallScore} label="Interview" size="sm" emphasised={!!cand.overallScore} animate />
            {integrityScore != null && (
              <>
                <span style={{ color: 'var(--atelier-rule-strong)' }}>·</span>
                <ScoreBadge score={integrityScore} label="Integrity" size="sm" emphasised={integrityScore < 70} />
              </>
            )}
            {cand.stepResults && cand.stepResults.length > 0 && (
              <>
                <span style={{ color: 'var(--atelier-rule-strong)' }}>·</span>
                <span className="atelier-numeric text-xs" style={{ color: 'var(--atelier-ink-soft)' }}>
                  Step {((cand.currentStepIndex ?? cand.stepResults.findIndex((s) => s.status !== 'COMPLETED')) ?? 0) + 1}/{cand.stepResults.length}
                </span>
              </>
            )}
          </div>

          {summary && variant !== 'compact' && (
            <p className="text-xs text-muted-foreground line-clamp-1">
              {summary}
            </p>
          )}
        </div>

        {/* Right action sidebar */}
        <div
          className="shrink-0 flex items-center gap-1 px-3"
          style={{ borderLeft: '1px solid var(--atelier-rule)' }}
        >
          {/* Primary action button */}
          {primary === 'send-task' && (
            <button
              onClick={handleInviteWithGate}
              disabled={pending === 'invite'}
              className="px-3 py-1.5 atelier-btn-ochre rounded-sm text-[11.5px] inline-flex items-center gap-1.5"
            >
              {pending === 'invite' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
              Send task
            </button>
          )}
          {primary === 'score' && (
            <button
              onClick={handleScore}
              disabled={!!scoringId}
              className="px-3 py-1.5 atelier-btn-ochre rounded-sm text-[11.5px] inline-flex items-center gap-1.5"
            >
              {pending === 'score' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
              Score
            </button>
          )}
          {primary === 'send-acceptance' && (
            <button
              onClick={handleAcceptEmail}
              disabled={pending === 'accept-email'}
              className="px-3 py-1.5 atelier-btn-ochre rounded-sm text-[11.5px] inline-flex items-center gap-1.5"
            >
              {pending === 'accept-email' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Mail className="h-3 w-3" />}
              Send offer
            </button>
          )}
          {primary === 'open-dossier' && (
            <span
              className="px-3 py-1.5 atelier-btn-ghost rounded-sm text-[11.5px] inline-flex items-center gap-1.5"
              style={{ pointerEvents: 'none' }}
            >
              Open <ChevronRight className="h-3 w-3" />
            </span>
          )}

          {/* Secondary actions menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                onClick={(e) => e.stopPropagation()}
                aria-label="More actions"
                className="p-1.5 rounded-sm hover:bg-[var(--atelier-parchment-3)]"
              >
                <MoreHorizontal className="h-4 w-4" style={{ color: 'var(--atelier-ink-soft)' }} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="screening-revamp w-52"
              align="end"
              onClick={(e) => e.stopPropagation()}
              style={{ background: 'var(--atelier-parchment)', border: '1px solid var(--atelier-rule-strong)' }}
            >
              <DropdownMenuItem onClick={() => openDrawer(cand.id)}>
                <ChevronRight className="h-3.5 w-3.5 mr-2" />
                Open dossier
              </DropdownMenuItem>
              {cand.cvUrl && (
                <DropdownMenuItem onClick={handleReanalyze} disabled={pending === 'reanalyze'}>
                  {pending === 'reanalyze' ? <Loader2 className="h-3.5 w-3.5 mr-2 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5 mr-2" />}
                  Re-score CV
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              {PROMOTABLE.has(cand.status as ScreeningStatus) && (
                <DropdownMenuItem onClick={handlePromote} disabled={pending === 'promote'}>
                  <ThumbsUp className="h-3.5 w-3.5 mr-2" />
                  Promote
                </DropdownMenuItem>
              )}
              {(cand.status === 'PASSED' || cand.status === 'HIRED') && !cand.acceptanceEmailSentAt && (
                <DropdownMenuItem onClick={handleAcceptEmail} disabled={pending === 'accept-email'}>
                  <Mail className="h-3.5 w-3.5 mr-2" />
                  Send acceptance email
                </DropdownMenuItem>
              )}
              {REJECTABLE.has(cand.status as ScreeningStatus) && (
                <DropdownMenuItem onClick={handleReject} disabled={pending === 'reject'} style={{ color: 'var(--atelier-rust)' }}>
                  <ThumbsDown className="h-3.5 w-3.5 mr-2" />
                  Reject
                </DropdownMenuItem>
              )}
              {cand.status === 'REJECTED' && !cand.rejectionEmailSentAt && (
                <DropdownMenuItem onClick={handleRejectEmail} disabled={pending === 'reject-email'}>
                  <Mail className="h-3.5 w-3.5 mr-2" />
                  Send rejection email
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleDelete}
                disabled={pending === 'delete'}
                style={{ color: 'var(--atelier-rust)' }}
              >
                {pending === 'delete' ? (
                  <Loader2 className="h-3.5 w-3.5 mr-2 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5 mr-2" />
                )}
                Delete candidate
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </button>
    </article>
    </>
  );
}

type PrimaryAction = 'send-task' | 'score' | 'send-acceptance' | 'open-dossier';

function derivePrimaryAction(status: ScreeningStatus): PrimaryAction {
  if (status === 'PENDING') return 'send-task';
  if (status === 'COMPLETED' || status === 'QUIZ_COMPLETED') return 'score';
  if (status === 'PASSED' || status === 'SCORED') return 'send-acceptance';
  return 'open-dossier';
}

