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
  // Chrome does not apply a permission changed via the site-info popup to the
  // already-loaded page — it takes effect only after a reload. Telling the user
  // to "try again" here is what traps them: re-clicking the mic keeps failing
  // because getUserMedia/permissions.query still report the old denied state.
  return 'Microphone blocked. Click the lock icon in the address bar, set Microphone to "Allow", then reload the page.';
}

// `webkitSpeechRecognition` reports `not-allowed` unreliably — it fires even
// when the mic is granted, most often when recognition is started
// programmatically (e.g. voice mode auto-starting the mic after the AI speaks).
// getUserMedia is the authoritative permission gate: it uses the exact same
// origin permission the browser shows, prompts correctly on first use, and
// gives precise DOMException names. Gating recognition on it is what stops the
// app claiming "blocked" while the browser shows the mic as allowed.
async function ensureMicPermission(): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!navigator.mediaDevices?.getUserMedia) {
    // Can't pre-flight — let the Speech API try and report via onerror.
    return { ok: true };
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // We only needed the grant; release the device immediately so the Speech
    // API owns the mic (and its recording indicator) cleanly.
    stream.getTracks().forEach((track) => track.stop());
    return { ok: true };
  } catch (err) {
    const name = (err as DOMException)?.name;
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return { ok: false, message: 'No microphone detected. Plug one in or check your system audio settings.' };
    }
    if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError') {
      return { ok: false, message: await describeMicBlocked() };
    }
    return { ok: false, message: 'Could not access the microphone. Check your browser and system audio settings.' };
  }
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

  const start = useCallback(async () => {
    if (!isSupported) {
      setError('Speech recognition is not supported in this browser. Try Chrome.');
      return;
    }
    setError(null);

    // Verify/obtain mic access before touching the Speech API — see
    // ensureMicPermission. If this is denied we surface an accurate message
    // instead of the Speech API's flaky (and often wrong) not-allowed.
    const permission = await ensureMicPermission();
    if (!permission.ok) {
      setError(permission.message);
      setIsListening(false);
      return;
    }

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
    try {
      recognition.start();
    } catch {
      // start() throws InvalidStateError if a previous recognition is still
      // winding down. The mic is granted (we just checked), so treat this as a
      // benign no-op rather than surfacing a "blocked" error.
      return;
    }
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

  // Clear a stale "blocked" error the instant the user grants the mic (e.g. via
  // the address-bar lock icon) so they don't have to reload to dismiss it.
  useEffect(() => {
    if (!navigator.permissions?.query) return;
    let status: PermissionStatus | null = null;
    let cancelled = false;
    navigator.permissions
      .query({ name: 'microphone' as PermissionName })
      .then((s) => {
        if (cancelled) return;
        status = s;
        s.onchange = () => {
          if (s.state === 'granted') setError(null);
        };
      })
      .catch(() => {
        // Permissions API unavailable / "microphone" not queryable — ignore.
      });
    return () => {
      cancelled = true;
      if (status) status.onchange = null;
    };
  }, []);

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
