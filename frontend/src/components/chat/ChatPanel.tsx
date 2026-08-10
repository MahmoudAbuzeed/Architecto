import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChatStore } from '@/store/chat.store';
import { useAuthStore } from '@/store/auth.store';
import { chatService } from '@/services/chat.service';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { Button } from '@/components/ui/button';
import { TopicSummaryCard } from '@/components/learn/TopicSummaryCard';
import { GrowingArchitecture } from '@/components/learn/GrowingArchitecture';
import { Archie } from '@/components/learn/Archie';
import { Loader2, Cpu, GraduationCap, BookOpen, Globe, MessageSquare, Volume2, VolumeX, AlertTriangle, RefreshCw, X, Lock, Sparkles, Trophy, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getLanguageByCode, SUPPORTED_LANGUAGES, ARABIC_DIALECTS, isArabic, toSpeechLocale, isVoiceEnabledForLang } from '@/lib/languages';
import { cn } from '@/lib/utils';
import { GENERATING_QUIPS, EMPTY_QUIPS } from '@/lib/quips';
import { useSmoothedText } from '@/hooks/useSmoothedText';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { useSpeechHighlight } from '@/hooks/useSpeechHighlight';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { useIsFreeUser } from '@/hooks/useSubscription';
import { GradientText } from '@/components/animations/GradientText';
import { SpotlightOverlay } from '@/components/animations/SpotlightCard';
import { StarBorder } from '@/components/animations/StarBorder';
import { GradientMesh } from '@/components/animations/GradientMesh';
import { RotatingText } from '@/components/animations/RotatingText';
import { useSpotlightMove } from '@/hooks/useSpotlightMove';
import { useJuice } from '@/hooks/useJuice';

interface ChatPanelProps {
  onSendOverride?: (content: string) => void;
  topicCategory?: string;
  topicTitle?: string;
  topicSlug?: string;
  onStartNextTopic?: (slug: string) => void;
}

// ─── Learn Phase Progress Bar ─────────────────────────────────────────────────

// Curiosity-hook framing instead of textbook phase labels — the lesson is an
// arc, not a worksheet. (The underlying pacing is unchanged.)
const LEARN_PHASES = [
  { label: 'The Hook', emoji: '🎣' },
  { label: 'Rabbit Hole', emoji: '🔍' },
  { label: 'Prove It', emoji: '⚡' },
  { label: 'Lock It In', emoji: '🎯' },
  { label: 'Conquered', emoji: '🏆' },
];

function LearnPhaseBar({ messageCount, isComplete }: { messageCount: number; isComplete: boolean }) {
  // Estimate current phase from message count (rough heuristic)
  // Each phase typically takes 2-4 exchanges, so ~8-16 messages per topic
  const currentPhase = isComplete ? 5 : Math.min(4, Math.floor(messageCount / 4));
  const progress = isComplete ? 100 : Math.min(95, (messageCount / 20) * 100);

  return (
    <motion.div
      className="px-3 py-2 border-b bg-gradient-to-r from-primary/5 via-background to-emerald-500/5 shrink-0"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <GraduationCap className="h-3.5 w-3.5 text-primary shrink-0" />
        <div className="flex items-center gap-1 flex-1">
          {LEARN_PHASES.map((phase, i) => (
            <div key={i} className="flex items-center gap-1 flex-1">
              <div
                className={cn(
                  'flex items-center gap-0.5 text-[9px] font-semibold whitespace-nowrap transition-all duration-300',
                  i < currentPhase || isComplete
                    ? 'text-primary'
                    : i === currentPhase && !isComplete
                      ? 'text-foreground/80'
                      : 'text-muted-foreground/40',
                )}
              >
                <span>{phase.emoji}</span>
                <span className="hidden sm:inline">{phase.label}</span>
              </div>
              {i < LEARN_PHASES.length - 1 && (
                <div className={cn(
                  'flex-1 h-0.5 rounded-full mx-0.5',
                  i < currentPhase || isComplete ? 'bg-primary/60' : 'bg-muted/60',
                )} />
              )}
            </div>
          ))}
        </div>
        <span className="text-[9px] text-muted-foreground shrink-0">{Math.round(progress)}%</span>
      </div>
      <div className="w-full h-1 rounded-full bg-muted overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-primary via-violet-500 to-emerald-500"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>
    </motion.div>
  );
}

// ─── Streaming Placeholder ────────────────────────────────────────────────────

const ARCHITECTURE_TIPS = [
  'Netflix processes 400B+ events per day using event-driven architecture',
  'The CAP theorem: you can only pick 2 of 3 — Consistency, Availability, Partition tolerance',
  'Discord stores trillions of messages using Cassandra for its write-heavy workload',
  'Uber processes 1M+ location updates per second with Apache Kafka',
  'Redis can handle 100K+ operations per second on a single node',
  'Load balancers can use round-robin, least-connections, or IP-hash strategies',
];

function StreamingPlaceholder({ isLearnMode }: { isLearnMode?: boolean }) {
  // Learn mode keeps the genuinely-educational tips; Design/chat gets the witty
  // "we're working on it" quips so the wait feels alive instead of sterile.
  const lines = isLearnMode ? ARCHITECTURE_TIPS : GENERATING_QUIPS;
  const [tipIdx, setTipIdx] = useState(() => Math.floor(Math.random() * lines.length));
  const [dots, setDots] = useState('');

  useEffect(() => {
    const dotTimer = setInterval(() => setDots((d) => (d.length >= 3 ? '' : d + '.')), 500);
    const tipTimer = setInterval(() => setTipIdx((i) => (i + 1) % lines.length), 4000);
    return () => { clearInterval(dotTimer); clearInterval(tipTimer); };
  }, [lines.length]);

  return (
    <motion.div
      className="flex gap-3 py-4 px-4 bg-muted/50"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className={cn(
        'h-8 w-8 rounded-full flex items-center justify-center shrink-0',
        isLearnMode
          ? 'bg-gradient-to-br from-emerald-500 to-teal-500'
          : 'bg-gradient-to-br from-violet-500 to-blue-500',
      )}>
        {isLearnMode
          ? <GraduationCap className="h-4 w-4 text-white" />
          : <Cpu className="h-4 w-4 text-white" />}
      </div>
      <div className="flex-1 space-y-3 pt-1">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          <span className="text-sm text-muted-foreground">
            Thinking{dots}
          </span>
        </div>
        <div className="text-[11px] text-muted-foreground/70 px-3 py-2 rounded-lg bg-muted/60 border border-border/30 max-w-md">
          <span className="font-medium text-amber-600 dark:text-amber-400 mr-1">
            {isLearnMode ? '💡 Tip:' : '⚙️'}
          </span>
          {lines[tipIdx]}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Lesson Complete Footer ───────────────────────────────────────────────────

// Replaces the chat input once a Learn topic is finished (certificate earned).
// The server also hard-blocks further turns into a COMPLETED session — this is
// the matching UI: a locked, forward-looking bar instead of a dead-end input.
function LessonCompleteFooter({
  topicTitle,
  nextTopic,
  hasSummaryCard,
  onNext,
  onReviewScroll,
  onBackToLessons,
}: {
  topicTitle?: string;
  nextTopic?: string;
  hasSummaryCard: boolean;
  onNext?: (slug: string) => void;
  onReviewScroll: () => void;
  onBackToLessons: () => void;
}) {
  const { reduced } = useJuice();
  const canStartNext = !!(nextTopic && onNext);
  return (
    <motion.div
      className="relative overflow-hidden border-t px-4 py-3"
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <GradientMesh className="opacity-40" />
      <div className="relative flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
            <Trophy className="h-4.5 w-4.5 text-emerald-500" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold leading-tight">
              <GradientText>Lesson complete</GradientText>
            </div>
            <p className="text-xs text-muted-foreground truncate">
              {topicTitle ? `You've mastered ${topicTitle} — what's next?` : "Nice work — what's next?"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          {canStartNext ? (
            <StarBorder rounded="rounded-lg">
              <Button
                size="sm"
                className="h-8 gap-1.5 bg-primary"
                onClick={() => onNext!(nextTopic!)}
              >
                <ArrowRight className="h-3.5 w-3.5" />
                Start next topic
              </Button>
            </StarBorder>
          ) : (
            <StarBorder rounded="rounded-lg">
              <Button size="sm" className="h-8 gap-1.5 bg-primary" onClick={onBackToLessons}>
                <BookOpen className="h-3.5 w-3.5" />
                Back to lessons
              </Button>
            </StarBorder>
          )}
          {hasSummaryCard && (
            <Button size="sm" variant="outline" className="h-8 gap-1.5" onClick={onReviewScroll}>
              <BookOpen className="h-3.5 w-3.5" />
              Review &amp; certificate
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ─── ChatPanel ────────────────────────────────────────────────────────────────

export function ChatPanel({ onSendOverride, topicCategory, topicTitle, topicSlug, onStartNextTopic }: ChatPanelProps = {}) {
  const spotMove = useSpotlightMove();
  const navigate = useNavigate();
  const currentSession = useChatStore((s) => s.currentSession);
  const messages = useChatStore((s) => s.messages);
  const streamingContent = useChatStore((s) => s.streamingContent);
  const isStreaming = useChatStore((s) => s.isStreaming);
  const isLoading = useChatStore((s) => s.isLoading);
  const topicCompletionData = useChatStore((s) => s.topicCompletionData);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const stopStreaming = useChatStore((s) => s.stopStreaming);
  const clearTopicCompletion = useChatStore((s) => s.clearTopicCompletion);
  const designSaveFailed = useChatStore((s) => s.designSaveFailed);
  const clearDesignSaveFailed = useChatStore((s) => s.clearDesignSaveFailed);
  const sessionLang = currentSession?.language || 'en';
  const langInfo = getLanguageByCode(sessionLang);
  const isRtl = langInfo.dir === 'rtl';
  const designLocked = useAuthStore((s) => s.user?.freeDesignLocked ?? false);
  const setShowUpgradeToPro = useChatStore((s) => s.setShowUpgradeToPro);
  const userAvatarUrl = useAuthStore((s) => s.user?.avatarUrl ?? null);
  const smoothedStreaming = useSmoothedText(streamingContent, isStreaming);
  const handleSend = onSendOverride ?? sendMessage;
  const scrollRef = useRef<HTMLDivElement>(null);
  const userScrolledUp = useRef(false);
  const prevScrollTopRef = useRef(0);
  const isLearnMode = currentSession?.mode === 'LEARN';
  const isAnalyzeMode = currentSession?.mode === 'ANALYZE';
  const isDesignMode = currentSession?.mode === 'DESIGN';
  const isInterviewMode = currentSession?.mode === 'INTERVIEW';
  const voiceInputEnabled = useFeatureFlagStore((s) => s.isEnabled('voice_input'));
  const voiceListenEnabled = useFeatureFlagStore((s) => s.isEnabled('voice_listen'));
  // Paid TTS "Listen" (Google Cloud, metered) is a paid-tier perk. Free users
  // see the button as an upsell; it never actually synthesizes for them.
  const isFreeUser = useIsFreeUser();
  // Spoken voice (TTS) only ships for allowlisted languages — Arabic is excluded
  // for now (not native-sounding enough). The free STT mic is unaffected.
  const voiceLangEnabled = isVoiceEnabledForLang(sessionLang);
  const voiceListenAllowed = voiceListenEnabled && !isFreeUser && voiceLangEnabled;
  const [voiceMode, setVoiceMode] = useState(() => localStorage.getItem('voice-mode') !== 'false');
  const [triggerMic, setTriggerMic] = useState(false);
  const userGender = useAuthStore((s) => s.user?.gender);

  // Detect AI persona gender from first assistant message (e.g. "اسمي سارة" → female)
  const detectedGender = useMemo(() => {
    const FEMALE_NAMES = ['sara', 'sarah', 'سارة', 'luna', 'nova', 'mira', 'ميرا', 'نورا', 'noura', 'layla', 'ليلى', 'hana', 'هنا', 'nadia', 'نادية', 'amira', 'أميرة', 'dina', 'دينا', 'rania', 'رانيا', 'yasmin', 'ياسمين', 'fatima', 'فاطمة', 'mariam', 'مريم', 'lina', 'لينا'];
    const firstAssistant = messages.find((m) => m.role === 'ASSISTANT');
    if (!firstAssistant) return null;
    const firstLine = firstAssistant.content.slice(0, 200).toLowerCase();
    for (const name of FEMALE_NAMES) {
      if (firstLine.includes(name)) return 'female' as const;
    }
    return 'male' as const;
  }, [messages]);

  const ttsGender = detectedGender || (userGender as 'male' | 'female') || 'male';

  // When TTS queue is empty (finished speaking), trigger mic for next turn
  const handleTTSQueueEmpty = useCallback(() => {
    if (voiceMode && voiceListenAllowed && voiceInputEnabled) {
      // Small delay to avoid mic picking up the last TTS audio
      setTimeout(() => setTriggerMic(true), 500);
    }
  }, [voiceMode, voiceListenAllowed, voiceInputEnabled]);

  const {
    speak: autoSpeak,
    stop: stopAutoSpeak,
    isSpeaking: isAutoSpeaking,
    speakingText,
    getPlaybackProgress,
  } = useTextToSpeech({
    lang: toSpeechLocale(sessionLang),
    gender: ttsGender,
    onQueueEmpty: handleTTSQueueEmpty,
  });

  // Karaoke-style highlight: track the sentence + word being voiced
  useSpeechHighlight(scrollRef, voiceMode ? speakingText : null, getPlaybackProgress);

  // Reset triggerMic once ChatInput picks it up
  const handleListeningChange = useCallback((listening: boolean) => {
    if (listening) setTriggerMic(false);
  }, []);

  const toggleVoiceMode = useCallback(() => {
    // Free tier: paid TTS is locked — turn the toggle into an upgrade prompt.
    if (isFreeUser) {
      setShowUpgradeToPro(true, 'voice');
      return;
    }
    setVoiceMode((prev) => {
      const next = !prev;
      localStorage.setItem('voice-mode', String(next));
      if (!next) {
        stopAutoSpeak();
        setTriggerMic(false);
      }
      return next;
    });
  }, [stopAutoSpeak, isFreeUser, setShowUpgradeToPro]);

  // ── Streaming voice: speak sentences as they arrive ──────────────
  const spokenLengthRef = useRef(0);
  // Set when the user explicitly hits Stop, so the "speak remaining text on
  // stream end" effect below knows not to start reading the (now-committed)
  // partial reply aloud — Stop means stop, including the voice.
  const userStoppedRef = useRef(false);

  useEffect(() => {
    if (isStreaming) {
      // A new part started generating. Interrupt whatever the previous part is
      // still reading aloud — speak() only *appends* to the TTS queue, so
      // without this the new part's audio would play behind the old one (the
      // user answers, the next part streams, but the voice keeps reading the
      // previous part). stop() clears the queue + halts current audio; the
      // streaming-voice effect below re-arms it via autoSpeak() (speak() resets
      // the stopped flag), so the new part starts reading immediately.
      stopAutoSpeak();
      spokenLengthRef.current = 0;
    }
  }, [isStreaming, stopAutoSpeak]);

  useEffect(() => {
    if (!voiceMode || !voiceListenAllowed || !isStreaming || !streamingContent) return;

    // Drain *every* complete phrase available this pass — don't stop after one.
    // Cached Learn content replays fast (≈80 chars / frame), so a single render
    // can carry several finished sentences; voicing only one per render (and,
    // worse, stalling forever on a short opener like "يا هلا!") meant nothing
    // played until the stream ended and the whole reply was then read as one
    // chunk. The TTS hook queues + prefetches, so queuing many phrases here is
    // cheap and the first phrase starts playing immediately.
    let guard = 0;
    while (guard++ < 100) {
      const alreadySpoken = spokenLengthRef.current;
      const newText = streamingContent.slice(alreadySpoken);
      if (!newText) break;

      // Code-fence handling: TTS must never read code aloud. stripForTTS only
      // strips *complete* ```…``` blocks, but during streaming a block arrives
      // split across chunks, so each fragment slips through. Handle fences here.
      const fenceStart = newText.indexOf('```');
      if (fenceStart === 0) {
        // We're sitting at the start of a code block. Wait for its closing
        // fence, then skip the whole block without voicing any of it.
        const close = newText.indexOf('```', 3);
        if (close === -1) break; // block not finished streaming — wait
        let skipTo = close + 3;
        if (newText[skipTo] === '\n') skipTo += 1; // swallow trailing newline
        spokenLengthRef.current = alreadySpoken + skipTo;
        continue;
      }

      // Split at sentence boundaries as soon as we have a complete sentence.
      // Send to TTS immediately — the queue handles sequential playback.
      // ؟ = Arabic question mark, ؛ = Arabic semicolon.
      const sentenceEnd = newText.search(/[.!?؟؛]\s/);
      const paraBreak = newText.search(/\n\n/);

      // Pick the earliest split point
      let splitIdx = -1;
      if (sentenceEnd !== -1 && paraBreak !== -1) {
        splitIdx = Math.min(sentenceEnd, paraBreak) + 2;
      } else if (sentenceEnd !== -1) {
        splitIdx = sentenceEnd + 2;
      } else if (paraBreak !== -1) {
        splitIdx = paraBreak + 2;
      }

      // A fence ahead is a hard boundary: speak the prose before it now, then
      // the next pass (sitting at the fence) skips the block.
      if (fenceStart > 0 && (splitIdx === -1 || splitIdx > fenceStart)) {
        splitIdx = fenceStart;
      }

      // First chunk: don't hold the voice hostage to a full sentence. Arabic
      // streams fewer chars/sec (more tokens per word) and chains long clauses
      // with ، before the first . or ؟ — so once enough text has accumulated,
      // fall back to a clause boundary, then to a plain word boundary.
      if (splitIdx === -1 && alreadySpoken === 0) {
        if (newText.length >= 60) {
          const clauseEnd = newText.slice(8).search(/[،,:]\s/);
          if (clauseEnd !== -1) splitIdx = clauseEnd + 8 + 2;
        }
        if (splitIdx === -1 && newText.length >= 200) {
          const lastSpace = newText.lastIndexOf(' ');
          if (lastSpace > 10) splitIdx = lastSpace + 1;
        }
      }

      if (splitIdx === -1) break; // no complete phrase yet — wait for more text

      const isFenceBoundary = splitIdx === fenceStart && fenceStart > 0;
      let chunk = newText.slice(0, splitIdx).trim();

      // A boundary that carries no speakable characters — a `---` separator,
      // blank lines, stray markdown — must be CONSUMED, not skipped. Otherwise
      // the offset never advances past it and the voice stalls here.
      if (!/[\p{L}\p{N}]/u.test(chunk)) {
        spokenLengthRef.current = alreadySpoken + splitIdx;
        continue;
      }

      // Too short to voice on its own (e.g. a "يا هلا!" greeting). Don't bail —
      // that would re-find this same boundary forever and stall the stream.
      // Merge the short opener with the *next* phrase instead.
      if (chunk.length < 10 && !isFenceBoundary) {
        const rest = newText.slice(splitIdx);
        const nextEnd = rest.search(/[.!?؟؛]\s/);
        const nextPara = rest.search(/\n\n/);
        let ext = -1;
        if (nextEnd !== -1 && nextPara !== -1) ext = Math.min(nextEnd, nextPara) + 2;
        else if (nextEnd !== -1) ext = nextEnd + 2;
        else if (nextPara !== -1) ext = nextPara + 2;
        if (ext === -1) break; // next phrase hasn't arrived yet — wait
        splitIdx += ext;
        chunk = newText.slice(0, splitIdx).trim();
      }

      // Still too short (e.g. a tiny fragment right before a code fence) —
      // consume it so the offset advances, but don't bother voicing it.
      if (chunk.length < 10) {
        spokenLengthRef.current = alreadySpoken + splitIdx;
        continue;
      }

      spokenLengthRef.current = alreadySpoken + splitIdx;
      autoSpeak(chunk);
    }
  }, [streamingContent, isStreaming, voiceMode, voiceListenAllowed, autoSpeak]);

  // When streaming ends, speak remaining text
  const prevIsStreamingRef = useRef(false);
  useEffect(() => {
    if (prevIsStreamingRef.current && !isStreaming && voiceMode && voiceListenAllowed) {
      // A user-initiated Stop already halted the voice — don't resurrect it by
      // speaking the unread tail of the partial reply.
      if (!userStoppedRef.current) {
        const lastMsg = messages[messages.length - 1];
        if (lastMsg && lastMsg.role === 'ASSISTANT' && lastMsg.content) {
          const remaining = lastMsg.content.slice(spokenLengthRef.current).trim();
          if (remaining.length > 5) {
            autoSpeak(remaining);
          }
        }
      }
      spokenLengthRef.current = 0;
      userStoppedRef.current = false;
    }
    prevIsStreamingRef.current = isStreaming;
  }, [isStreaming, voiceMode, voiceListenAllowed, messages, autoSpeak]);

  // Stop button: halt the stream (which commits the partial reply so it stays
  // on screen) AND silence the voice. Without stopping the voice here, Stop
  // would only freeze the text while TTS kept reading.
  const handleStop = useCallback(() => {
    userStoppedRef.current = true;
    stopAutoSpeak();
    setTriggerMic(false);
    stopStreaming();
  }, [stopAutoSpeak, stopStreaming]);

  const visibleMessages = useMemo(() => messages.filter((msg) => {
    if (msg.role === 'SYSTEM') return false;
    if (msg.role === 'ASSISTANT' && isLearnMode) {
      const cleaned = msg.content
        .replace(/```json\s*\{[\s\S]*?"assessmentComplete"\s*:\s*true[\s\S]*?\}\s*```/g, '')
        .replace(/```json\s*\{[\s\S]*?"topicComplete"\s*:\s*true[\s\S]*?\}\s*```/g, '')
        .replace(/```json\s*\{[\s\S]*?"deepDiveComplete"\s*:\s*true[\s\S]*?\}\s*```/g, '')
        .trim();
      if (!cleaned) return false;
    }
    return true;
  }), [messages, isLearnMode]);
  const isNewDesignChat = isDesignMode && visibleMessages.length === 0 && !isStreaming;
  const isNewInterviewChat = isInterviewMode && visibleMessages.length === 0 && !isStreaming;
  const showWelcomeLangPicker = isNewDesignChat || isNewInterviewChat;
  const isTopicComplete = !!topicCompletionData;

  // Language picker for new Design/Interview sessions
  const [welcomeLang, setWelcomeLang] = useState(() => localStorage.getItem('preferred-learn-language') || 'en');
  const [welcomeDialect, setWelcomeDialect] = useState(() => localStorage.getItem('preferred-learn-dialect') || 'ar');
  const effectiveWelcomeLang = isArabic(welcomeLang) ? welcomeDialect : welcomeLang;

  const handleWelcomeLangChange = (code: string) => {
    setWelcomeLang(code);
    localStorage.setItem('preferred-learn-language', code);
    if (!isArabic(code)) {
      setWelcomeDialect('ar');
      localStorage.setItem('preferred-learn-dialect', 'ar');
    }
  };
  const handleWelcomeDialectChange = (code: string) => {
    setWelcomeDialect(code);
    localStorage.setItem('preferred-learn-dialect', code);
  };

  // Wrap handleSend to set language on first message for Design/Interview
  const handleSendWithLang = useCallback(async (content: string, attachmentUrls?: string[]) => {
    userScrolledUp.current = false;
    if (showWelcomeLangPicker && currentSession && effectiveWelcomeLang !== 'en') {
      try {
        await chatService.updateSessionLanguage(currentSession.id, effectiveWelcomeLang);
      } catch { /* proceed anyway */ }
    }
    handleSend(content, undefined, attachmentUrls);
  }, [showWelcomeLangPicker, currentSession, effectiveWelcomeLang, handleSend]);

  const handleSendWithAttachments = useCallback((content: string, attachmentUrls?: string[]) => {
    userScrolledUp.current = false;
    handleSend(content, undefined, attachmentUrls);
  }, [handleSend]);

  const handleUploadAttachment = useCallback(async (file: File) => {
    if (!currentSession) throw new Error('No session');
    return chatService.uploadAttachment(currentSession.id, file);
  }, [currentSession]);

  const canAttach = isDesignMode || isAnalyzeMode;

  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    const distFromBottom = scrollHeight - scrollTop - clientHeight;
    const scrolledUp = scrollTop < prevScrollTopRef.current - 1;
    prevScrollTopRef.current = scrollTop;

    if (scrolledUp) {
      userScrolledUp.current = true;
    } else if (distFromBottom < 40) {
      userScrolledUp.current = false;
    }
  }, []);

  // Debounce scroll-to-bottom with RAF to avoid layout thrashing on every chunk
  const scrollRafRef = useRef<number | null>(null);
  useEffect(() => {
    if (scrollRafRef.current !== null) cancelAnimationFrame(scrollRafRef.current);
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      if (scrollRef.current && !userScrolledUp.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    });
    return () => {
      if (scrollRafRef.current !== null) cancelAnimationFrame(scrollRafRef.current);
    };
  }, [messages, smoothedStreaming, topicCompletionData]);

  // Handle reaction: send a follow-up message automatically
  const handleReaction = useCallback((type: 'gotit' | 'mindblown' | 'confused') => {
    if (isStreaming) return;
    const autoMessages: Record<string, string> = {
      gotit: "Got it! That makes sense. What's next?",
      mindblown: "Wow, that's fascinating! I'd love to learn more about this.",
      confused: "I'm a bit confused. Could you explain that differently with a simpler example?",
    };
    handleSend(autoMessages[type]);
  }, [isStreaming, handleSend]);

  // Reveal the TopicSummaryCard (last item in the scroll region) — used by the
  // "Review & certificate" action on the completed-lesson footer.
  const scrollToSummary = useCallback(() => {
    userScrolledUp.current = false;
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0 min-w-0">
      {/* Session language badge + auto-read toggle */}
      {(sessionLang !== 'en' || voiceListenEnabled) && (
        <div className="shrink-0 flex items-center justify-between px-3 py-1.5 border-b bg-muted/20">
          {sessionLang !== 'en' ? (
            <div className="flex items-center gap-1.5" title="Language is locked for this session. Start a new session to change.">
              <Globe className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-[10px] font-semibold text-muted-foreground">{langInfo.nativeName}</span>
            </div>
          ) : <div />}
          {voiceListenEnabled && voiceLangEnabled && (
            isFreeUser ? (
              <button
                onClick={toggleVoiceMode}
                title="Voice mode is Pro — upgrade and let the AI read this aloud."
                className="group relative overflow-hidden rounded-full p-px shadow-sm shadow-violet-500/20 transition-shadow hover:shadow-md hover:shadow-violet-500/30"
              >
                {/* Moving light gradient that travels around the border (matches search/generate) */}
                <span
                  className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,transparent_0deg,#c4b5fd_50deg,#7dd3fc_110deg,#f0abfc_170deg,transparent_220deg,transparent_360deg)] opacity-90"
                  style={{ animation: 'border-spin 4s linear infinite' }}
                  aria-hidden="true"
                />
                <span className="relative flex items-center gap-1.5 rounded-full bg-card/95 px-2.5 py-1 text-[10px] font-medium text-foreground backdrop-blur-xl">
                  <Lock className="h-3 w-3 text-violet-500" />
                  Voice mode · Pro
                </span>
              </button>
            ) : (
              <button
                onClick={toggleVoiceMode}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium transition-all',
                  voiceMode && voiceListenAllowed
                    ? 'bg-primary/10 text-primary border border-primary/30'
                    : 'bg-muted text-muted-foreground hover:text-foreground',
                  isAutoSpeaking && 'animate-pulse',
                )}
                title={
                  voiceMode
                    ? 'Voice mode on — click to disable'
                    : 'Enable voice conversation mode'
                }
              >
                {voiceMode ? (
                  <Volume2 className="h-3 w-3" />
                ) : (
                  <VolumeX className="h-3 w-3" />
                )}
                {voiceMode
                  ? isAutoSpeaking
                    ? 'Speaking...'
                    : 'Voice mode'
                  : 'Voice mode'}
              </button>
            )
          )}
        </div>
      )}

      {isLearnMode && visibleMessages.length > 0 && (
        <>
          <LearnPhaseBar
            messageCount={visibleMessages.length}
            isComplete={isTopicComplete}
          />
          <div className="flex items-center justify-between px-3 -mt-1 shrink-0">
            <Archie />
            <GrowingArchitecture />
          </div>
        </>
      )}

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        dir={isRtl ? 'rtl' : undefined}
        className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden"
      >
        {isNewDesignChat ? (
          <div className="flex flex-col items-center justify-center h-full px-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Cpu className="h-7 w-7 text-primary" />
            </div>
            <h2 className="text-xl font-semibold mb-2">
              <GradientText>What would you like to design?</GradientText>
            </h2>
            <p className="text-muted-foreground text-sm max-w-md mb-1.5">
              Describe your system, problem, or architecture question. I'll help you design, troubleshoot, or review it.
            </p>
            <p className="text-xs text-muted-foreground/60 mb-6 h-4">
              <RotatingText words={EMPTY_QUIPS} />
            </p>
            {/* Language selector */}
            <div className="flex items-center gap-2 mb-5">
              <Globe className="h-3.5 w-3.5 text-muted-foreground" />
              <select
                value={welcomeLang}
                onChange={(e) => handleWelcomeLangChange(e.target.value)}
                className="h-7 px-1.5 rounded border border-border bg-background text-xs font-medium text-muted-foreground hover:border-primary/40 focus:outline-none focus:ring-1 focus:ring-primary/30 cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>{lang.nativeName}</option>
                ))}
              </select>
              {isArabic(welcomeLang) && (
                <select
                  value={welcomeDialect}
                  onChange={(e) => handleWelcomeDialectChange(e.target.value)}
                  className="h-7 px-1.5 rounded border border-border bg-background text-xs font-medium text-muted-foreground hover:border-primary/40 focus:outline-none focus:ring-1 focus:ring-primary/30 cursor-pointer"
                >
                  {ARABIC_DIALECTS.map((d) => (
                    <option key={d.code} value={d.code}>{d.nativeName}</option>
                  ))}
                </select>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg w-full">
              {[
                'Design a ride-sharing platform for 10M users',
                'My PostgreSQL queries are slow under load',
                'Should I use Kafka or RabbitMQ?',
                'Review my microservices architecture',
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSendWithLang(suggestion)}
                  onPointerMove={spotMove}
                  className="group relative overflow-hidden text-left text-xs px-3 py-2.5 rounded-lg border bg-card hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                >
                  <SpotlightOverlay color="color-mix(in oklab, var(--primary) 18%, transparent)" />
                  <span className="relative">{suggestion}</span>
                </button>
              ))}
            </div>
          </div>
        ) : isNewInterviewChat ? (
          <div className="flex flex-col items-center justify-center h-full px-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-orange-500/10 flex items-center justify-center mb-4">
              <MessageSquare className="h-7 w-7 text-orange-500" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Interview Session</h2>
            <p className="text-muted-foreground text-sm max-w-md mb-5">
              Choose your preferred language for this interview session.
            </p>
            {/* Language selector */}
            <div className="flex items-center gap-2 mb-5">
              <Globe className="h-3.5 w-3.5 text-muted-foreground" />
              <select
                value={welcomeLang}
                onChange={(e) => handleWelcomeLangChange(e.target.value)}
                className="h-7 px-1.5 rounded border border-border bg-background text-xs font-medium text-muted-foreground hover:border-primary/40 focus:outline-none focus:ring-1 focus:ring-primary/30 cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>{lang.nativeName}</option>
                ))}
              </select>
              {isArabic(welcomeLang) && (
                <select
                  value={welcomeDialect}
                  onChange={(e) => handleWelcomeDialectChange(e.target.value)}
                  className="h-7 px-1.5 rounded border border-border bg-background text-xs font-medium text-muted-foreground hover:border-primary/40 focus:outline-none focus:ring-1 focus:ring-primary/30 cursor-pointer"
                >
                  {ARABIC_DIALECTS.map((d) => (
                    <option key={d.code} value={d.code}>{d.nativeName}</option>
                  ))}
                </select>
              )}
            </div>
          </div>
        ) : (
          <div className="divide-y">
            {visibleMessages.map((msg, idx) => (
              <ChatMessage
                key={msg.id}
                role={msg.role}
                content={msg.content}
                isLearnMode={isLearnMode}
                isDesignMode={isDesignMode}
                isInterviewMode={isInterviewMode}
                hasFollowUp={idx < visibleMessages.length - 1}
                topicCategory={topicCategory}
                messageIndex={idx}
                onReaction={msg.role === 'ASSISTANT' ? handleReaction : undefined}
                userAvatarUrl={userAvatarUrl}
                attachments={msg.attachments}
              />
            ))}
            {isStreaming && smoothedStreaming && (
              <ChatMessage
                role="ASSISTANT"
                content={smoothedStreaming}
                isStreaming
                isLearnMode={isLearnMode}
                isDesignMode={isDesignMode}
                isInterviewMode={isInterviewMode}
                topicCategory={topicCategory}
                userAvatarUrl={userAvatarUrl}
              />
            )}
            {isStreaming && !smoothedStreaming && (
              <StreamingPlaceholder isLearnMode={isLearnMode} />
            )}

            {/* Topic Completion Card */}
            <AnimatePresence>
              {isLearnMode && topicCompletionData && !isStreaming && (
                <div className="px-4 pb-4">
                  <TopicSummaryCard
                    data={topicCompletionData}
                    topicTitle={topicTitle}
                    topicSlug={topicSlug}
                    topicCategory={topicCategory}
                    onStartNext={onStartNextTopic}
                    onReview={clearTopicCompletion}
                  />
                </div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Design save failure recovery banner */}
      {designSaveFailed && isDesignMode && !isStreaming && (
        <div className="shrink-0 flex items-center gap-2 px-3 py-2 border-t bg-destructive/10">
          <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
          <span className="text-xs text-destructive flex-1">
            The design couldn't be saved from that response, so it won't appear
            in the design panel or be scorable. Ask me to re-output it.
          </span>
          <button
            onClick={() => {
              clearDesignSaveFailed();
              handleSend(
                'The design JSON from your last response could not be saved. Please re-output the complete final design as a single ```json code block (summary, components, diagrams, databaseDesign, apiContracts, scalingNotes, tradeoffs, techStack) with no other json blocks in the response.',
              );
            }}
            className="flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-destructive text-destructive-foreground hover:opacity-90 transition-opacity shrink-0"
          >
            <RefreshCw className="h-3 w-3" />
            Retry save
          </button>
          <button
            onClick={clearDesignSaveFailed}
            className="p-1 rounded text-destructive/70 hover:text-destructive transition-colors shrink-0"
            title="Dismiss"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* No per-message credit meter: paid tiers are "unlimited (fair use)" and
          free tiers are creditless, so a credit cost + balance is never shown. */}

      <div className="shrink-0">
        {isLearnMode && (currentSession?.status === 'COMPLETED' || isTopicComplete) ? (
          // Locked completion state. Gated on session.status (not the dismissable
          // summary card) so "Review Later" can't re-open the input on a finished
          // lesson — matches the server-side completed-session lock.
          <LessonCompleteFooter
            topicTitle={topicTitle}
            nextTopic={topicCompletionData?.nextRecommendedTopic}
            hasSummaryCard={!!topicCompletionData}
            onNext={onStartNextTopic}
            onReviewScroll={scrollToSummary}
            onBackToLessons={() => navigate('/learn')}
          />
        ) : isDesignMode && designLocked ? (
          // Free user has spent their one design — keep this one viewable (read-only)
          // but close further generation behind an upgrade.
          <div className="px-4 py-3 border-t bg-primary/5 flex flex-col sm:flex-row sm:items-center gap-2">
            <Lock className="h-4 w-4 text-primary shrink-0" />
            <span className="text-xs text-muted-foreground">
              One free design, beautifully spent. Pro unlocks{' '}
              <GradientText className="font-medium">unlimited systems</GradientText>.
            </span>
            <Button
              size="sm"
              className="sm:ml-auto h-7 gap-1.5"
              onClick={() => setShowUpgradeToPro(true)}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Upgrade to keep building
            </Button>
          </div>
        ) : (
          <ChatInput
            onSend={showWelcomeLangPicker ? handleSendWithLang : handleSendWithAttachments}
            onStop={handleStop}
            isStreaming={isStreaming}
            onUpload={canAttach ? handleUploadAttachment : undefined}
            showAttachButton={canAttach}
            showMicButton={voiceInputEnabled}
            speechLang={toSpeechLocale(sessionLang)}
            voiceMode={voiceMode && voiceListenAllowed && voiceInputEnabled}
            triggerMic={triggerMic}
            onListeningChange={handleListeningChange}
            placeholder={isNewDesignChat
              ? "Describe the system you want to design..."
              : isInterviewMode
                ? "Answer the interviewer's question..."
                : isLearnMode
                  ? "Type your answer or ask a question..."
                  : isAnalyzeMode
                    ? "Ask about your analysis — 'Why did you rate my caching a 4?'..."
                    : "Describe your problem, answer questions, share your architecture..."
            }
          />
        )}
      </div>
    </div>
  );
}
