import { useState, useRef, useCallback, useEffect } from 'react';

interface UseSpeechToTextOptions {
  lang?: string;
  continuous?: boolean;
  interimResults?: boolean;
}

interface UseSpeechToTextReturn {
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  isSupported: boolean;
  /** Human-readable message when the browser refuses to start or aborts dictation. Null while healthy. */
  error: string | null;
  start: () => void;
  stop: () => void;
  toggle: () => void;
  /** Dismiss the current error without changing recording state. */
  clearError: () => void;
}

// The Web Speech API error codes are short strings — translate the ones users
// can actually act on. `no-speech` / `aborted` are normal lifecycle events and
// should stay silent.
function describeSpeechError(code: string): string | null {
  switch (code) {
    case 'no-speech':
    case 'aborted':
      return null;
    case 'audio-capture':
      return 'No microphone detected. Plug one in or check your system audio settings.';
    case 'network':
      return 'Speech recognition needs an internet connection.';
    case 'language-not-supported':
      return 'This language is not supported for speech recognition in your browser.';
    default:
      return `Speech recognition failed (${code}).`;
  }
}

// `not-allowed` doesn't always mean the user denied the site permission — it
// also fires when the OS, the browser itself, or a Permissions-Policy header
// blocks the mic. Check the actual permission state so the advice we give
// matches the layer that's blocking.
async function describeMicBlocked(): Promise<string> {
  try {
    const status = await navigator.permissions.query({
      name: 'microphone' as PermissionName,
    });
    if (status.state === 'granted') {
      return 'Microphone access is allowed for this site, but the browser still blocked it. Reload the page and try again — if it persists, allow microphone access for your browser in your operating system settings.';
    }
    if (status.state === 'prompt') {
      return 'Microphone permission was dismissed. Click the mic again and choose "Allow" when the browser asks.';
    }
  } catch {
    // Permissions API unavailable (or "microphone" not queryable) — fall through.
  }
  return 'Microphone blocked. Click the lock icon in the address bar and allow microphone access, then try again.';
}

export function useSpeechToText(options: UseSpeechToTextOptions = {}): UseSpeechToTextReturn {
  const { lang = 'en-US', continuous = true, interimResults = true } = options;
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const isSupported = typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const clearError = useCallback(() => setError(null), []);

  const start = useCallback(() => {
    if (!isSupported) {
      setError('Speech recognition is not supported in this browser. Try Chrome.');
      return;
    }
    setError(null);

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = lang;
    recognition.continuous = continuous;
    recognition.interimResults = interimResults;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let final = '';
      let interim = '';

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }

      setTranscript(final);
      setInterimTranscript(interim);
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        void describeMicBlocked().then(setError);
      } else {
        const message = describeSpeechError(event.error);
        if (message) setError(message);
      }
      if (event.error !== 'no-speech') {
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript('');
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
    setTranscript('');
    setInterimTranscript('');
  }, [isSupported, lang, continuous, interimResults]);

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimTranscript('');
  }, []);

  const toggle = useCallback(() => {
    if (isListening) {
      stop();
    } else {
      start();
    }
  }, [isListening, start, stop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    };
  }, []);

  return { isListening, transcript, interimTranscript, isSupported, error, start, stop, toggle, clearError };
}
