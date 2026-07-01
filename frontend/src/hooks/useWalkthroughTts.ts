import { useCallback, useEffect, useRef, useState } from 'react';
import api from '@/services/api';
import { log } from '@/lib/log';
import { resolveArabicVoiceStyle } from '@/lib/tts-variant';

interface UseWalkthroughTtsOptions {
  lang?: string;
  gender?: 'male' | 'female';
  /** Called only when playback ends naturally. Never fires on manual stop. */
  onEnd?: () => void;
}

interface UseWalkthroughTtsReturn {
  isSpeaking: boolean;
  isSupported: boolean;
  speak: (text: string) => void;
  /** Soft pause: keeps the loaded audio element alive so resume() continues
   * from the exact playback position. */
  pause: () => void;
  /** Soft resume: plays the existing audio from where pause() left off.
   * Returns true if a paused audio was (or will be) resumed, false if there
   * is nothing to resume — caller should fall back to speak(). */
  resume: () => boolean;
  stop: () => void;
  /** Live playback progress in [0, 1], or null when no audio is loaded or its
   * duration isn't known yet. Lets the UI follow along (teleprompter scroll)
   * without re-rendering on every frame. */
  getProgress: () => number | null;
  error: string | null;
}

/**
 * Walkthrough-specific text-to-speech with strict cancellation semantics.
 *
 * Uses a monotonic instance counter: every speak()/stop() bumps the counter and
 * is captured by all async continuations, so stale continuations become no-ops.
 *
 * Guarantees:
 * - At most one audio element is ever playing.
 * - stop() immediately pauses the current audio and aborts any in-flight fetch.
 * - onEnd only fires when the audio finishes naturally (not on stop / replace).
 * - No silent browser-TTS fallback: if Google TTS fails, `error` is set so the
 *   UI can surface it instead of quietly degrading to the local voice.
 */
export function useWalkthroughTts(
  options: UseWalkthroughTtsOptions = {},
): UseWalkthroughTtsReturn {
  const { lang = 'en-US', gender, onEnd } = options;

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Refs so async work always sees the latest config without re-creating callbacks.
  const langRef = useRef(lang);
  const genderRef = useRef(gender);
  const onEndRef = useRef(onEnd);
  useEffect(() => {
    langRef.current = lang;
    genderRef.current = gender;
    onEndRef.current = onEnd;
  }, [lang, gender, onEnd]);

  // Monotonic instance id. Every speak()/stop() bumps this. Stale continuations
  // compare against it to decide whether they're still relevant.
  const instanceRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  // True while a pause() is in effect — tells an in-flight synthesis to hold
  // off on calling audio.play() when the fetch resolves, so resume() later
  // starts playback from position 0 rather than auto-playing unexpectedly.
  const suspendedRef = useRef(false);

  const isSupported = typeof window !== 'undefined';

  const hardCleanup = useCallback(() => {
    if (abortRef.current) {
      try {
        abortRef.current.abort();
      } catch {
        /* noop */
      }
      abortRef.current = null;
    }
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current.load();
      } catch {
        /* noop */
      }
      audioRef.current = null;
    }
    if (objectUrlRef.current) {
      try {
        URL.revokeObjectURL(objectUrlRef.current);
      } catch {
        /* noop */
      }
      objectUrlRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    instanceRef.current += 1;
    suspendedRef.current = false;
    hardCleanup();
    setIsSpeaking(false);
  }, [hardCleanup]);

  const pause = useCallback(() => {
    suspendedRef.current = true;
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      try {
        audio.pause();
      } catch {
        /* noop */
      }
    }
    setIsSpeaking(false);
  }, []);

  const resume = useCallback((): boolean => {
    const wasSuspended = suspendedRef.current;
    suspendedRef.current = false;
    const audio = audioRef.current;

    if (audio) {
      setIsSpeaking(true);
      audio.play().catch(() => {
        hardCleanup();
        setIsSpeaking(false);
      });
      return true;
    }

    // Audio isn't constructed yet, but a synthesis is in-flight. The async
    // flow will check suspendedRef when it's ready and play() now that we've
    // cleared it.
    if (wasSuspended && abortRef.current) {
      setIsSpeaking(true);
      return true;
    }

    return false;
  }, [hardCleanup]);

  const getProgress = useCallback((): number | null => {
    const audio = audioRef.current;
    if (!audio) return null;
    const { currentTime, duration } = audio;
    if (!Number.isFinite(duration) || duration <= 0) return null;
    return Math.min(1, Math.max(0, currentTime / duration));
  }, []);

  const describeTtsError = (err: unknown): string => {
    const e = err as { response?: { status?: number }; status?: number; message?: string };
    const status = e?.response?.status ?? e?.status;
    if (status === 503) return 'Voice is disabled or the TTS key is not configured on the server.';
    if (status === 401 || status === 403) return 'Not authorized to use voice — please sign in again.';
    if (status) return `Voice service error (HTTP ${status}).`;
    return e?.message ?? 'Voice service is unreachable.';
  };

  const speak = useCallback(
    (text: string) => {
      const cleaned = text?.trim();
      if (!cleaned) return;

      // Bump instance and capture our local id. Any async step that runs later
      // must verify instanceRef.current still matches myInstance before touching
      // state, otherwise it's stale.
      instanceRef.current += 1;
      const myInstance = instanceRef.current;

      // New utterance — any prior pause() intent no longer applies.
      suspendedRef.current = false;

      // Pre-start cleanup — cancel any prior audio/fetch.
      hardCleanup();
      setError(null);
      setIsSpeaking(true);

      const controller = new AbortController();
      abortRef.current = controller;

      (async () => {
        let response;
        try {
          const variant = langRef.current?.toLowerCase().startsWith('ar')
            ? resolveArabicVoiceStyle()
            : undefined;
          response = await api.post(
            '/tts/synthesize',
            { text: cleaned.slice(0, 4500), lang: langRef.current, gender: genderRef.current, variant },
            { responseType: 'blob', signal: controller.signal },
          );
        } catch (err) {
          if (instanceRef.current !== myInstance) return;
          if ((err as { name?: string }).name === 'CanceledError' ||
              (err as { name?: string }).name === 'AbortError') {
            return;
          }
          const message = describeTtsError(err);
          log.error('[walkthrough-tts] backend synthesis failed', err, { message });
          setError(message);
          setIsSpeaking(false);
          // Surface as a natural end so the walkthrough doesn't freeze on a
          // failing step — the UI can show the error via the returned state.
          onEndRef.current?.();
          return;
        }

        if (instanceRef.current !== myInstance) return;

        let url: string;
        try {
          const blob = new Blob([response.data], { type: 'audio/mpeg' });
          url = URL.createObjectURL(blob);
        } catch {
          if (instanceRef.current === myInstance) setIsSpeaking(false);
          return;
        }

        if (instanceRef.current !== myInstance) {
          URL.revokeObjectURL(url);
          return;
        }

        objectUrlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;

        const naturalEnd = () => {
          if (instanceRef.current !== myInstance) return;
          hardCleanup();
          setIsSpeaking(false);
          onEndRef.current?.();
        };

        const errorEnd = () => {
          if (instanceRef.current !== myInstance) return;
          hardCleanup();
          setIsSpeaking(false);
          // Treat audio error as a natural end — advance the walkthrough so a
          // silent step isn't a dead stop.
          onEndRef.current?.();
        };

        audio.addEventListener('ended', naturalEnd, { once: true });
        audio.addEventListener('error', errorEnd, { once: true });

        // If the caller paused before synthesis finished, hold off on play()
        // so resume() can start from position 0 when the user is ready.
        if (suspendedRef.current) {
          setIsSpeaking(false);
          return;
        }

        try {
          await audio.play();
        } catch {
          // play() rejects on pause, autoplay blocks, or MIME issues.
          // If it's because we got stopped, the instance mismatch guards us.
          // Otherwise call the error path once.
          if (instanceRef.current !== myInstance) return;
          errorEnd();
        }
      })();
    },
    [hardCleanup],
  );

  useEffect(() => {
    return () => {
      instanceRef.current += 1;
      hardCleanup();
    };
  }, [hardCleanup]);

  return { isSpeaking, isSupported, speak, pause, resume, stop, getProgress, error };
}
