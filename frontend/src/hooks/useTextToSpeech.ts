import { useState, useRef, useCallback, useEffect } from 'react';
import api from '@/services/api';

interface UseTextToSpeechOptions {
  lang?: string;
  gender?: 'male' | 'female';
  rate?: number;
  pitch?: number;
  onQueueEmpty?: () => void;
}

interface UseTextToSpeechReturn {
  isSpeaking: boolean;
  isSupported: boolean;
  speak: (text: string) => void;
  stop: () => void;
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

async function fetchAudioFromBackend(
  text: string,
  lang: string,
  gender?: 'male' | 'female',
): Promise<HTMLAudioElement> {
  const response = await api.post('/tts/synthesize', { text, lang, gender }, {
    responseType: 'blob',
  });
  const blob = new Blob([response.data], { type: 'audio/mpeg' });
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  audio.addEventListener('ended', () => URL.revokeObjectURL(url), { once: true });
  audio.addEventListener('error', () => URL.revokeObjectURL(url), { once: true });
  return audio;
}

// ── Browser TTS fallback ────────────────────────────────────────────────────

const PREMIUM_VOICE_KEYWORDS = [
  'natural', 'neural', 'premium', 'enhanced', 'online', 'wavenet', 'siri',
];

function scoreVoice(voice: SpeechSynthesisVoice, targetLang: string): number {
  const name = voice.name.toLowerCase();
  const langPrefix = targetLang.split('-')[0];
  let score = 0;
  if (voice.lang === targetLang) score += 10;
  else if (voice.lang.split('-')[0] === langPrefix) score += 5;
  else return 0;
  for (const kw of PREMIUM_VOICE_KEYWORDS) {
    if (name.includes(kw)) { score += 20; break; }
  }
  if (voice.name.startsWith('Google')) score += 15;
  if (!voice.localService) score += 10;
  return score;
}

function findBestVoice(voices: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice | null {
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = 0;
  for (const voice of voices) {
    const s = scoreVoice(voice, lang);
    if (s > bestScore) { bestScore = s; best = voice; }
  }
  return best;
}

// ── Hook with audio queue for streaming support ─────────────────────────────

export function useTextToSpeech(options: UseTextToSpeechOptions = {}): UseTextToSpeechReturn {
  const { lang = 'en-US', gender, rate = 0.95, pitch = 1, onQueueEmpty } = options;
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
  const queueRef = useRef<string[]>([]);
  const playingRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stoppedRef = useRef(false);

  const isSupported = typeof window !== 'undefined';
  const playNextRef = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const playNext = useCallback(async () => {
    if (playingRef.current || stoppedRef.current) return;

    const text = queueRef.current.shift();
    if (!text) {
      setIsSpeaking(false);
      onQueueEmptyRef.current?.();
      return;
    }

    playingRef.current = true;
    setIsSpeaking(true);

    const truncated = text.length > 4500 ? text.slice(0, 4500) + '...' : text;

    try {
      const audio = await fetchAudioFromBackend(truncated, langRef.current, genderRef.current);
      if (stoppedRef.current) {
        URL.revokeObjectURL(audio.src);
        playingRef.current = false;
        return;
      }
      audioRef.current = audio;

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
    } catch {
      // Fallback to browser TTS
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && !stoppedRef.current) {
        await new Promise<void>((resolve) => {
          const utterance = new SpeechSynthesisUtterance(truncated);
          utterance.lang = langRef.current;
          utterance.rate = rate;
          utterance.pitch = pitch;
          const voices = window.speechSynthesis.getVoices();
          const best = findBestVoice(voices, langRef.current);
          if (best) utterance.voice = best;
          utterance.onend = () => resolve();
          utterance.onerror = () => resolve();
          window.speechSynthesis.speak(utterance);
        });
      }

      audioRef.current = null;
      playingRef.current = false;

      if (!stoppedRef.current) {
        void playNextRef.current();
      }
    }
  }, [rate, pitch]);

  // eslint-disable-next-line react-hooks/refs
  playNextRef.current = playNext;

  const speak = useCallback((text: string) => {
    const cleanText = stripForTTS(text);
    if (!cleanText || cleanText.length < 3) return;

    stoppedRef.current = false;
    queueRef.current.push(cleanText);
    setIsSpeaking(true);

    // Start processing queue if not already playing
    if (!playingRef.current) {
      playNext();
    }
  }, [playNext]);

  const stop = useCallback(() => {
    stoppedRef.current = true;
    queueRef.current = [];
    playingRef.current = false;

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stoppedRef.current = true;
      queueRef.current = [];
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return { isSpeaking, isSupported, speak, stop };
}
