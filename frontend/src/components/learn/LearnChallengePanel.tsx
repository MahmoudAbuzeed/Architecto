import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Code2, Play, Send, Lightbulb, CheckCircle2, XCircle,
  ChevronDown, ChevronUp, Trophy, Loader2, AlertCircle, Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Editor from '@monaco-editor/react';
import type { LearnChallenge } from '@/types';
import { learnService } from '@/services/learn.service';

interface LearnChallengePanelProps {
  challenge: LearnChallenge;
  onSolved?: (xpAwarded: number) => void;
}

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
];

const DIFFICULTY_COLORS = {
  easy: 'text-green-500 bg-green-500/10 border-green-500/20',
  medium: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
  hard: 'text-red-500 bg-red-500/10 border-red-500/20',
};

interface TestResult {
  passed: boolean;
  input: string;
  expected: string;
  actual: string;
  isHidden: boolean;
  error?: string;
}

export function LearnChallengePanel({ challenge, onSolved }: LearnChallengePanelProps) {
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(challenge.starterCode.javascript ?? '');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [submitResult, setSubmitResult] = useState<{ status: string; testCasesPassed: number; total: number; xpAwarded: number; isFirstSolve: boolean } | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [revealedHints, setRevealedHints] = useState<number[]>([]);

  const isSolved = challenge.userSubmission?.status === 'ACCEPTED' || submitResult?.status === 'ACCEPTED';

  useEffect(() => {
    setCode(challenge.starterCode[language] ?? challenge.starterCode.javascript ?? '');
  }, [language, challenge.id, challenge.starterCode]);

  const handleRun = async () => {
    setRunning(true);
    setSubmitResult(null);
    try {
      const res = await learnService.runChallenge(challenge.id, language, code);
      setResults(res.results);
    } catch {
      // silent
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setResults(null);
    try {
      const res = await learnService.submitChallenge(challenge.id, language, code);
      setSubmitResult(res);
      if (res.isFirstSolve && res.xpAwarded > 0) {
        onSolved?.(res.xpAwarded);
      }
    } catch {
      // silent
    } finally {
      setSubmitting(false);
    }
  };

  const revealHint = (i: number) => {
    if (!revealedHints.includes(i)) {
      setRevealedHints((prev) => [...prev, i]);
    }
  };

  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b bg-muted/30 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-primary" />
          <span className="font-semibold text-sm">{challenge.title}</span>
          <Badge className={`text-xs border ${DIFFICULTY_COLORS[challenge.difficulty]}`}>
            {challenge.difficulty}
          </Badge>
          {isSolved && <Badge className="bg-green-500/10 text-green-600 border-green-500/20 text-xs">✓ Solved</Badge>}
        </div>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="h-7 w-32 text-xs rounded-md border bg-background px-2 py-1"
        >
          {LANGUAGES.filter((l) => challenge.starterCode[l.value]).map((l) => (
            <option key={l.value} value={l.value}>{l.label}</option>
          ))}
        </select>
      </div>

      {/* Description */}
      <div className="px-4 py-3 border-b">
        <p className="text-sm text-muted-foreground leading-relaxed">{challenge.description}</p>
      </div>

      {/* Visible Test Cases */}
      {challenge.testCases.length > 0 && (
        <div className="px-4 py-3 border-b">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Example Test Cases</p>
          <div className="space-y-1.5">
            {challenge.testCases.slice(0, 2).map((tc) => (
              <div key={tc.id} className="bg-muted/50 rounded-md px-3 py-2 font-mono text-xs">
                <span className="text-muted-foreground">Input: </span><span>{tc.input}</span>
                <span className="text-muted-foreground ml-3">→ </span><span className="text-green-400">{tc.expectedOutput}</span>
                {tc.explanation && <span className="text-muted-foreground ml-2 font-sans">({tc.explanation})</span>}
              </div>
            ))}
            {challenge.testCases.length > 2 && (
              <p className="text-xs text-muted-foreground pl-1">+ {challenge.testCases.length - 2} more hidden test cases</p>
            )}
          </div>
        </div>
      )}

      {/* Code Editor */}
      <div className="border-b">
        <Editor
          height="220px"
          language={language === 'javascript' ? 'javascript' : language === 'python' ? 'python' : language}
          value={code}
          onChange={(v) => setCode(v ?? '')}
          theme="vs-dark"
          options={{
            fontSize: 13,
            minimap: { enabled: false },
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            padding: { top: 8, bottom: 8 },
            wordWrap: 'on',
          }}
        />
      </div>

      {/* Results */}
      <AnimatePresence>
        {results && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-b"
          >
            <div className="px-4 py-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Test Results — {results.filter((r) => r.passed).length}/{results.length} passed
              </p>
              <div className="space-y-1.5">
                {results.map((r, i) => (
                  <div key={i} className={`rounded-md px-3 py-1.5 text-xs font-mono flex items-center gap-2 ${r.passed ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    {r.passed ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> : <XCircle className="h-3.5 w-3.5 shrink-0" />}
                    <span>{r.isHidden ? (r.passed ? 'Hidden test ✓' : 'Hidden test ✗') : `${r.input} → ${r.passed ? r.expected : `${r.actual} (expected: ${r.expected})`}`}</span>
                    {r.error && <span className="text-orange-400">{r.error}</span>}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {submitResult && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="border-b"
          >
            <div className={`px-4 py-3 ${submitResult.status === 'ACCEPTED' ? 'bg-green-500/5' : 'bg-red-500/5'}`}>
              <div className="flex items-center gap-2">
                {submitResult.status === 'ACCEPTED' ? (
                  <>
                    <Trophy className="h-5 w-5 text-yellow-500" />
                    <div>
                      <p className="font-bold text-sm text-green-600">{submitResult.isFirstSolve ? '🎉 Accepted! First Solve!' : '✓ Accepted!'}</p>
                      <p className="text-xs text-muted-foreground">{submitResult.testCasesPassed}/{submitResult.total} test cases passed</p>
                    </div>
                    {submitResult.xpAwarded > 0 && (
                      <Badge className="ml-auto bg-yellow-500/10 text-yellow-600 border-yellow-500/20">+{submitResult.xpAwarded} XP</Badge>
                    )}
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-5 w-5 text-red-500" />
                    <div>
                      <p className="font-bold text-sm text-red-600">Wrong Answer</p>
                      <p className="text-xs text-muted-foreground">{submitResult.testCasesPassed}/{submitResult.total} test cases passed</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hints */}
      {challenge.hints.length > 0 && (
        <div className="px-4 py-3 border-b">
          <button
            onClick={() => setShowHints((v) => !v)}
            className="flex items-center gap-1.5 text-xs font-medium text-yellow-600 hover:text-yellow-500 transition-colors"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Hints ({challenge.hints.length})
            {showHints ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
          {showHints && (
            <div className="mt-2 space-y-1.5">
              {challenge.hints.map((hint, i) => (
                <div key={i} className="text-xs">
                  {revealedHints.includes(i) ? (
                    <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-md px-3 py-2 text-muted-foreground">
                      💡 {hint}
                    </div>
                  ) : (
                    <button
                      onClick={() => revealHint(i)}
                      className="flex items-center gap-1.5 text-muted-foreground hover:text-yellow-500 transition-colors"
                    >
                      <Lock className="h-3 w-3" /> Reveal Hint {i + 1}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="px-4 py-3 flex items-center gap-2 flex-wrap">
        <Button
          size="sm"
          variant="outline"
          onClick={handleRun}
          disabled={running || submitting}
          className="gap-1.5"
        >
          {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
          Run
        </Button>
        <Button
          size="sm"
          onClick={handleSubmit}
          disabled={running || submitting}
          className="gap-1.5"
        >
          {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          Submit
        </Button>
        {isSolved && !submitResult?.isFirstSolve && (
          <span className="text-xs text-muted-foreground ml-auto">Previously solved ✓</span>
        )}
      </div>
    </div>
  );
}
