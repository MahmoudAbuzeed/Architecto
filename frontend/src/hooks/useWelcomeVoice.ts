import { useCallback, useEffect, useRef, useState } from 'react';
import api from '@/services/api';
import { toSpeechLocale, isVoiceEnabledForLang } from '@/lib/languages';
import { log } from '@/lib/log';

/**
 * Plays a single welcome-modal fun fact via the premium backend voice
 * (/tts/welcome). Unlike the gated chat "Listen", this endpoint is open to all
 * users — it's a taste/advertisement of the paid voice. Deliberately minimal
 * (one utterance, no queue): just play / stop with a speaking flag. Any failure
 * (503 when voice is off, network) degrades silently and flips `failed` so the
 * UI can hide the control.
 */

/**
 * Map the browser/OS language to a backend voice locale (e.g. "en-US", "ar-EG").
 * Falls back to English when the detected language isn't voice-enabled (e.g.
 * Arabic) so the teaser still showcases the premium voice in a language we ship.
 */
export function browserSpeechLocale(): string {
  const lang =
    (typeof navigator !== 'undefined' && (navigator.language || navigator.languages?.[0])) || 'en';
  const primary = lang.toLowerCase().split('-')[0];
  return isVoiceEnabledForLang(primary) ? toSpeechLocale(primary) : 'en-US';
}

export function useWelcomeVoice() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [failed, setFailed] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      if (audio.src) URL.revokeObjectURL(audio.src);
      audioRef.current = null;
    }
    setIsSpeaking(false);
  }, []);

  const play = useCallback(
    async (factId: string) => {
      stop();
      setIsSpeaking(true);
      try {
        const response = await api.post(
          '/tts/welcome',
          { factId, lang: browserSpeechLocale() },
          { responseType: 'blob' },
        );
        const url = URL.createObjectURL(new Blob([response.data], { type: 'audio/mpeg' }));
        const audio = new Audio(url);
        audioRef.current = audio;
        const cleanup = () => {
          URL.revokeObjectURL(url);
          if (audioRef.current === audio) audioRef.current = null;
          setIsSpeaking(false);
        };
        audio.addEventListener('ended', cleanup, { once: true });
        audio.addEventListener('error', cleanup, { once: true });
        await audio.play();
      } catch (err) {
        log.warn('[welcome-voice] playback failed', {
          err: err instanceof Error ? err.message : String(err),
        });
        setFailed(true);
        setIsSpeaking(false);
      }
    },
    [stop],
  );

  useEffect(() => stop, [stop]);

  return { isSpeaking, failed, play, stop };
}
