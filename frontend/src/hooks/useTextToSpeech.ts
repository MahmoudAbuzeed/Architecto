import { useState, useRef, useCallback, useEffect } from 'react';
import api from '@/services/api';
import { log } from '@/lib/log';

interface UseTextToSpeechOptions {
  lang?: string;
  gender?: 'male' | 'female';
  onQueueEmpty?: () => void;
}

interface UseTextToSpeechReturn {
  isSpeaking: boolean;
  isSupported: boolean;
  speak: (text: string) => void;
  stop: () => void;
  error: string | null;
  /** Stripped text of the chunk currently being voiced, or null when idle. */
  speakingText: string | null;
  /** 0..1 playback progress of the current chunk. Stable ref — poll it, no re-renders. */
  getPlaybackProgress: () => number;
}

/** Strip markdown/code/stickers/emojis so TTS reads clean natural text. */
function stripForTTS(text: string): string {
  return text
    // Code blocks
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    // Sticker markers
    .replace(/\[sticker:\w+\]/g, '')
    // Remove ALL emojis (they sound terrible when spoken)
    .replace(/[\u{1F600}-\u{1F64F}]/gu, '')  // emoticons
    .replace(/[\u{1F300}-\u{1F5FF}]/gu, '')  // symbols & pictographs
    .replace(/[\u{1F680}-\u{1F6FF}]/gu, '')  // transport & map
    .replace(/[\u{1F1E0}-\u{1F1FF}]/gu, '')  // flags
    .replace(/[\u{2600}-\u{26FF}]/gu, '')    // misc symbols
    .replace(/[\u{2700}-\u{27BF}]/gu, '')    // dingbats
    .replace(/[\u{FE00}-\u{FE0F}]/gu, '')    // variation selectors
    .replace(/[\u{1F900}-\u{1F9FF}]/gu, '')  // supplemental symbols
    .replace(/[\u{1FA00}-\u{1FA6F}]/gu, '')  // chess symbols
    .replace(/[\u{1FA70}-\u{1FAFF}]/gu, '')  // symbols extended
    .replace(/[\u{200D}]/gu, '')              // zero width joiner
    // Markdown
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')
    .replace(/\*{1,3}(.*?)\*{1,3}/g, '$1')
    .replace(/_{1,3}(.*?)_{1,3}/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-*_]{3,}\s*$/gm, '')
    .replace(/<[^>]+>/g, '')
    .replace(/^[\s]*[-*+]\s+/gm, '')
    .replace(/^[\s]*\d+\.\s+/gm, '')
    // Clean up whitespace
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// ── Backend TTS (Google Cloud Chirp3-HD) ────────────────────────────────────

// Circuit breaker: once the backend reports TTS unavailable (5xx), stop
// calling it for the rest of the page session — otherwise voice mode fires
// a failing request (and a console error) for every streamed sentence.
let ttsUnavailable = false;

/**
 * Arabic-only A/B knob for voice quality. Default 'dialect' (authentic Egyptian
 * etc.); set to 'multilingual' to smooth out embedded English tech terms.
 * Flip live with: localStorage.setItem('tts-arabic-variant', 'multilingual').
 */
function arabicVariant(): 'dialect' | 'multilingual' {
  if (typeof localStorage === 'undefined') return 'dialect';
  return localStorage.getItem('tts-arabic-variant') === 'multilingual'
    ? 'multilingual'
    : 'dialect';
}

async function fetchAudioFromBackend(
  text: string,
  lang: string,
  gender?: 'male' | 'female',
): Promise<HTMLAudioElement> {
  const variant = lang.toLowerCase().startsWith('ar') ? arabicVariant() : undefined;
  const response = await api.post('/tts/synthesize', { text, lang, gender, variant }, {
    responseType: 'blob',
  });
  const blob = new Blob([response.data], { type: 'audio/mpeg' });
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  audio.addEventListener('ended', () => URL.revokeObjectURL(url), { once: true });
  audio.addEventListener('error', () => URL.revokeObjectURL(url), { once: true });
  return audio;
}

function describeTtsError(err: unknown): string {
  const e = err as { response?: { status?: number; data?: unknown }; message?: string };
  const status = e?.response?.status;
  if (status === 503) return 'Voice is disabled or the TTS key is not configured on the server.';
  if (status === 401 || status === 403) return 'Not authorized to use voice — please sign in again.';
  if (status) return `Voice service error (HTTP ${status}).`;
  return e?.message ?? 'Voice service is unreachable.';
}

// ── Hook with audio queue for streaming support ─────────────────────────────

interface QueueItem {
  text: string;
  /** Prefetched synthesis — kicked off while the previous chunk plays. */
  audioPromise?: Promise<HTMLAudioElement>;
}

export function useTextToSpeech(options: UseTextToSpeechOptions = {}): UseTextToSpeechReturn {
  const { lang = 'en-US', gender, onQueueEmpty } = options;
  const onQueueEmptyRef = useRef(onQueueEmpty);
  // eslint-disable-next-line react-hooks/refs
  onQueueEmptyRef.current = onQueueEmpty;
  // Use refs so playNext always uses the latest values without re-creating the callback
  const langRef = useRef(lang);
  // eslint-disable-next-line react-hooks/refs
  langRef.current = lang;
  const genderRef = useRef(gender);
  // eslint-disable-next-line react-hooks/refs
  genderRef.current = gender;
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingText, setSpeakingText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const queueRef = useRef<QueueItem[]>([]);
  const playingRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stoppedRef = useRef(false);

  const isSupported = typeof window !== 'undefined';
  const playNextRef = useRef<() => Promise<void>>(async () => {});

  // Synthesize the next queued chunk while the current one plays — without
  // this, every chunk waits a full network round-trip after the previous
  // one ends, which adds an audible gap between sentences.
  const prefetchNext = useCallback(() => {
    const next = queueRef.current[0];
    if (next && !next.audioPromise) {
      next.audioPromise = fetchAudioFromBackend(next.text, langRef.current, genderRef.current);
      next.audioPromise.catch(() => {}); // surfaced when awaited in playNext
    }
  }, []);

  const discardQueue = useCallback(() => {
    for (const item of queueRef.current) {
      item.audioPromise?.then((a) => URL.revokeObjectURL(a.src)).catch(() => {});
    }
    queueRef.current = [];
  }, []);

  const playNext = useCallback(async () => {
    if (playingRef.current || stoppedRef.current) return;

    const item = queueRef.current.shift();
    if (!item) {
      setIsSpeaking(false);
      setSpeakingText(null);
      onQueueEmptyRef.current?.();
      return;
    }

    playingRef.current = true;
    setIsSpeaking(true);

    try {
      const audio = await (item.audioPromise ??
        fetchAudioFromBackend(item.text, langRef.current, genderRef.current));
      if (stoppedRef.current) {
        URL.revokeObjectURL(audio.src);
        playingRef.current = false;
        return;
      }
      audioRef.current = audio;
      setSpeakingText(item.text);

      // Overlap the next chunk's synthesis with this chunk's playback.
      prefetchNext();

      await new Promise<void>((resolve, reject) => {
        audio.addEventListener('ended', () => resolve(), { once: true });
        audio.addEventListener('error', () => reject(new Error('Audio playback error')), { once: true });
        audio.play().catch(reject);
      });

      audioRef.current = null;
      playingRef.current = false;

      if (!stoppedRef.current) {
        void playNextRef.current();
      }
    } catch (err) {
      const message = describeTtsError(err);
      const status = (err as { response?: { status?: number } })?.response?.status;
      // Server-side unavailability (5xx) won't fix itself this session —
      // trip the breaker so we stop spamming requests and console errors.
      if (status && status >= 500) {
        ttsUnavailable = true;
        log.warn('[tts] backend unavailable — voice disabled for this session', { status });
      } else {
        log.error('[tts] backend synthesis failed', err, { message });
      }
      setError(message);
      discardQueue();
      audioRef.current = null;
      playingRef.current = false;
      setIsSpeaking(false);
      setSpeakingText(null);
      onQueueEmptyRef.current?.();
    }
  }, [prefetchNext, discardQueue]);

  const getPlaybackProgress = useCallback(() => {
    const a = audioRef.current;
    if (!a || !Number.isFinite(a.duration) || a.duration <= 0) return 0;
    return Math.min(1, a.currentTime / a.duration);
  }, []);

  // eslint-disable-next-line react-hooks/refs
  playNextRef.current = playNext;

  const speak = useCallback((text: string) => {
    if (ttsUnavailable) return; // breaker tripped — degrade silently
    const cleanText = stripForTTS(text);
    if (!cleanText || cleanText.length < 3) return;

    stoppedRef.current = false;
    setError(null);
    const truncated = cleanText.length > 4500 ? cleanText.slice(0, 4500) + '...' : cleanText;
    queueRef.current.push({ text: truncated });
    setIsSpeaking(true);

    // Start processing queue if not already playing
    if (!playingRef.current) {
      playNext();
    } else {
      // Already playing — start synthesizing this chunk now if it's next up.
      prefetchNext();
    }
  }, [playNext, prefetchNext]);

  const stop = useCallback(() => {
    stoppedRef.current = true;
    discardQueue();
    playingRef.current = false;

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsSpeaking(false);
    setSpeakingText(null);
  }, [discardQueue]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stoppedRef.current = true;
      discardQueue();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [discardQueue]);

  return { isSpeaking, isSupported, speak, stop, error, speakingText, getPlaybackProgress };
}
