import { useState, useRef, useCallback, useEffect } from 'react';

interface UseTextToSpeechOptions {
  lang?: string;
  rate?: number;
  pitch?: number;
}

interface UseTextToSpeechReturn {
  isSpeaking: boolean;
  isSupported: boolean;
  speak: (text: string) => void;
  stop: () => void;
}

/** Strip markdown/code syntax so TTS reads clean text. */
function stripMarkdown(text: string): string {
  return text
    // Remove code blocks entirely (they sound terrible spoken)
    .replace(/```[\s\S]*?```/g, '')
    // Remove inline code
    .replace(/`([^`]+)`/g, '$1')
    // Remove markdown images
    .replace(/!\[.*?\]\(.*?\)/g, '')
    // Remove markdown links, keep text
    .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')
    // Remove bold/italic markers
    .replace(/\*{1,3}(.*?)\*{1,3}/g, '$1')
    .replace(/_{1,3}(.*?)_{1,3}/g, '$1')
    // Remove headings markers
    .replace(/^#{1,6}\s+/gm, '')
    // Remove sticker markers
    .replace(/\[sticker:\w+\]/g, '')
    // Remove horizontal rules
    .replace(/^[-*_]{3,}\s*$/gm, '')
    // Remove HTML tags
    .replace(/<[^>]+>/g, '')
    // Remove bullet markers
    .replace(/^[\s]*[-*+]\s+/gm, '')
    // Remove numbered list markers
    .replace(/^[\s]*\d+\.\s+/gm, '')
    // Collapse multiple newlines
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Keywords that indicate a high-quality neural/premium voice.
 * Browsers expose these voices alongside robotic ones — we want to pick
 * the natural-sounding ones first.
 *
 * - Chrome:  "Google" voices (e.g. "Google US English")
 * - Edge:    "Microsoft ... Online (Natural)" voices
 * - macOS:   "Premium" / "Enhanced" voices (Siri-based)
 * - iOS:     Siri voices
 */
const PREMIUM_VOICE_KEYWORDS = [
  'natural',
  'neural',
  'premium',
  'enhanced',
  'online',   // Edge neural voices include "Online" in name
  'wavenet',
  'siri',
];

const GOOGLE_VOICE_PREFIX = 'Google';

/**
 * Score a voice for quality. Higher = better.
 * Neural/premium voices score highest, then Google voices, then others.
 */
function scoreVoice(voice: SpeechSynthesisVoice, targetLang: string): number {
  const name = voice.name.toLowerCase();
  const langPrefix = targetLang.split('-')[0];
  let score = 0;

  // Exact language match (e.g. "ar-EG" matches "ar-EG")
  if (voice.lang === targetLang) score += 10;
  // Same language family (e.g. "ar-EG" matches "ar-SA")
  else if (voice.lang.split('-')[0] === langPrefix) score += 5;
  // No language match at all
  else return 0;

  // Premium/neural voice keywords
  for (const kw of PREMIUM_VOICE_KEYWORDS) {
    if (name.includes(kw)) {
      score += 20;
      break;
    }
  }

  // Google voices (Chrome) are high quality
  if (voice.name.startsWith(GOOGLE_VOICE_PREFIX)) {
    score += 15;
  }

  // Remote (server-side) voices are generally higher quality than local ones
  if (!voice.localService) {
    score += 10;
  }

  return score;
}

/**
 * Find the best available voice for a given language.
 * Prioritizes neural/premium > Google > remote > local voices.
 */
function findBestVoice(voices: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice | null {
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = 0;

  for (const voice of voices) {
    const s = scoreVoice(voice, lang);
    if (s > bestScore) {
      bestScore = s;
      best = voice;
    }
  }

  return best;
}

export function useTextToSpeech(options: UseTextToSpeechOptions = {}): UseTextToSpeechReturn {
  const { lang = 'en-US', rate = 0.95, pitch = 1 } = options;
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const [voicesLoaded, setVoicesLoaded] = useState(false);

  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  // Voices load asynchronously in most browsers — listen for the event
  useEffect(() => {
    if (!isSupported) return;

    const handleVoicesChanged = () => setVoicesLoaded(true);

    // Some browsers fire the event, others have voices ready immediately
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      setVoicesLoaded(true);
    }
    window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
    };
  }, [isSupported]);

  const stop = useCallback(() => {
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    utteranceRef.current = null;
  }, [isSupported]);

  const speak = useCallback((text: string) => {
    if (!isSupported) return;

    // Stop any ongoing speech first
    window.speechSynthesis.cancel();

    const cleanText = stripMarkdown(text);
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = pitch;

    // Pick the best quality voice for this language
    const voices = window.speechSynthesis.getVoices();
    const bestVoice = findBestVoice(voices, lang);
    if (bestVoice) {
      utterance.voice = bestVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      utteranceRef.current = null;
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      utteranceRef.current = null;
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [isSupported, lang, rate, pitch, voicesLoaded]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  return { isSpeaking, isSupported, speak, stop };
}
