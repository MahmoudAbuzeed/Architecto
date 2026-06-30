import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { screeningService } from '@/services/screening.service';
import {
  Loader2, ClipboardList, Clock, ChevronRight, ChevronLeft,
  CheckCircle, AlertTriangle, Send, ShieldAlert, Mic, MicOff, Volume2,
} from 'lucide-react';
import { useSpeechToText } from '@/hooks/useSpeechToText';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { toSpeechLocale, isVoiceEnabledForLang } from '@/lib/languages';

// ─── Types ────────────────────────────────────────────────────

interface McqQuestion {
  type: 'mcq';
  text: string;
  options: string[];
  correctAnswer: number;
}

interface OpenQuestion {
  type: 'open';
  text: string;
}

// Support both old format (string[]) and new format (object[])
type Question = McqQuestion | OpenQuestion | string;

interface Phase {
  name: string;
  durationMinutes: number;
  description: string;
  questions: Question[];
}

interface InterviewData {
  candidateName: string;
  role: string;
  industry: string;
  title: string;
  jobDescription?: string | null;
  phases: Phase[];
  steps?: Array<{ id: string; order: number; name: string; type: string; durationMinutes: number; aiRefinedRequirements?: string | null; aiAppendedContent?: unknown; generatedContent?: unknown }>;
  screeningMode: 'QUIZ' | 'CHAT' | 'QUIZ_THEN_CHAT';
  currentStep?: string | null;
  currentStepIndex?: number | null;
  stepResults?: Array<{ stepId: string; status: string; name?: string; type?: string }> | null;
  chatTranscript?: Array<{ role: string; content: string }> | null;
  status: string;
  startedAt?: string | null;
  totalDurationMinutes?: number;
  companyName?: string | null;
  companyLogoUrl?: string | null;
  language?: string; // interview spoken language (app code, e.g. 'en', 'ar-eg')
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

type PageState = 'loading' | 'welcome' | 'interview' | 'chat' | 'completed' | 'already-done' | 'error';

// ─── Anti-Cheat Tracker ───────────────────────────────────────

interface IntegrityFlags {
  tabSwitches: number;
  pasteEvents: number;
  rightClicks: number;
  timestamps: Array<{ question: string; startMs: number; endMs: number }>;
  // AI extension detection
  keystrokeCount: number;
  totalCharsTyped: number;
  burstEvents: number;        // large text appearing at once without proportional keystrokes
  typingCadence: number[];    // chars-per-second samples every 2s
  focusLossDurations: number[]; // how long each focus loss lasted (ms)
  inputSnapshots: Array<{ time: number; lengthDelta: number; keystrokes: number }>; // per-interval tracking
}

function useIntegrityMonitor() {
  const flags = useRef<IntegrityFlags>({
    tabSwitches: 0,
    pasteEvents: 0,
    rightClicks: 0,
    timestamps: [],
    keystrokeCount: 0,
    totalCharsTyped: 0,
    burstEvents: 0,
    typingCadence: [],
    focusLossDurations: [],
    inputSnapshots: [],
  });
  const [warnings, setWarnings] = useState(0);

  // Track typing behaviour per sampling window
  const samplingRef = useRef({ charsSinceLastSample: 0, keystrokesSinceLastSample: 0 });
  const focusLostAt = useRef<number | null>(null);
  const lastTextLengths = useRef<Map<HTMLTextAreaElement, number>>(new Map());

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        flags.current.tabSwitches++;
        focusLostAt.current = Date.now();
        setWarnings((w) => w + 1);
      } else if (focusLostAt.current) {
        flags.current.focusLossDurations.push(Date.now() - focusLostAt.current);
        focusLostAt.current = null;
      }
    };

    const handlePaste = (e: ClipboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'TEXTAREA') {
        flags.current.pasteEvents++;
        setWarnings((w) => w + 1);
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      flags.current.rightClicks++;
      e.preventDefault();
    };

    // Count real keystrokes in answer fields
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
        (e.metaKey && e.altKey && (e.key === 'i' || e.key === 'j' || e.key === 'c')) ||
        e.key === 'F12'
      ) {
        e.preventDefault();
        flags.current.tabSwitches++;
        setWarnings((w) => w + 1);
        return;
      }
      // Track keystrokes on textareas (answer fields)
      if ((e.target as HTMLElement)?.tagName === 'TEXTAREA' && e.key.length === 1) {
        flags.current.keystrokeCount++;
        samplingRef.current.keystrokesSinceLastSample++;
      }
    };

    // Detect text injected into textareas without proportional keystrokes (AI extension behaviour)
    const handleInput = (e: Event) => {
      const target = e.target as HTMLTextAreaElement;
      if (target.tagName !== 'TEXTAREA') return;
      const prevLen = lastTextLengths.current.get(target) || 0;
      const newLen = target.value.length;
      const delta = newLen - prevLen;
      lastTextLengths.current.set(target, newLen);

      if (delta > 0) {
        flags.current.totalCharsTyped += delta;
        samplingRef.current.charsSinceLastSample += delta;
      }

      // Burst detection: large chunk appeared (>40 chars) with very few recent keystrokes
      // AI extensions inject text programmatically, so keystrokes << chars added
      if (delta > 40 && samplingRef.current.keystrokesSinceLastSample < delta * 0.3) {
        flags.current.burstEvents++;
        setWarnings((w) => w + 1);
      }
    };

    // Sample typing cadence every 2 seconds
    const cadenceInterval = setInterval(() => {
      const { charsSinceLastSample, keystrokesSinceLastSample } = samplingRef.current;
      if (charsSinceLastSample > 0 || keystrokesSinceLastSample > 0) {
        const cps = charsSinceLastSample / 2;
        flags.current.typingCadence.push(Math.round(cps * 100) / 100);
        flags.current.inputSnapshots.push({
          time: Date.now(),
          lengthDelta: charsSinceLastSample,
          keystrokes: keystrokesSinceLastSample,
        });
      }
      samplingRef.current = { charsSinceLastSample: 0, keystrokesSinceLastSample: 0 };
    }, 2000);

    document.addEventListener('visibilitychange', handleVisibility);
    document.addEventListener('paste', handlePaste);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('input', handleInput);

    return () => {
      clearInterval(cadenceInterval);
      document.removeEventListener('visibilitychange', handleVisibility);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('input', handleInput);
    };
  }, []);

  const recordQuestionTime = useCallback((questionKey: string, startMs: number) => {
    flags.current.timestamps.push({ question: questionKey, startMs, endMs: Date.now() });
  }, []);

  return { flags, warnings, recordQuestionTime };
}

// ─── Countdown Timer ─────────────────────────────────────────

function useCountdownTimer(startedAt: string | null | undefined, totalMinutes: number | undefined, onTimeUp: () => void) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const onTimeUpRef = useRef(onTimeUp);
  useEffect(() => {
    onTimeUpRef.current = onTimeUp;
  }, [onTimeUp]);

  useEffect(() => {
    if (!startedAt || !totalMinutes) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSecondsLeft(null);
      return;
    }

    const deadlineMs = new Date(startedAt).getTime() + totalMinutes * 60_000;

    const tick = () => {
      const remaining = Math.max(0, Math.floor((deadlineMs - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        onTimeUpRef.current();
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [startedAt, totalMinutes]);

  return secondsLeft;
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// ─── Helpers ──────────────────────────────────────────────────

function getQuestionText(q: Question): string {
  return typeof q === 'string' ? q : q.text;
}

function isOpenQuestion(q: Question): boolean {
  return typeof q === 'string' || (typeof q === 'object' && q.type === 'open');
}

function isMcqQuestion(q: Question): q is McqQuestion {
  return typeof q === 'object' && q.type === 'mcq' && Array.isArray(q.options);
}

// ─── Component ────────────────────────────────────────────────

export function CandidateInterviewPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [pageState, setPageState] = useState<PageState>('loading');
  const [interview, setInterview] = useState<InterviewData | null>(null);
  const [error, setError] = useState('');

  // Interview progress
  const [currentPhase, setCurrentPhase] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const questionStartTime = useRef(Date.now());

  // Chat mode state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatStreaming, setChatStreaming] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Voice-only chat — speech-to-text for candidate, TTS for interviewer. Both
  // follow the blueprint's interview language (defaults to English until the
  // interview loads). STT needs the BCP-47 locale to recognize the candidate's
  // speech; TTS uses it as the anchor (the backend still per-chunk auto-detects,
  // so a mixed-language reply stays natural). The hooks read lang reactively
  // (langRef / start() deps), so this updates correctly once `interview` loads.
  const speechLocale = toSpeechLocale(interview?.language ?? 'en');
  // Spoken voice (TTS) only for allowlisted languages (Arabic excluded for now);
  // the candidate still reads the interviewer's messages as text, and STT (mic)
  // stays available so they can answer by voice.
  const voiceEnabled = isVoiceEnabledForLang(interview?.language ?? 'en');
  const stt = useSpeechToText({ lang: speechLocale, continuous: true, interimResults: true });
  const tts = useTextToSpeech({ lang: speechLocale, gender: 'male' });
  const lastSpokenIdx = useRef(-1);

  // Auto-speak new interviewer messages
  useEffect(() => {
    if (pageState !== 'chat' || !voiceEnabled) return;
    const lastMsg = chatMessages[chatMessages.length - 1];
    const lastIdx = chatMessages.length - 1;
    if (lastMsg?.role === 'assistant' && lastMsg.content && !chatStreaming && lastIdx > lastSpokenIdx.current) {
      lastSpokenIdx.current = lastIdx;
      tts.speak(lastMsg.content);
    }
  }, [chatMessages, chatStreaming, pageState, tts, voiceEnabled]);

  // Anti-cheat
  const { flags: integrityFlags, warnings, recordQuestionTime } = useIntegrityMonitor();

  // Auto-submit ref to avoid stale closures
  const autoSubmitTriggered = useRef(false);
  const handleAutoSubmit = useCallback(() => {
    if (autoSubmitTriggered.current || submitting) return;
    autoSubmitTriggered.current = true;
    // Trigger submit depending on current mode
    if (pageState === 'chat') {
      if (token) {
        setSubmitting(true);
        screeningService.completeChatInterview(token).then(() => setPageState('completed')).catch(() => {}).finally(() => setSubmitting(false));
      }
    } else if (pageState === 'interview') {
      // Auto-submit the quiz form by programmatically calling submit
      document.getElementById('auto-submit-btn')?.click();
    }
  }, [pageState, token, submitting]);

  // Countdown timer
  const secondsLeft = useCountdownTimer(
    interview?.startedAt,
    interview?.totalDurationMinutes,
    handleAutoSubmit,
  );

  useEffect(() => {
    if (!token) {
      setError('Invalid interview link.');
      setPageState('error');
      return;
    }

    screeningService
      .getInterview(token)
      .then((data) => {
        // Steps-based blueprints are handled by the v2 page. Redirect there
        // so candidates with new-format invitations don't crash on the legacy
        // phases-based renderer.
        const phasesArray = Array.isArray(data.phases) ? data.phases : [];
        if ((data.steps?.length ?? 0) > 0 && phasesArray.length === 0) {
          navigate(`/screening/v2/interview/${token}`, { replace: true });
          return;
        }
        setInterview(data);
        const doneStatuses = ['COMPLETED', 'SCORED', 'PASSED', 'REJECTED', 'HUMAN_REVIEW', 'REVIEWED', 'HIRED'];
        if (doneStatuses.includes(data.status)) {
          setPageState('already-done');
        } else if (['IN_PROGRESS', 'CHAT_IN_PROGRESS', 'QUIZ_COMPLETED'].includes(data.status)) {
          // Resume in-progress interview — go straight to the right mode
          const mode = data.screeningMode;
          if (data.status === 'CHAT_IN_PROGRESS' || data.status === 'QUIZ_COMPLETED' || mode === 'CHAT') {
            if (data.chatTranscript?.length) {
              setChatMessages(data.chatTranscript as ChatMessage[]);
            }
            setPageState('chat');
          } else {
            setPageState('interview');
          }
        } else {
          setPageState('welcome');
        }
      })
      .catch((err) => {
        const msg = err.response?.data?.message || 'Interview not found or link has expired.';
        setError(msg);
        setPageState('error');
      });
  }, [token, navigate]);

  const phases = interview?.phases || [];
  const totalQuestions = phases.reduce((sum, p) => sum + p.questions.length, 0);
  const answeredCount = Object.keys(answers).length;

  const answerKey = (phaseIdx: number, questionIdx: number) => `${phaseIdx}-${questionIdx}`;

  const handleStart = async () => {
    if (!token || !interview) return;
    try {
      const result = await screeningService.startInterview(token);
      // Set startedAt so the countdown timer begins
      if (result?.startedAt) {
        setInterview((prev) => prev ? { ...prev, startedAt: result.startedAt } : prev);
      } else {
        setInterview((prev) => prev ? { ...prev, startedAt: new Date().toISOString() } : prev);
      }
    } catch { /* proceed anyway */ }

    const mode = interview.screeningMode;
    if (mode === 'CHAT') {
      // Restore existing transcript if any
      if (interview.chatTranscript?.length) {
        setChatMessages(interview.chatTranscript as ChatMessage[]);
      }
      setPageState('chat');
    } else if (mode === 'QUIZ_THEN_CHAT') {
      setPageState('interview'); // Start with quiz
    } else {
      setPageState('interview');
    }
    questionStartTime.current = Date.now();
  };

  const navigateTo = (phase: number, question: number) => {
    // Record time spent on current question
    const key = answerKey(currentPhase, currentQuestion);
    recordQuestionTime(key, questionStartTime.current);
    questionStartTime.current = Date.now();

    setCurrentPhase(phase);
    setCurrentQuestion(question);
  };

  const handleNext = () => {
    const phase = phases[currentPhase];
    if (currentQuestion < phase.questions.length - 1) {
      navigateTo(currentPhase, currentQuestion + 1);
    } else if (currentPhase < phases.length - 1) {
      navigateTo(currentPhase + 1, 0);
    }
  };

  const handlePrev = () => {
    if (currentQuestion > 0) {
      navigateTo(currentPhase, currentQuestion - 1);
    } else if (currentPhase > 0) {
      const prevPhase = phases[currentPhase - 1];
      navigateTo(currentPhase - 1, prevPhase.questions.length - 1);
    }
  };

  const isFirst = currentPhase === 0 && currentQuestion === 0;
  const isLast =
    currentPhase === phases.length - 1 &&
    currentQuestion === phases[phases.length - 1]?.questions.length - 1;

  const handleSubmit = async () => {
    if (!token) return;
    setSubmitting(true);

    // Record final question time
    const finalKey = answerKey(currentPhase, currentQuestion);
    recordQuestionTime(finalKey, questionStartTime.current);

    try {
      const interviewData = {
        responses: phases.map((phase, pi) => ({
          phase: phase.name,
          questions: phase.questions.map((q, qi) => {
            const key = answerKey(pi, qi);
            const base = {
              question: getQuestionText(q),
              type: isMcqQuestion(q) ? 'mcq' : 'open',
              answer: answers[key] || '',
            };
            // For MCQs, include whether the selected option was correct
            if (isMcqQuestion(q) && answers[key]) {
              const selectedIdx = q.options.indexOf(answers[key]);
              return { ...base, selectedOption: selectedIdx, correct: selectedIdx === q.correctAnswer };
            }
            return base;
          }),
        })),
        integrity: {
          tabSwitches: integrityFlags.current.tabSwitches,
          pasteEvents: integrityFlags.current.pasteEvents,
          rightClicks: integrityFlags.current.rightClicks,
          questionTimestamps: integrityFlags.current.timestamps,
          keystrokeCount: integrityFlags.current.keystrokeCount,
          totalCharsTyped: integrityFlags.current.totalCharsTyped,
          burstEvents: integrityFlags.current.burstEvents,
          typingCadence: integrityFlags.current.typingCadence,
          focusLossDurations: integrityFlags.current.focusLossDurations,
          inputSnapshots: integrityFlags.current.inputSnapshots,
        },
      };
      const result = await screeningService.completeInterview(token, interviewData);
      if (result?.nextStep === 'chat') {
        // Quiz passed in QUIZ_THEN_CHAT mode — advance to live chat
        setPageState('chat');
      } else {
        setPageState('completed');
      }
    } catch {
      setError('Failed to submit interview. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Chat Handlers ─────────────────────────────────────────
  const handleSendChatWithMsg = useCallback(async (msg: string) => {
    if (!token || !msg.trim() || chatStreaming) return;
    const userMsg = msg.trim();
    setChatMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setChatStreaming(true);

    setChatMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

    try {
      await screeningService.streamChatMessage(token, userMsg, (chunk) => {
        setChatMessages((prev) => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          if (last?.role === 'assistant') {
            updated[updated.length - 1] = { ...last, content: last.content + chunk };
          }
          return updated;
        });
      });
    } catch {
      setChatMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last?.role === 'assistant' && !last.content) {
          updated[updated.length - 1] = { ...last, content: 'Sorry, there was an error. Please try again.' };
        }
        return updated;
      });
    } finally {
      setChatStreaming(false);
    }
  }, [token, chatStreaming]);

  const handleSendVoice = useCallback(() => {
    if (!stt.transcript.trim() || chatStreaming) return;
    const userMsg = stt.transcript.trim();
    stt.stop();
    handleSendChatWithMsg(userMsg);
  }, [stt, chatStreaming, handleSendChatWithMsg]);

  const handleEndChat = async () => {
    if (!token) return;
    setSubmitting(true);
    try {
      await screeningService.completeChatInterview(token);
      setPageState('completed');
    } catch {
      setError('Failed to submit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // ─── Loading ────────────────────────────────────────────────
  if (pageState === 'loading') {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-20">
        <Card><CardContent className="py-16 text-center">
          <Loader2 className="h-10 w-10 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading interview...</p>
        </CardContent></Card>
      </div>
    );
  }

  // ─── Error ──────────────────────────────────────────────────
  if (pageState === 'error') {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-20">
        <Card><CardContent className="py-16 text-center">
          <div className="flex justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
          </div>
          <h2 className="text-xl font-semibold mb-2">Unable to Load Interview</h2>
          <p className="text-muted-foreground">{error}</p>
        </CardContent></Card>
      </div>
    );
  }

  // ─── Already completed ──────────────────────────────────────
  if (pageState === 'already-done') {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-20">
        <Card><CardContent className="py-16 text-center">
          <div className="flex justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <h2 className="text-xl font-semibold mb-2">Interview Already Submitted</h2>
          <p className="text-muted-foreground">
            Thank you, {interview?.candidateName}. Your responses have been recorded.
          </p>
        </CardContent></Card>
      </div>
    );
  }

  // ─── Completed ──────────────────────────────────────────────
  if (pageState === 'completed') {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-20">
        <Card><CardContent className="py-16 text-center">
          <div className="flex justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <h2 className="text-xl font-semibold mb-2">Interview Submitted!</h2>
          <p className="text-muted-foreground">
            Thank you, {interview?.candidateName}! Your responses have been submitted
            successfully. The hiring team will review your answers and get back to you.
          </p>
        </CardContent></Card>
      </div>
    );
  }

  // ─── Welcome Screen ─────────────────────────────────────────
  if (pageState === 'welcome') {
    const estimatedMinutes = phases.reduce((sum, p) => sum + p.durationMinutes, 0);
    const mcqCount = phases.reduce((sum, p) => sum + p.questions.filter((q) => isMcqQuestion(q)).length, 0);
    const openCount = totalQuestions - mcqCount;

    return (
      <div className="container mx-auto max-w-2xl px-4 py-12">
        <Card>
          <CardContent className="py-10">
            <div className="text-center mb-8">
              <div className="flex flex-col items-center mb-4 gap-2">
                {interview?.companyLogoUrl ? (
                  <img src={interview.companyLogoUrl} alt={interview.companyName ?? 'Company'} className="h-14 max-w-[200px] object-contain" />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    <ClipboardList className="h-8 w-8 text-primary" />
                  </div>
                )}
                {interview?.companyName && (
                  <p className="text-sm font-semibold text-muted-foreground">{interview.companyName}</p>
                )}
              </div>
              <h1 className="text-2xl font-bold mb-1">Welcome, {interview?.candidateName}!</h1>
              <p className="text-muted-foreground">{interview?.companyName ? `${interview.companyName} has invited you to interview for:` : "You've been invited to interview for:"}</p>
            </div>

            <div className="space-y-3 mb-8">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-sm text-muted-foreground">Position</span>
                <span className="font-medium">{interview?.role}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-sm text-muted-foreground">Industry</span>
                <span className="font-medium">{interview?.industry}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-sm text-muted-foreground">Phases</span>
                <span className="font-medium">{phases.length}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-sm text-muted-foreground">Questions</span>
                <span className="font-medium">
                  {mcqCount > 0 && <Badge variant="outline" className="mr-1 text-xs">{mcqCount} MCQ</Badge>}
                  {openCount > 0 && <Badge variant="outline" className="text-xs">{openCount} Open</Badge>}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Estimated Time</span>
                <span className="font-medium flex items-center gap-1">
                  <Clock className="h-4 w-4" /> ~{estimatedMinutes} min
                </span>
              </div>
            </div>

            {interview?.jobDescription && (
              <details open className="mb-8 rounded-lg border bg-muted/20">
                <summary className="cursor-pointer px-4 py-3 text-sm font-semibold flex items-center gap-2">
                  <ClipboardList className="h-4 w-4" /> Job description
                </summary>
                <div className="px-4 pb-4 prose prose-sm dark:prose-invert max-w-none">
                  <ReactMarkdown>{interview.jobDescription}</ReactMarkdown>
                </div>
              </details>
            )}

            <div className="bg-muted/50 rounded-lg p-4 mb-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-1">Before you begin:</p>
              <ul className="list-disc list-inside space-y-1">
                {interview?.screeningMode === 'QUIZ' && <>
                  <li>Multiple-choice questions: select the best answer</li>
                  <li>Open-ended questions: type your response</li>
                  <li>You can navigate between questions freely</li>
                </>}
                {interview?.screeningMode === 'CHAT' && <>
                  <li>This is a <strong>voice-only</strong> live interview — you will speak your answers</li>
                  <li>The interviewer will also speak to you (enable your speakers)</li>
                  <li>Make sure your microphone is enabled and working</li>
                  <li>Use Google Chrome for the best experience</li>
                </>}
                {interview?.screeningMode === 'QUIZ_THEN_CHAT' && <>
                  <li>Phase 1: Quiz — select and type answers to questions</li>
                  <li>Phase 2: Live <strong>voice-only</strong> interview (if you pass the quiz)</li>
                  <li>Make sure your microphone and speakers are enabled</li>
                </>}
                <li>Once submitted, answers cannot be changed</li>
              </ul>
            </div>

            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-8 text-sm">
              <div className="flex items-center gap-2 text-red-700 dark:text-red-400 font-semibold mb-2">
                <ShieldAlert className="h-4 w-4" /> Important: AI Tool Usage Policy
              </div>
              <p className="text-red-600 dark:text-red-300/80 mb-2">
                <strong>Using AI tools (ChatGPT, Claude, Copilot, etc.) or any automation to answer interview
                questions is strictly prohibited and will result in automatic disqualification.</strong>
              </p>
              <ul className="text-red-600/80 dark:text-red-300/70 space-y-1 list-disc list-inside">
                <li>Tab switching, copy-pasting, and all browser activity are actively monitored</li>
                <li>AI browser extensions and assistants are detected through keystroke and input analysis</li>
                <li>Time spent per question and typing patterns are recorded and analyzed for anomalies</li>
                <li>AI-generated responses are detected through behavioral and content pattern analysis</li>
                <li>Flagged candidates will receive a failing score regardless of answer quality</li>
              </ul>
              <p className="text-red-600/70 dark:text-red-300/60 mt-2 text-xs">
                By clicking "Start Interview" below, you confirm that all answers will be your own original work.
              </p>
            </div>

            <Button onClick={handleStart} className="w-full" size="lg">
              Start Interview <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ─── Live Chat Interview ────────────────────────────────────
  if (pageState === 'chat') {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8">
        {/* Integrity warning banner */}
        {warnings > 0 && (
          <div className="mb-4 bg-amber-500/10 border border-amber-500/30 rounded-lg px-4 py-3 flex items-center gap-2 text-sm text-amber-700 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Suspicious activity detected ({warnings}). This will be flagged in your interview report.</span>
          </div>
        )}

        <Card className="overflow-hidden">
          {/* Header */}
          <div className="border-b px-6 py-4 flex items-center justify-between bg-gradient-to-r from-primary/5 to-primary/10">
            <div>
              <h2 className="font-semibold">Live Interview — {interview?.role}</h2>
              <p className="text-xs text-muted-foreground">{interview?.industry} &middot; {interview?.candidateName}</p>
            </div>
            <div className="flex items-center gap-3">
              {secondsLeft != null && (
                <span className={`flex items-center gap-1.5 text-sm font-mono font-semibold ${secondsLeft <= 60 ? 'text-red-600 animate-pulse' : secondsLeft <= 300 ? 'text-amber-600' : 'text-muted-foreground'}`}>
                  <Clock className="h-3.5 w-3.5" />
                  {formatTime(secondsLeft)}
                </span>
              )}
              <Button
                variant="destructive"
                size="sm"
                onClick={handleEndChat}
                disabled={submitting || chatMessages.length < 4}
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                End Interview
              </Button>
            </div>
          </div>

          {/* Chat messages */}
          <div className="h-[500px] overflow-y-auto px-6 py-4 space-y-4">
            {chatMessages.length === 0 && !chatStreaming && (
              <div className="text-center text-muted-foreground py-12">
                <Mic className="h-8 w-8 mx-auto mb-3 opacity-40" />
                <p className="text-sm">Press the microphone and say "Hello, I'm ready to begin."</p>
                <p className="text-xs mt-1">This is a voice-only interview — the interviewer will also speak to you.</p>
              </div>
            )}
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-br-md'
                    : 'bg-muted rounded-bl-md'
                }`}>
                  {msg.content || (chatStreaming && i === chatMessages.length - 1 ? (
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Loader2 className="h-3 w-3 animate-spin" /> Thinking...
                    </span>
                  ) : '')}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Voice Input Area */}
          <div className="border-t px-6 py-4">
            <div className="flex flex-col items-center gap-3">
              {/* Transcript preview */}
              {(stt.transcript || stt.interimTranscript) && (
                <div className="w-full rounded-lg bg-muted/50 border px-4 py-3 text-sm">
                  <span>{stt.transcript}</span>
                  {stt.interimTranscript && <span className="text-muted-foreground/60 italic">{stt.interimTranscript}</span>}
                </div>
              )}

              <div className="flex items-center gap-3">
                {/* Mic button */}
                <Button
                  variant={stt.isListening ? 'destructive' : 'default'}
                  size="lg"
                  className={`rounded-full h-14 w-14 ${stt.isListening ? 'animate-pulse' : ''}`}
                  onClick={() => {
                    tts.stop();
                    stt.toggle();
                  }}
                  disabled={chatStreaming}
                >
                  {stt.isListening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
                </Button>

                {/* Send voice transcript */}
                <Button
                  variant="outline"
                  size="lg"
                  className="rounded-full h-14 w-14"
                  onClick={handleSendVoice}
                  disabled={chatStreaming || !stt.transcript.trim()}
                >
                  <Send className="h-5 w-5" />
                </Button>

                {/* TTS indicator */}
                {tts.isSpeaking && (
                  <Button variant="ghost" size="sm" onClick={tts.stop} className="text-muted-foreground">
                    <Volume2 className="h-4 w-4 animate-pulse mr-1" /> Speaking...
                  </Button>
                )}
              </div>

              <p className="text-[11px] text-muted-foreground text-center">
                {stt.isListening
                  ? 'Listening... Speak your answer, then press Send'
                  : stt.isSupported
                    ? 'Press the microphone to start speaking. Voice-only interview — typing is disabled.'
                    : 'Speech recognition is not supported in this browser. Please use Chrome.'
                }
              </p>

              {!stt.isSupported && (
                <p className="text-xs text-amber-600 text-center">
                  Your browser does not support speech recognition. Please switch to Google Chrome for the best experience.
                </p>
              )}

              {stt.error && (
                <p className="text-xs text-destructive text-center max-w-md">
                  {stt.error}
                </p>
              )}
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // ─── Interview Questions ────────────────────────────────────
  const phase = phases[currentPhase];
  const question = phase?.questions?.[currentQuestion];
  const key = answerKey(currentPhase, currentQuestion);

  if (!phase || !question) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-20">
        <Card><CardContent className="py-16 text-center">
          <div className="flex justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
          </div>
          <h2 className="text-xl font-semibold mb-2">No Questions Available</h2>
          <p className="text-muted-foreground">
            This interview has no questions configured. Please contact the recruiter.
          </p>
        </CardContent></Card>
      </div>
    );
  }

  const questionText = getQuestionText(question);
  const isMcq = isMcqQuestion(question);
  const isOpen = isOpenQuestion(question);

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      {/* Integrity warning banner */}
      {warnings > 0 && (
        <div className="mb-4 bg-amber-500/10 border border-amber-500/30 rounded-lg px-4 py-3 flex items-center gap-2 text-sm text-amber-700 dark:text-amber-400">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>
            {warnings} integrity event{warnings !== 1 ? 's' : ''} detected (tab switches, paste, etc.).
            This will be visible to the hiring team.
          </span>
        </div>
      )}

      {/* Timer + Progress bar */}
      {secondsLeft != null && (
        <div className={`mb-4 flex items-center justify-center gap-2 text-sm font-mono font-semibold rounded-lg px-4 py-2 ${secondsLeft <= 60 ? 'bg-red-500/10 text-red-600 animate-pulse' : secondsLeft <= 300 ? 'bg-amber-500/10 text-amber-600' : 'bg-muted text-muted-foreground'}`}>
          <Clock className="h-4 w-4" />
          <span>Time remaining: {formatTime(secondsLeft)}</span>
        </div>
      )}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>{answeredCount} of {totalQuestions} answered</span>
          <span>{Math.round((answeredCount / totalQuestions) * 100)}%</span>
        </div>
        <Progress value={(answeredCount / totalQuestions) * 100} />
      </div>

      {/* Phase indicator */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {phases.map((p, i) => (
          <Badge
            key={i}
            variant={i === currentPhase ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => navigateTo(i, 0)}
          >
            {p.name}
          </Badge>
        ))}
      </div>

      {/* Question card */}
      <Card>
        <CardContent className="py-8">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm text-muted-foreground">
              Phase: {phase.name} — Q{currentQuestion + 1}/{phase.questions.length}
            </span>
            <Badge variant="outline" className="text-[10px] h-4">
              {isMcq ? 'MCQ' : 'Open-ended'}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mb-6">{phase.description}</p>

          <h2 className="text-lg font-semibold mb-5">{questionText}</h2>

          {/* MCQ Options */}
          {isMcq && (
            <div className="space-y-3">
              {(question as McqQuestion).options.map((option, idx) => {
                const isSelected = answers[key] === option;
                const letter = String.fromCharCode(65 + idx); // A, B, C, D
                return (
                  <button
                    key={idx}
                    onClick={() => setAnswers((prev) => ({ ...prev, [key]: option }))}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all flex items-start gap-3 ${
                      isSelected
                        ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                        : 'border-border hover:border-primary/40 hover:bg-muted/50'
                    }`}
                  >
                    <span className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                      isSelected
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {letter}
                    </span>
                    <span className={`pt-1 ${isSelected ? 'text-foreground font-medium' : 'text-foreground'}`}>
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Open-ended answer */}
          {isOpen && (
            <Textarea
              placeholder="Type your answer here..."
              className="min-h-[200px]"
              value={answers[key] || ''}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [key]: e.target.value }))}
            />
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between mt-6">
        <Button variant="outline" onClick={handlePrev} disabled={isFirst}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Previous
        </Button>

        {isLast ? (
          <Button id="auto-submit-btn" onClick={handleSubmit} disabled={submitting}>
            {submitting ? (
              <><Loader2 className="h-4 w-4 mr-1 animate-spin" /> Submitting...</>
            ) : (
              <><Send className="h-4 w-4 mr-1" /> Submit Interview</>
            )}
          </Button>
        ) : (
          <Button onClick={handleNext}>
            Next <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        )}
      </div>

      {/* Error message */}
      {error && <p className="text-sm text-destructive text-center mt-4">{error}</p>}
    </div>
  );
}
