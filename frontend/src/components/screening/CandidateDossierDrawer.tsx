import { useEffect, useState } from 'react';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { ErrorDialog } from '@/components/ui/error-dialog';
import { useTriageStore } from '@/store/screening-triage.store';
import { useScreening } from '@/pages/enterprise/screening/screening-context';
import { screeningService, type FullReport, type CandidateScreening } from '@/services/screening.service';
import { StatusPill } from './atoms/StatusPill';
import { PROMOTABLE, REJECTABLE, type ScreeningStatus } from './atoms/screening-status';
import { RecommendationBadge } from './atoms/RecommendationBadge';
import { ScoreBadge } from './atoms/ScoreBadge';
import { IntegrityMeter } from './atoms/IntegrityMeter';
import { DimensionBars } from './atoms/DimensionBars';
import { IconStat } from './atoms/IconStat';
import { HairlineRule } from './atoms/HairlineRule';
import { StepResultRenderer } from './StepResultRenderer';
import {
  Loader2, Send, Sparkles, Mail, ThumbsUp, ThumbsDown, RefreshCw, FileText,
  Keyboard, MousePointer, Eye, Activity, Zap,
} from 'lucide-react';

export function CandidateDossierDrawer() {
  const drawerCandidateId = useTriageStore((s) => s.drawerCandidateId);
  const closeDrawer = useTriageStore((s) => s.closeDrawer);
  const ctx = useScreening();
  const cand = ctx.candidates.find((c) => c.id === drawerCandidateId) ?? null;
  const [report, setReport] = useState<FullReport | null>(null);
  const [reportLoading, setReportLoading] = useState(false);

  useEffect(() => {
    if (!drawerCandidateId || !ctx.teamId) {
      setReport(null);
      return;
    }
    let cancelled = false;
    setReportLoading(true);
    setReport(null);
    (async () => {
      try {
        const r = await screeningService.getFullReport(ctx.teamId!, drawerCandidateId);
        if (!cancelled) setReport(r);
      } finally {
        if (!cancelled) setReportLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [drawerCandidateId, ctx.teamId]);

  return (
    <Sheet open={!!drawerCandidateId} onOpenChange={(o) => { if (!o) closeDrawer(); }}>
      <SheetContent
        side="right"
        className="screening-revamp p-0 w-full sm:max-w-2xl"
      >
        <SheetTitle className="sr-only">
          {cand ? `Dossier: ${cand.candidateName}` : 'Candidate Dossier'}
        </SheetTitle>
        {cand ? (
          <DossierContent
            candidate={cand}
            report={report}
            reportLoading={reportLoading}
            onUpdate={(updated) => ctx.setCandidates((prev) => prev.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)))}
          />
        ) : (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin" style={{ color: 'var(--atelier-ochre)' }} />
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function DossierContent({
  candidate: cand, report, reportLoading, onUpdate,
}: {
  candidate: CandidateScreening;
  report: FullReport | null;
  reportLoading: boolean;
  onUpdate: (c: CandidateScreening) => void;
}) {
  const ctx = useScreening();
  const [pending, setPending] = useState<string | null>(null);
  const [errorDialog, setErrorDialog] = useState<{ title: string; message: string } | null>(null);

  const cv = (cand.cvAnalysis as {
    summary?: string; strengths?: string[]; concerns?: string[];
    skillsMatch?: { matched?: string[]; missing?: string[] } | string;
    experienceRelevance?: string; cultureFit?: string;
  } | null);
  const r = (cand.report as {
    overallScore?: number;
    dimensionScores?: Record<string, { score: number; feedback: string }>;
    strengths?: string[]; concerns?: string[]; summary?: string;
    suggestedFollowUp?: string[];
    integrityScore?: number; integrityVerdict?: string; integrityNotes?: string;
  } | null);
  const integrity = (cand.interviewData as {
    integrity?: {
      tabSwitches?: number; pasteEvents?: number; rightClicks?: number;
      keystrokeCount?: number; totalCharsTyped?: number; burstEvents?: number;
      typingCadence?: number[]; focusLossDurations?: number[];
    }
  } | null)?.integrity;

  const initial = (cand.candidateName || '?').trim().charAt(0).toUpperCase();

  async function action(label: string, fn: () => Promise<CandidateScreening>) {
    setPending(label);
    try {
      const updated = await fn();
      onUpdate(updated);
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || (err as Error).message
        || 'Action failed';
      setErrorDialog({ title: 'Action failed', message: msg });
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="h-full flex flex-col">
      <ErrorDialog
        open={!!errorDialog}
        onOpenChange={(o) => { if (!o) setErrorDialog(null); }}
        title={errorDialog?.title}
        message={errorDialog?.message ?? ''}
      />
      {/* Header */}
      <header className="px-7 pt-7 pb-5 flex items-start gap-5 atelier-rise">
        <div
          className="flex items-center justify-center shrink-0 font-semibold text-muted-foreground bg-muted border border-border rounded-lg"
          style={{ width: 64, height: 64, fontSize: 26 }}
          aria-hidden
        >
          {initial}
        </div>
        <div className="flex-1 min-w-0 space-y-1.5">
          <h2 className="text-2xl font-bold tracking-tight">
            {cand.candidateName}
          </h2>
          <p className="text-sm text-muted-foreground">
            {cand.candidateEmail}
          </p>
          {cand.blueprint && (
            <p className="text-xs text-muted-foreground">
              {cand.blueprint.role} · {cand.blueprint.industry}
            </p>
          )}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <StatusPill status={cand.status} size="md" />
            {cand.recommendation && <RecommendationBadge recommendation={cand.recommendation} size="md" />}
          </div>
        </div>
      </header>

      <HairlineRule />

      {/* Action bar */}
      <div className="px-7 py-3 flex items-center gap-2 flex-wrap">
        {cand.status === 'PENDING' && (
          <button
            disabled={pending === 'invite'}
            onClick={() => action('invite', () => screeningService.inviteCandidate(ctx.teamId!, cand.id))}
            className="px-3 py-1.5 atelier-btn-ochre rounded-sm text-[12px] inline-flex items-center gap-1.5"
          >
            {pending === 'invite' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
            Send task
          </button>
        )}
        {(cand.status === 'INVITED' || cand.status === 'IN_PROGRESS' || cand.status === 'QUIZ_COMPLETED' || cand.status === 'CHAT_IN_PROGRESS') && (
          <button
            disabled={pending === 'resend'}
            onClick={() => action('resend', () => screeningService.resendInvite(ctx.teamId!, cand.id))}
            className="px-3 py-1.5 atelier-btn-ghost rounded-sm text-[12px] inline-flex items-center gap-1.5"
          >
            {pending === 'resend' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
            Resend task
          </button>
        )}
        {(cand.status === 'COMPLETED' || cand.status === 'QUIZ_COMPLETED') && (
          <button
            disabled={pending === 'score'}
            onClick={() => action('score', () => screeningService.scoreCandidate(ctx.teamId!, cand.id))}
            className="px-3 py-1.5 atelier-btn-ochre rounded-sm text-[12px] inline-flex items-center gap-1.5"
          >
            {pending === 'score' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
            Score interview
          </button>
        )}
        {(cand.status === 'PASSED' || cand.status === 'HIRED') && !cand.acceptanceEmailSentAt && (
          <button
            disabled={pending === 'accept'}
            onClick={() => action('accept', () => screeningService.sendAcceptanceEmail(ctx.teamId!, cand.id))}
            className="px-3 py-1.5 atelier-btn-ochre rounded-sm text-[12px] inline-flex items-center gap-1.5"
          >
            {pending === 'accept' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Mail className="h-3 w-3" />}
            Send acceptance
          </button>
        )}
        {cand.status === 'REJECTED' && !cand.rejectionEmailSentAt && (
          <button
            disabled={pending === 'reject-email'}
            onClick={() => action('reject-email', () => screeningService.sendRejectionEmail(ctx.teamId!, cand.id))}
            className="px-3 py-1.5 atelier-btn-ghost rounded-sm text-[12px] inline-flex items-center gap-1.5"
          >
            <Mail className="h-3 w-3" />
            Send rejection
          </button>
        )}
        {PROMOTABLE.has(cand.status as ScreeningStatus) && (
          <button
            disabled={pending === 'promote'}
            onClick={() => action('promote', () => screeningService.promoteCandidate(ctx.teamId!, cand.id))}
            className="px-3 py-1.5 atelier-btn-ghost rounded-sm text-[12px] inline-flex items-center gap-1.5"
          >
            {pending === 'promote' ? <Loader2 className="h-3 w-3 animate-spin" /> : <ThumbsUp className="h-3 w-3" />}
            Promote
          </button>
        )}
        {REJECTABLE.has(cand.status as ScreeningStatus) && (
          <button
            disabled={pending === 'reject'}
            onClick={() => action('reject', () => screeningService.rejectCandidate(ctx.teamId!, cand.id))}
            className="px-3 py-1.5 atelier-btn-ghost rounded-sm text-[12px] inline-flex items-center gap-1.5"
            style={{ color: 'var(--atelier-rust)' }}
          >
            {pending === 'reject' ? <Loader2 className="h-3 w-3 animate-spin" /> : <ThumbsDown className="h-3 w-3" />}
            Reject
          </button>
        )}
        {cand.cvUrl && (
          <button
            disabled={pending === 'reanalyze'}
            onClick={() => action('reanalyze', () => screeningService.reanalyzeCv(ctx.teamId!, cand.id))}
            className="px-3 py-1.5 atelier-btn-ghost rounded-sm text-[12px] inline-flex items-center gap-1.5"
          >
            {pending === 'reanalyze' ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
            Re-score CV
          </button>
        )}
      </div>

      <HairlineRule />

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-7 py-6 space-y-7">
        {/* At-a-glance */}
        <section className="atelier-rise">
          <SectionLabel>At a glance</SectionLabel>
          <div className="grid grid-cols-3 gap-4 mt-3">
            <ScoreCell label="CV Fit" score={cand.cvFitScore} animate />
            <ScoreCell label="Interview" score={cand.overallScore} animate />
            <ScoreCell label="Integrity" score={r?.integrityScore} animate />
          </div>
        </section>

        {/* CV Analysis */}
        {cv && (
          <section className="atelier-rise" style={{ animationDelay: '60ms' }}>
            <SectionLabel>CV analysis</SectionLabel>
            {cv.summary && (
              <blockquote
                className="mt-3 pl-4 text-sm text-muted-foreground"
                style={{ borderLeft: '2px solid var(--primary)', lineHeight: 1.6 }}
              >
                {cv.summary}
              </blockquote>
            )}
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              {cv.strengths && cv.strengths.length > 0 && (
                <ListPanel title="Strengths" items={cv.strengths} tone="sage" />
              )}
              {cv.concerns && cv.concerns.length > 0 && (
                <ListPanel title="Concerns" items={cv.concerns} tone="rust" />
              )}
            </div>
            {(cv.experienceRelevance || cv.cultureFit) && (
              <div className="grid sm:grid-cols-2 gap-3 mt-4 text-[13px]">
                {cv.experienceRelevance && (
                  <ProseField label="Experience relevance" body={cv.experienceRelevance} />
                )}
                {cv.cultureFit && (
                  <ProseField label="Culture fit" body={cv.cultureFit} />
                )}
              </div>
            )}
          </section>
        )}

        {/* Interview Report */}
        {r && (
          <section className="atelier-rise" style={{ animationDelay: '120ms' }}>
            <SectionLabel>Interview report</SectionLabel>
            {r.summary && (
              <blockquote
                className="mt-3 pl-4 text-sm text-muted-foreground"
                style={{ borderLeft: '2px solid var(--primary)', lineHeight: 1.6 }}
              >
                {r.summary}
              </blockquote>
            )}
            {r.dimensionScores && (
              <div className="mt-4">
                <DimensionBars dimensions={r.dimensionScores} />
              </div>
            )}
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              {r.strengths && r.strengths.length > 0 && (
                <ListPanel title="Strengths" items={r.strengths} tone="sage" />
              )}
              {r.concerns && r.concerns.length > 0 && (
                <ListPanel title="Concerns" items={r.concerns} tone="rust" />
              )}
            </div>
            {r.suggestedFollowUp && r.suggestedFollowUp.length > 0 && (
              <div className="mt-4">
                <SectionLabel sub>Follow-up topics</SectionLabel>
                <div className="flex gap-1.5 flex-wrap mt-2">
                  {r.suggestedFollowUp.map((t, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-sm text-[11px] atelier-tint-ochre border"
                      style={{ fontFamily: 'var(--font-sans)' }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Integrity */}
        {(r?.integrityScore != null || integrity) && (
          <section className="atelier-rise" style={{ animationDelay: '180ms' }}>
            <SectionLabel>Integrity</SectionLabel>
            {r && (
              <div className="mt-3">
                <IntegrityMeter score={r.integrityScore} verdict={r.integrityVerdict} notes={r.integrityNotes} />
              </div>
            )}
            {integrity && (
              <div className="mt-4 grid grid-cols-3 gap-2">
                <IconStat Icon={Eye} value={integrity.tabSwitches ?? 0} label="Tab switches" />
                <IconStat Icon={MousePointer} value={integrity.pasteEvents ?? 0} label="Pastes" tone={integrity.pasteEvents && integrity.pasteEvents > 5 ? 'rust' : 'ink'} />
                <IconStat Icon={MousePointer} value={integrity.rightClicks ?? 0} label="Right-clicks" />
                <IconStat Icon={Keyboard} value={integrity.keystrokeCount ?? 0} label="Keystrokes" />
                <IconStat Icon={Activity} value={integrity.totalCharsTyped ?? 0} label="Chars typed" />
                <IconStat Icon={Zap} value={integrity.burstEvents ?? 0} label="Bursts" tone={integrity.burstEvents && integrity.burstEvents > 0 ? 'rust' : 'ink'} />
              </div>
            )}
            {integrity && integrity.focusLossDurations && integrity.focusLossDurations.length > 0 && (
              <div className="mt-4 atelier-slide" style={{ animationDelay: '240ms' }}>
                <SectionLabel sub>Focus loss timeline</SectionLabel>
                <div className="flex items-end gap-1 mt-2 h-8">
                  {integrity.focusLossDurations.slice(0, 40).map((d, i) => (
                    <div
                      key={i}
                      style={{
                        width: 4,
                        height: `${Math.min(100, (d / 10) * 100)}%`,
                        background: d > 5 ? 'var(--atelier-rust)' : 'var(--atelier-ochre)',
                        opacity: 0.85,
                      }}
                      title={`${d.toFixed(1)}s away`}
                    />
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Email log */}
        {(cand.invitedAt || cand.acceptanceEmailSentAt || cand.rejectionEmailSentAt) && (
          <section className="atelier-rise" style={{ animationDelay: '240ms' }}>
            <SectionLabel>Correspondence</SectionLabel>
            <ul className="mt-3 space-y-2 relative pl-4" style={{ borderLeft: '1px solid var(--atelier-rule)' }}>
              {cand.invitedAt && <TimelineItem label="Task sent" at={cand.invitedAt} />}
              {cand.acceptanceEmailSentAt && <TimelineItem label="Acceptance sent" at={cand.acceptanceEmailSentAt} />}
              {cand.rejectionEmailSentAt && <TimelineItem label="Rejection sent" at={cand.rejectionEmailSentAt} />}
              {cand.completedAt && <TimelineItem label="Completed" at={cand.completedAt} />}
            </ul>
          </section>
        )}

        {/* Step results */}
        {report && report.stepResults && report.stepResults.length > 0 && (
          <section className="atelier-rise" style={{ animationDelay: '300ms' }}>
            <SectionLabel>Step results</SectionLabel>
            <ul className="mt-3 space-y-3">
              {report.stepResults.map((sr, i) => {
                const meta = report.steps.find((s) => s.id === sr.stepId);
                return (
                  <li key={sr.stepId}>
                    <details className="group" open={i === 0}>
                      <summary
                        className="flex items-center justify-between cursor-pointer py-2"
                        style={{ borderBottom: '1px solid var(--atelier-rule)' }}
                      >
                        <span className="atelier-display text-sm" style={{ fontWeight: 500 }}>
                          {i + 1}. {meta?.name ?? 'Step'}
                        </span>
                        <span className="atelier-numeric text-xs" style={{ color: 'var(--atelier-ink-soft)' }}>
                          {sr.score != null ? `${sr.score}/100` : sr.status.toLowerCase()}
                        </span>
                      </summary>
                      <div className="mt-3">
                        <StepResultRenderer stepResult={sr} stepMeta={meta} />
                      </div>
                    </details>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {reportLoading && !report && (
          <div className="flex items-center gap-2 text-xs italic" style={{ color: 'var(--atelier-ink-soft)', fontFamily: 'var(--font-display)' }}>
            <Loader2 className="h-3 w-3 animate-spin" /> Fetching the full report…
          </div>
        )}

        {cand.cvUrl && (
          <a
            href={cand.cvUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs atelier-link"
            style={{ color: 'var(--atelier-ochre)', fontFamily: 'var(--font-sans)' }}
          >
            <FileText className="h-3 w-3" />
            Open original CV
          </a>
        )}
      </div>
    </div>
  );
}

function SectionLabel({ children, sub = false }: { children: React.ReactNode; sub?: boolean }) {
  return (
    <h3
      className={sub ? 'atelier-smallcaps text-[10px]' : 'atelier-smallcaps text-[11px]'}
      style={{ color: 'var(--atelier-ink-soft)', letterSpacing: '0.16em' }}
    >
      {children}
    </h3>
  );
}

function ScoreCell({ label, score, animate }: { label: string; score: number | null | undefined; animate?: boolean }) {
  return (
    <div
      className="flex flex-col gap-1 px-4 py-3"
      style={{ background: 'var(--atelier-parchment-2)', border: '1px solid var(--atelier-rule)', borderRadius: 2 }}
    >
      <span className="atelier-smallcaps text-[10px]" style={{ color: 'var(--atelier-ink-soft)' }}>
        {label}
      </span>
      <ScoreBadge score={score} size="lg" emphasised animate={animate} />
    </div>
  );
}

function ListPanel({ title, items, tone }: { title: string; items: string[]; tone: 'sage' | 'rust' }) {
  return (
    <div
      className="px-3 py-2.5"
      style={{
        background: tone === 'sage' ? 'var(--atelier-sage-soft)' : 'var(--atelier-rust-soft)',
        borderRadius: 2,
        borderLeft: `2px solid var(--atelier-${tone})`,
      }}
    >
      <p className="atelier-smallcaps text-[10px] mb-1" style={{ color: `var(--atelier-${tone})` }}>
        {title}
      </p>
      <ul className="space-y-1">
        {items.map((it, i) => (
          <li key={i} className="text-[12.5px]" style={{ color: 'var(--atelier-ink)', fontFamily: 'var(--font-sans)' }}>
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProseField({ label, body }: { label: string; body: string }) {
  return (
    <div>
      <p className="atelier-smallcaps text-[10px] mb-0.5" style={{ color: 'var(--atelier-ink-soft)' }}>
        {label}
      </p>
      <p style={{ color: 'var(--atelier-ink)', fontFamily: 'var(--font-sans)' }}>
        {body}
      </p>
    </div>
  );
}

function TimelineItem({ label, at }: { label: string; at: string }) {
  const date = new Date(at);
  return (
    <li className="relative">
      <span
        className="absolute -left-[18px] top-1 h-2 w-2 rounded-full"
        style={{ background: 'var(--atelier-ochre)', boxShadow: '0 0 0 3px var(--atelier-parchment)' }}
      />
      <div className="flex items-baseline justify-between gap-3">
        <span className="atelier-display text-sm" style={{ fontWeight: 500 }}>
          {label}
        </span>
        <span className="atelier-numeric text-xs" style={{ color: 'var(--atelier-ink-soft)' }}>
          {date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </li>
  );
}
