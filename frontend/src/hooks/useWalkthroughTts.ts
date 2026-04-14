import { useCallback, useEffect, useRef, useState } from 'react';
import api from '@/services/api';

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
  stop: () => void;
}

/**
 * Walkthrough-specific text-to-speech with strict cancellation semantics.
 *
 * The shared useTextToSpeech hook has a queue + fallback path that can leak
 * stale audio when stop() and speak() race. This hook uses a monotonic
 * instance counter: every speak() bumps the counter and captures it in all
 * async continuations. Stale continuations become no-ops.
 *
 * Guarantees:
 * - At most one audio element is ever playing.
 * - stop() immediately pauses the current audio and aborts any in-flight fetch.
 * - onEnd only fires when the audio finishes naturally (not on stop / replace).
 * - Manual stop() never triggers the browser TTS fallback.
 */
export function useWalkthroughTts(
  options: UseWalkthroughTtsOptions = {},
): UseWalkthroughTtsReturn {
  const { lang = 'en-US', gender, onEnd } = options;

  const [isSpeaking, setIsSpeaking] = useState(false);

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
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* noop */
      }
    }
  }, []);

  const stop = useCallback(() => {
    instanceRef.current += 1;
    hardCleanup();
    setIsSpeaking(false);
  }, [hardCleanup]);

  const fallbackSpeak = useCallback((text: string, myInstance: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (instanceRef.current === myInstance) {
        setIsSpeaking(false);
        onEndRef.current?.();
      }
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langRef.current;
    utterance.rate = 0.95;
    utterance.onend = () => {
      if (instanceRef.current !== myInstance) return;
      setIsSpeaking(false);
      onEndRef.current?.();
    };
    utterance.onerror = () => {
      if (instanceRef.current !== myInstance) return;
      setIsSpeaking(false);
      onEndRef.current?.();
    };
    window.speechSynthesis.speak(utterance);
  }, []);

  const speak = useCallback(
    (text: string) => {
      const cleaned = text?.trim();
      if (!cleaned) return;

      // Bump instance and capture our local id. Any async step that runs later
      // must verify instanceRef.current still matches myInstance before touching
      // state, otherwise it's stale.
      instanceRef.current += 1;
      const myInstance = instanceRef.current;

      // Pre-start cleanup — cancel any prior audio/fetch.
      hardCleanup();
      setIsSpeaking(true);

      const controller = new AbortController();
      abortRef.current = controller;

      (async () => {
        let response;
        try {
          response = await api.post(
            '/tts/synthesize',
            { text: cleaned.slice(0, 4500), lang: langRef.current, gender: genderRef.current },
            { responseType: 'blob', signal: controller.signal },
          );
        } catch (err) {
          if (instanceRef.current !== myInstance) return;
          if ((err as { name?: string }).name === 'CanceledError' ||
              (err as { name?: string }).name === 'AbortError') {
            return;
          }
          // Backend failed. Try browser fallback.
          fallbackSpeak(cleaned, myInstance);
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
    [hardCleanup, fallbackSpeak],
  );

  useEffect(() => {
    return () => {
      instanceRef.current += 1;
      hardCleanup();
    };
  }, [hardCleanup]);

  return { isSpeaking, isSupported, speak, stop };
}
