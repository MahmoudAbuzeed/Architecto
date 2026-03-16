import { useState, useRef, useCallback, useEffect } from 'react';
import api from '@/services/api';

interface UseTextToSpeechOptions {
  lang?: string;
  gender?: 'male' | 'female';
  rate?: number;
  pitch?: number;
}

interface UseTextToSpeechReturn {
  isSpeaking: boolean;
  isSupported: boolean;
  speak: (text: string) => void;
  stop: () => void;
}

/** Strip markdown/code/stickers so TTS reads clean natural text. */
function stripForTTS(text: string): string {
  return text
    // Remove code blocks
    .replace(/```[\s\S]*?```/g, '')
    // Remove inline code
    .replace(/`([^`]+)`/g, '$1')
    // Remove sticker markers [sticker:xxx]
    .replace(/\[sticker:\w+\]/g, '')
    // Remove standalone emojis (keep emojis inside words/sentences)
    .replace(/^\p{Emoji_Presentation}+\s*/gmu, '')
    .replace(/\s+\p{Emoji_Presentation}+\s*$/gmu, '')
    // Remove markdown images
    .replace(/!\[.*?\]\(.*?\)/g, '')
    // Remove markdown links, keep text
    .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')
    // Remove bold/italic markers
    .replace(/\*{1,3}(.*?)\*{1,3}/g, '$1')
    .replace(/_{1,3}(.*?)_{1,3}/g, '$1')
    // Remove heading markers
    .replace(/^#{1,6}\s+/gm, '')
    // Remove horizontal rules
    .replace(/^[-*_]{3,}\s*$/gm, '')
    // Remove HTML tags
    .replace(/<[^>]+>/g, '')
    // Remove bullet markers
    .replace(/^[\s]*[-*+]\s+/gm, '')
    // Remove numbered list markers
    .replace(/^[\s]*\d+\.\s+/gm, '')
    // Collapse whitespace
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ── Backend TTS (Edge Neural Voices) ────────────────────────────────────────

async function speakWithBackend(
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

  // Clean up object URL when done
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

function speakWithBrowser(
  text: string,
  lang: string,
  rate: number,
  pitch: number,
  onStart: () => void,
  onEnd: () => void,
): SpeechSynthesisUtterance {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = rate;
  utterance.pitch = pitch;

  const voices = window.speechSynthesis.getVoices();
  const bestVoice = findBestVoice(voices, lang);
  if (bestVoice) utterance.voice = bestVoice;

  utterance.onstart = onStart;
  utterance.onend = onEnd;
  utterance.onerror = onEnd;

  window.speechSynthesis.speak(utterance);
  return utterance;
}

// ── Hook ────────────────────────────────────────────────────────────────────

export function useTextToSpeech(options: UseTextToSpeechOptions = {}): UseTextToSpeechReturn {
  const { lang = 'en-US', gender, rate = 0.95, pitch = 1 } = options;
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const isSupported = typeof window !== 'undefined' &&
    ('speechSynthesis' in window || true); // Always supported — we have backend fallback

  // Ensure browser voices are loaded
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices(); // Trigger loading
    }
  }, []);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    utteranceRef.current = null;
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(async (text: string) => {
    // Stop any ongoing speech
    stop();

    const cleanText = stripForTTS(text);
    if (!cleanText) return;

    // Truncate to backend limit (5000 chars)
    const truncated = cleanText.length > 4500
      ? cleanText.slice(0, 4500) + '...'
      : cleanText;

    setIsSpeaking(true);

    try {
      // Try backend (Edge Neural TTS) first
      const audio = await speakWithBackend(truncated, lang, gender);
      audioRef.current = audio;

      audio.addEventListener('ended', () => {
        setIsSpeaking(false);
        audioRef.current = null;
      }, { once: true });

      audio.addEventListener('error', () => {
        setIsSpeaking(false);
        audioRef.current = null;
      }, { once: true });

      await audio.play();
    } catch (err) {
      // Fallback to browser TTS
      console.warn('[TTS] Backend failed, falling back to browser TTS:', err);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        utteranceRef.current = speakWithBrowser(
          truncated,
          lang,
          rate,
          pitch,
          () => setIsSpeaking(true),
          () => { setIsSpeaking(false); utteranceRef.current = null; },
        );
      } else {
        setIsSpeaking(false);
      }
    }
  }, [lang, gender, rate, pitch, stop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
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
