import {
  CheckCircle2, XCircle, Code2, FileText, MessageSquare, ListChecks, Wrench,
  Eye, Clipboard, MousePointer, Keyboard, Activity, Zap, ShieldAlert,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ReadOnlyCodeBlock } from '@/components/chat/ReadOnlyCodeBlock';
import type { StepResultEntry, StepType } from '@/services/screening.service';
import { ScoreBadge } from './atoms/ScoreBadge';
import { RecommendationBadge } from './atoms/RecommendationBadge';
import { DimensionBars } from './atoms/DimensionBars';
import { HairlineRule } from './atoms/HairlineRule';

type StepMeta = { id: string; name: string; type: StepType; order: number; durationMinutes: number } | undefined;

type AnalysisShape = {
  score?: number | null;
  summary?: string;
  strengths?: string[];
  concerns?: string[];
  criteriaBreakdown?: Record<string, { score: number; feedback?: string }>;
  recommendation?: string;
  integrityVerdict?: string;
  integrityNotes?: string;
};

type QuizSubmission = {
  responses?: Array<{
    phase?: string;
    questions?: Array<{
      question: string;
      type: 'mcq' | 'open';
      answer?: string;
      selectedOption?: number;
      correct?: boolean;
    }>;
  }>;
};

type CodingSubmission = {
  // legacy shape
  sourceCode?: string;
  testResults?: {
    passed?: number;
    failed?: number;
    results?: Array<{
      testCaseIndex?: number;
      input?: string;
      expected?: string;
      actual?: string;
      passed?: boolean;
    }>;
  };
  // new shape (post-2026-05 step-based screening)
  code?: string;
  executionResult?: {
    passed?: number;
    total?: number;
    runtime?: number;
    skipped?: boolean;
    failed?: boolean;
    error?: string;
    reason?: string;
    results?: Array<{
      order?: number;
      input?: string;
      expectedOutput?: string;
      actualOutput?: string;
      passed?: boolean;
      isHidden?: boolean;
      runtime?: number;
      error?: string;
    }>;
  };
  language?: string;
};

type SystemDesignSubmission = {
  pngUrl?: string;
  sceneJson?: { elements?: unknown[]; appState?: unknown };
  rationale?: string;
};

type ChatTranscriptMessage = { role: 'user' | 'assistant'; content: string };

type DocumentReviewSubmission = {
  findings?: Array<{
    lineNumber?: number;
    category?: string;
    summary?: string;
    severity?: string;
    actionableSuggestion?: string;
  }>;
  overallComments?: string;
};

type CustomSubmission = {
  deliverableUrl?: string;
  deliverableText?: string;
  submissionNotes?: string;
};

export function StepResultRenderer({ stepResult, stepMeta }: { stepResult: StepResultEntry; stepMeta: StepMeta }) {
  const type = (stepMeta?.type ?? stepResult.type) as StepType | undefined;
  const submission = stepResult.submission;
  const analysis = (stepResult.analysis ?? null) as AnalysisShape | null;
  const integrity = extractIntegrity(submission);

  return (
    <div className="space-y-4">
      <div>
        <SubsectionLabel Icon={iconFor(type)}>Candidate response</SubsectionLabel>
        <div className="mt-2.5">
          {renderSubmission(type, submission)}
        </div>
      </div>

      {integrity && (
        <>
          <HairlineRule />
          <div>
            <SubsectionLabel Icon={ShieldAlert}>Integrity signals</SubsectionLabel>
            <div className="mt-2.5">
              <IntegrityCounters integrity={integrity} />
            </div>
          </div>
        </>
      )}

      {analysis && (
        <>
          <HairlineRule />
          <div>
            <SubsectionLabel Icon={ListChecks}>AI analysis</SubsectionLabel>
            <div className="mt-2.5">
              <AnalysisCard analysis={analysis} />
            </div>
          </div>
        </>
      )}

      <details className="group">
        <summary
          className="cursor-pointer atelier-smallcaps text-[10px] py-1.5"
          style={{ color: 'var(--atelier-ink-soft)', letterSpacing: '0.16em' }}
        >
          Raw payload
        </summary>
        <pre
          className="mt-2 p-3 text-[10px] overflow-auto"
          style={{ background: 'var(--atelier-parchment-3)', borderRadius: 2, maxHeight: 240 }}
        >
          {JSON.stringify({ submission, analysis }, null, 2)}
        </pre>
      </details>
    </div>
  );
}

function renderSubmission(type: StepType | undefined, submission: unknown) {
  if (submission == null) {
    return <EmptyState>No response submitted yet.</EmptyState>;
  }
  switch (type) {
    case 'QUIZ':
      return <QuizResultView submission={submission as QuizSubmission} />;
    case 'CODING':
    case 'REFACTORING':
      return <CodingResultView submission={submission as CodingSubmission} />;
    case 'SYSTEM_DESIGN':
      return <SystemDesignResultView submission={submission as SystemDesignSubmission} />;
    case 'CHAT':
      return <ChatResultView submission={submission} />;
    case 'DOCUMENT_REVIEW':
      return <DocumentReviewResultView submission={submission as DocumentReviewSubmission} />;
    case 'CUSTOM':
      return <CustomResultView submission={submission as CustomSubmission} />;
    default:
      return <UnknownResultView submission={submission} />;
  }
}

function iconFor(type: StepType | undefined) {
  switch (type) {
    case 'QUIZ': return ListChecks;
    case 'CODING': return Code2;
    case 'REFACTORING': return Code2;
    case 'SYSTEM_DESIGN': return Wrench;
    case 'CHAT': return MessageSquare;
    case 'DOCUMENT_REVIEW': return FileText;
    case 'CUSTOM': return Wrench;
    default: return FileText;
  }
}

// ---------- Quiz ----------

function QuizResultView({ submission }: { submission: QuizSubmission }) {
  const phases = submission.responses ?? [];
  const allQuestions = phases.flatMap((p) => p.questions ?? []);
  if (allQuestions.length === 0) return <EmptyState>No quiz answers recorded.</EmptyState>;

  return (
    <ol className="space-y-4">
      {allQuestions.map((q, i) => (
        <li key={i} className="space-y-1.5">
          <div className="flex items-baseline gap-2">
            <span
              className="atelier-numeric text-[10px] shrink-0"
              style={{ color: 'var(--atelier-ink-soft)', minWidth: 16 }}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <p
              className="atelier-display text-[13px]"
              style={{ color: 'var(--atelier-ink)', fontWeight: 500, lineHeight: 1.5 }}
            >
              {q.question}
            </p>
          </div>
          <div className="pl-[24px]">
            {q.type === 'mcq' ? <McqAnswer answer={q.answer} correct={q.correct} /> : <OpenAnswer answer={q.answer} />}
          </div>
        </li>
      ))}
    </ol>
  );
}

function McqAnswer({ answer, correct }: { answer?: string; correct?: boolean }) {
  const tone = correct === true ? 'sage' : correct === false ? 'rust' : 'ink';
  const Icon = correct === true ? CheckCircle2 : correct === false ? XCircle : null;
  return (
    <div
      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12.5px]"
      style={{
        background: tone === 'ink' ? 'var(--atelier-parchment-2)' : `var(--atelier-${tone}-soft)`,
        borderLeft: `2px solid var(--atelier-${tone})`,
        borderRadius: 2,
        color: 'var(--atelier-ink)',
        fontFamily: 'var(--font-sans)',
      }}
    >
      {Icon && <Icon className="h-3.5 w-3.5" style={{ color: `var(--atelier-${tone})` }} strokeWidth={1.75} />}
      <span>{answer || <em style={{ opacity: 0.6 }}>no answer</em>}</span>
    </div>
  );
}

function OpenAnswer({ answer }: { answer?: string }) {
  if (!answer) {
    return (
      <p className="text-[12px] italic" style={{ color: 'var(--atelier-ink-soft)' }}>
        no answer
      </p>
    );
  }
  return (
    <blockquote
      className="text-[13px] pl-3 whitespace-pre-wrap"
      style={{
        borderLeft: '2px solid var(--atelier-rule-strong)',
        color: 'var(--atelier-ink)',
        fontFamily: 'var(--font-sans)',
        lineHeight: 1.6,
      }}
    >
      {answer}
    </blockquote>
  );
}

// ---------- Coding ----------

function CodingResultView({ submission }: { submission: CodingSubmission }) {
  const code = submission.code ?? submission.sourceCode ?? '';
  const lang = submission.language || 'text';

  // Accept BOTH shapes: legacy `testResults` and new `executionResult`.
  const exec = submission.executionResult;
  const legacy = submission.testResults;
  const passed = exec?.passed ?? legacy?.passed ?? null;
  const total = exec?.total ?? (legacy ? (legacy.passed ?? 0) + (legacy.failed ?? 0) : null);
  const allResults = exec?.results ?? legacy?.results ?? [];
  const failedTests = allResults.filter((r) => r.passed === false);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className="px-2 py-0.5 rounded-sm text-[11px] atelier-tint-ink border"
          style={{ fontFamily: 'var(--font-sans)' }}
        >
          {lang}
        </span>
        {passed != null && (
          <span
            className="atelier-numeric text-[11.5px]"
            style={{ color: 'var(--atelier-ink-soft)' }}
          >
            {passed}{total != null ? `/${total}` : ''} tests passed
          </span>
        )}
        {exec?.skipped && (
          <span className="text-[11px] italic" style={{ color: 'var(--atelier-ink-soft)' }}>
            Execution skipped: {exec.reason ?? 'no test cases'}
          </span>
        )}
        {exec?.failed && (
          <span className="text-[11px]" style={{ color: 'var(--atelier-rust)' }}>
            Sandbox error: {exec.error ?? 'execution failed'}
          </span>
        )}
      </div>
      {code ? (
        <ReadOnlyCodeBlock code={code} language={lang} />
      ) : (
        <EmptyState>No code submitted.</EmptyState>
      )}
      {failedTests.length > 0 && (
        <div className="space-y-2">
          <p className="atelier-smallcaps text-[10px]" style={{ color: 'var(--atelier-rust)' }}>
            Failing tests ({failedTests.length})
          </p>
          <ul className="space-y-2">
            {failedTests.map((t, i) => {
              const expectedVal = ('expectedOutput' in t ? t.expectedOutput : (t as { expected?: string }).expected) ?? undefined;
              const actualVal = ('actualOutput' in t ? t.actualOutput : (t as { actual?: string }).actual) ?? undefined;
              const isHidden = 'isHidden' in t ? t.isHidden : false;
              const errVal = 'error' in t ? t.error : undefined;
              return (
                <li
                  key={i}
                  className="px-3 py-2 text-[11.5px] space-y-1"
                  style={{
                    background: 'var(--atelier-rust-soft)',
                    borderLeft: '2px solid var(--atelier-rust)',
                    borderRadius: 2,
                    fontFamily: 'var(--font-mono, ui-monospace)',
                  }}
                >
                  {isHidden && (
                    <p className="atelier-smallcaps text-[9px]" style={{ color: 'var(--atelier-ink-soft)' }}>
                      Hidden test
                    </p>
                  )}
                  <KvLine k="input" v={t.input} />
                  <KvLine k="expected" v={expectedVal} />
                  <KvLine k="actual" v={actualVal} />
                  {errVal && <KvLine k="error" v={errVal} />}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function SystemDesignResultView({ submission }: { submission: SystemDesignSubmission }) {
  const elementCount = Array.isArray(submission.sceneJson?.elements) ? submission.sceneJson!.elements!.length : 0;
  if (!submission.pngUrl && elementCount === 0 && !submission.rationale) {
    return <EmptyState>No diagram submitted.</EmptyState>;
  }
  return (
    <div className="space-y-3">
      {submission.pngUrl && (
        <a href={submission.pngUrl} target="_blank" rel="noreferrer" className="block">
          <img
            src={submission.pngUrl}
            alt="Candidate's system design diagram"
            className="w-full max-h-[600px] object-contain rounded border bg-white"
          />
        </a>
      )}
      {!submission.pngUrl && elementCount > 0 && (
        <p className="text-[11px] italic" style={{ color: 'var(--atelier-ink-soft)' }}>
          Diagram captured ({elementCount} elements) but no exported image is available.
        </p>
      )}
      {submission.rationale && (
        <div>
          <p className="atelier-smallcaps text-[10px] mb-1" style={{ color: 'var(--atelier-ink-soft)' }}>
            Candidate's rationale
          </p>
          <blockquote
            className="text-[12.5px] pl-3 whitespace-pre-wrap"
            style={{
              borderLeft: '2px solid var(--atelier-rule-strong)',
              color: 'var(--atelier-ink)',
              fontFamily: 'var(--font-sans)',
              lineHeight: 1.6,
            }}
          >
            {submission.rationale}
          </blockquote>
        </div>
      )}
      {submission.sceneJson && (
        <details className="group">
          <summary
            className="cursor-pointer atelier-smallcaps text-[10px] py-1.5"
            style={{ color: 'var(--atelier-ink-soft)', letterSpacing: '0.16em' }}
          >
            Scene JSON ({elementCount} elements)
          </summary>
          <pre
            className="mt-2 p-3 text-[10px] overflow-auto"
            style={{ background: 'var(--atelier-parchment-3)', borderRadius: 2, maxHeight: 240 }}
          >
            {JSON.stringify(submission.sceneJson, null, 2)}
          </pre>
        </details>
      )}
    </div>
  );
}

function KvLine({ k, v }: { k: string; v?: string }) {
  return (
    <div className="flex gap-2">
      <span className="atelier-smallcaps text-[10px] shrink-0" style={{ color: 'var(--atelier-ink-soft)', minWidth: 56 }}>
        {k}
      </span>
      <span style={{ color: 'var(--atelier-ink)', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        {v ?? '—'}
      </span>
    </div>
  );
}

// ---------- Chat ----------

function ChatResultView({ submission }: { submission: unknown }) {
  const transcript = extractTranscript(submission);
  if (transcript.length === 0) return <EmptyState>No conversation recorded.</EmptyState>;
  return (
    <div className="space-y-2">
      {transcript.map((m, i) => (
        <ChatBubble key={i} role={m.role} content={m.content} />
      ))}
    </div>
  );
}

function extractTranscript(submission: unknown): ChatTranscriptMessage[] {
  if (Array.isArray(submission)) {
    return submission.filter(isChatMessage);
  }
  if (submission && typeof submission === 'object') {
    const obj = submission as Record<string, unknown>;
    for (const key of ['transcript', 'chatTranscript', 'messages']) {
      const v = obj[key];
      if (Array.isArray(v)) return v.filter(isChatMessage);
    }
  }
  return [];
}

function isChatMessage(x: unknown): x is ChatTranscriptMessage {
  return !!x && typeof x === 'object'
    && (((x as Record<string, unknown>).role === 'user') || ((x as Record<string, unknown>).role === 'assistant'))
    && typeof (x as Record<string, unknown>).content === 'string';
}

function ChatBubble({ role, content }: ChatTranscriptMessage) {
  const isUser = role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className="max-w-[88%] px-3 py-2 text-[12.5px]"
        style={{
          background: isUser ? 'var(--atelier-ochre-soft)' : 'var(--atelier-parchment-3)',
          borderRadius: 2,
          borderLeft: isUser ? 'none' : '2px solid var(--atelier-rule-strong)',
          borderRight: isUser ? '2px solid var(--atelier-ochre)' : 'none',
          color: 'var(--atelier-ink)',
          fontFamily: 'var(--font-sans)',
          lineHeight: 1.55,
        }}
      >
        <div className="atelier-smallcaps text-[9.5px] mb-1" style={{ color: 'var(--atelier-ink-soft)' }}>
          {isUser ? 'Candidate' : 'Interviewer'}
        </div>
        <div className="prose-sm max-w-none whitespace-pre-wrap [&_p]:m-0 [&_p+p]:mt-2 [&_pre]:my-2 [&_code]:text-[11px]">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

// ---------- Document review ----------

function DocumentReviewResultView({ submission }: { submission: DocumentReviewSubmission }) {
  const findings = submission.findings ?? [];
  if (findings.length === 0 && !submission.overallComments) {
    return <EmptyState>No findings submitted.</EmptyState>;
  }
  return (
    <div className="space-y-3">
      {findings.length > 0 && (
        <ul className="space-y-2">
          {findings.map((f, i) => (
            <li
              key={i}
              className="px-3 py-2 text-[12.5px] space-y-0.5"
              style={{
                background: 'var(--atelier-parchment-2)',
                borderLeft: `2px solid ${severityColor(f.severity)}`,
                borderRadius: 2,
              }}
            >
              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <span style={{ color: 'var(--atelier-ink)', fontWeight: 500 }}>
                  {f.summary || <em style={{ opacity: 0.6 }}>no summary</em>}
                </span>
                <span
                  className="atelier-smallcaps text-[10px]"
                  style={{ color: severityColor(f.severity) }}
                >
                  {f.severity ?? 'unknown'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--atelier-ink-soft)' }}>
                {f.category && <span>{f.category}</span>}
                {f.lineNumber != null && <span className="atelier-numeric">L{f.lineNumber}</span>}
              </div>
              {f.actionableSuggestion && (
                <p className="text-[12px] italic" style={{ color: 'var(--atelier-ink-soft)', lineHeight: 1.5 }}>
                  {f.actionableSuggestion}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
      {submission.overallComments && (
        <div>
          <p className="atelier-smallcaps text-[10px] mb-1" style={{ color: 'var(--atelier-ink-soft)' }}>
            Overall comments
          </p>
          <blockquote
            className="text-[12.5px] pl-3 whitespace-pre-wrap"
            style={{
              borderLeft: '2px solid var(--atelier-rule-strong)',
              color: 'var(--atelier-ink)',
              fontFamily: 'var(--font-sans)',
              lineHeight: 1.6,
            }}
          >
            {submission.overallComments}
          </blockquote>
        </div>
      )}
    </div>
  );
}

function severityColor(severity?: string) {
  const s = (severity ?? '').toLowerCase();
  if (s === 'critical' || s === 'high') return 'var(--atelier-rust)';
  if (s === 'medium') return 'var(--atelier-ochre)';
  if (s === 'low') return 'var(--atelier-sage)';
  return 'var(--atelier-rule-strong)';
}

// ---------- Custom ----------

function CustomResultView({ submission }: { submission: CustomSubmission }) {
  const hasContent = submission.deliverableUrl || submission.deliverableText || submission.submissionNotes;
  if (!hasContent) return <EmptyState>No deliverable submitted.</EmptyState>;
  return (
    <div className="space-y-3">
      {submission.deliverableUrl && (
        <a
          href={submission.deliverableUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs atelier-link"
          style={{ color: 'var(--atelier-ochre)', fontFamily: 'var(--font-sans)' }}
        >
          <FileText className="h-3.5 w-3.5" />
          Open deliverable
        </a>
      )}
      {submission.deliverableText && (
        <blockquote
          className="text-[12.5px] pl-3 whitespace-pre-wrap"
          style={{
            borderLeft: '2px solid var(--atelier-rule-strong)',
            color: 'var(--atelier-ink)',
            fontFamily: 'var(--font-sans)',
            lineHeight: 1.6,
          }}
        >
          {submission.deliverableText}
        </blockquote>
      )}
      {submission.submissionNotes && (
        <div>
          <p className="atelier-smallcaps text-[10px] mb-1" style={{ color: 'var(--atelier-ink-soft)' }}>
            Notes
          </p>
          <p className="text-[12.5px]" style={{ color: 'var(--atelier-ink)', fontFamily: 'var(--font-sans)' }}>
            {submission.submissionNotes}
          </p>
        </div>
      )}
    </div>
  );
}

// ---------- Unknown / fallback ----------

function UnknownResultView({ submission }: { submission: unknown }) {
  if (typeof submission === 'string') {
    return (
      <blockquote
        className="text-[13px] pl-3 whitespace-pre-wrap"
        style={{
          borderLeft: '2px solid var(--atelier-rule-strong)',
          color: 'var(--atelier-ink)',
          fontFamily: 'var(--font-sans)',
          lineHeight: 1.6,
        }}
      >
        {submission}
      </blockquote>
    );
  }
  return (
    <pre
      className="p-3 text-[10px] overflow-auto"
      style={{ background: 'var(--atelier-parchment-3)', borderRadius: 2, maxHeight: 240 }}
    >
      {JSON.stringify(submission, null, 2)}
    </pre>
  );
}

// ---------- Analysis card ----------

function AnalysisCard({ analysis }: { analysis: AnalysisShape }) {
  const hasScore = analysis.score != null;
  const hasHeader = hasScore || !!analysis.recommendation;
  return (
    <div className="space-y-3">
      {hasHeader && (
        <div className="flex items-center gap-3 flex-wrap">
          {hasScore && <ScoreBadge score={analysis.score} size="md" emphasised />}
          {analysis.recommendation && <RecommendationBadge recommendation={analysis.recommendation} size="md" />}
          {analysis.integrityVerdict && (
            <span
              className="px-2 py-0.5 rounded-sm border text-[10.5px] atelier-smallcaps"
              style={{
                color: integrityColor(analysis.integrityVerdict),
                borderColor: 'var(--atelier-rule-strong)',
                fontFamily: 'var(--font-sans)',
                letterSpacing: '0.12em',
              }}
            >
              {analysis.integrityVerdict.replace(/_/g, ' ')}
            </span>
          )}
        </div>
      )}
      {analysis.summary && (
        <blockquote
          className="pl-4 text-sm"
          style={{
            borderLeft: '2px solid var(--primary)',
            color: 'var(--atelier-ink)',
            lineHeight: 1.6,
            fontFamily: 'var(--font-sans)',
          }}
        >
          {analysis.summary}
        </blockquote>
      )}
      {analysis.criteriaBreakdown && Object.keys(analysis.criteriaBreakdown).length > 0 && (
        <DimensionBars dimensions={analysis.criteriaBreakdown} />
      )}
      {((analysis.strengths && analysis.strengths.length > 0) || (analysis.concerns && analysis.concerns.length > 0)) && (
        <div className="grid sm:grid-cols-2 gap-3">
          {analysis.strengths && analysis.strengths.length > 0 && (
            <ListPanel title="Strengths" items={analysis.strengths} tone="sage" />
          )}
          {analysis.concerns && analysis.concerns.length > 0 && (
            <ListPanel title="Concerns" items={analysis.concerns} tone="rust" />
          )}
        </div>
      )}
      {analysis.integrityNotes && (
        <p className="text-[12px] italic" style={{ color: 'var(--atelier-ink-soft)', lineHeight: 1.5 }}>
          {analysis.integrityNotes}
        </p>
      )}
    </div>
  );
}

function integrityColor(verdict: string) {
  const v = verdict.toUpperCase();
  if (v === 'CLEAN') return 'var(--atelier-sage)';
  if (v === 'SUSPICIOUS' || v === 'LIKELY_AI' || v === 'FLAGGED') return 'var(--atelier-rust)';
  return 'var(--atelier-ink)';
}

// ---------- Per-step integrity counters ----------

type StepIntegrity = {
  tabSwitches?: number;
  pasteEvents?: number;
  rightClicks?: number;
  keystrokeCount?: number;
  totalCharsTyped?: number;
  burstEvents?: number;
  focusLossDurations?: number[];
};

/**
 * The candidate-side integrity monitor attaches its counters to each step's
 * submission payload as `submission.integrity`. We surface them in the
 * reviewer view so the "8 flags" badge candidates see while taking the
 * interview maps to concrete numbers in the audit trail.
 */
function extractIntegrity(submission: unknown): StepIntegrity | null {
  if (!submission || typeof submission !== 'object') return null;
  const int = (submission as { integrity?: unknown }).integrity;
  if (!int || typeof int !== 'object') return null;
  return int as StepIntegrity;
}

function IntegrityCounters({ integrity }: { integrity: StepIntegrity }) {
  const focusLosses = integrity.focusLossDurations ?? [];
  const totalFocusLossMs = focusLosses.reduce((a, b) => a + (b || 0), 0);
  const items: Array<{
    icon: React.ElementType;
    label: string;
    value: number | string;
    flagged: boolean;
  }> = [
    {
      icon: Eye,
      label: 'Tab switches',
      value: integrity.tabSwitches ?? 0,
      flagged: (integrity.tabSwitches ?? 0) > 2,
    },
    {
      icon: Clipboard,
      label: 'Paste events',
      value: integrity.pasteEvents ?? 0,
      flagged: (integrity.pasteEvents ?? 0) > 0,
    },
    {
      icon: MousePointer,
      label: 'Right-clicks',
      value: integrity.rightClicks ?? 0,
      flagged: (integrity.rightClicks ?? 0) > 3,
    },
    {
      icon: Keyboard,
      label: 'Keystrokes',
      value: integrity.keystrokeCount ?? 0,
      flagged: false,
    },
    {
      icon: Activity,
      label: 'Chars typed',
      value: integrity.totalCharsTyped ?? 0,
      flagged: false,
    },
    {
      icon: Zap,
      label: 'Bursts',
      value: integrity.burstEvents ?? 0,
      flagged: (integrity.burstEvents ?? 0) > 0,
    },
    {
      icon: ShieldAlert,
      label: 'Focus loss',
      value: focusLosses.length > 0
        ? `${focusLosses.length}× · ${Math.round(totalFocusLossMs / 1000)}s`
        : '0',
      flagged: focusLosses.length > 2 || totalFocusLossMs > 5000,
    },
  ];

  const flaggedCount = items.filter((i) => i.flagged).length;

  return (
    <div className="space-y-2">
      {flaggedCount > 0 && (
        <div
          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm border text-[10.5px] atelier-smallcaps"
          style={{
            color: 'var(--atelier-rust)',
            borderColor: 'var(--atelier-rust)',
            background: 'var(--atelier-rust-soft)',
            letterSpacing: '0.12em',
            fontFamily: 'var(--font-sans)',
          }}
        >
          <ShieldAlert className="h-3 w-3" />
          {flaggedCount} elevated signal{flaggedCount === 1 ? '' : 's'}
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <div
              key={it.label}
              className="flex items-center gap-2 px-2 py-1.5 border"
              style={{
                borderColor: it.flagged ? 'var(--atelier-rust)' : 'var(--atelier-rule-strong)',
                background: it.flagged ? 'var(--atelier-rust-soft)' : 'var(--atelier-parchment-2)',
                borderRadius: 2,
              }}
            >
              <Icon
                className="h-3 w-3 shrink-0"
                style={{
                  color: it.flagged ? 'var(--atelier-rust)' : 'var(--atelier-ink-soft)',
                }}
                strokeWidth={1.75}
              />
              <div className="min-w-0">
                <div
                  className="atelier-numeric text-[12.5px] font-semibold tabular-nums leading-none"
                  style={{
                    color: it.flagged ? 'var(--atelier-rust)' : 'var(--atelier-ink)',
                  }}
                >
                  {it.value}
                </div>
                <div
                  className="atelier-smallcaps text-[9px] mt-0.5"
                  style={{
                    color: 'var(--atelier-ink-soft)',
                    letterSpacing: '0.12em',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  {it.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Tiny helpers ----------

function ListPanel({ title, items, tone }: { title: string; items: string[]; tone: 'sage' | 'rust' }) {
  return (
    <div
      className="px-3 py-2.5"
      style={{
        background: `var(--atelier-${tone}-soft)`,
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

function SubsectionLabel({ children, Icon }: { children: React.ReactNode; Icon: typeof FileText }) {
  return (
    <div className="flex items-center gap-1.5">
      <Icon className="h-3 w-3" style={{ color: 'var(--atelier-ink-soft)' }} strokeWidth={1.75} />
      <h4
        className="atelier-smallcaps text-[10.5px]"
        style={{ color: 'var(--atelier-ink-soft)', letterSpacing: '0.16em' }}
      >
        {children}
      </h4>
    </div>
  );
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[12px] italic" style={{ color: 'var(--atelier-ink-soft)' }}>
      {children}
    </p>
  );
}
