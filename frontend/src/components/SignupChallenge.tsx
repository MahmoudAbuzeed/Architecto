import { useEffect, useRef, useState } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import api from '@/services/api';

/**
 * Self-hosted proof-of-work signup challenge (no third-party service). Fetches a
 * server-issued challenge and brute-forces the hidden number whose SHA-256 matches
 * it — cheap for one real user, expensive for a bot doing it thousands of times.
 * Renders nothing when PoW is disabled server-side, so it's a transparent no-op
 * until you set SIGNUP_POW_HMAC_SECRET + enable the `signup_pow` flag.
 */
type Challenge = {
  algorithm: 'SHA-256';
  challenge: string;
  salt: string;
  maxnumber: number;
  signature: string;
};

async function sha256Hex(msg: string): Promise<string> {
  const buf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(msg),
  );
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// Re-solve before the server's 2-minute challenge expiry so a slow form fill
// still submits with a fresh, valid solution.
const REFRESH_MS = 90 * 1000;

export function SignupChallenge({
  onSolved,
  onActiveChange,
}: {
  onSolved: (solution: string) => void;
  onActiveChange?: (active: boolean) => void;
}) {
  const [status, setStatus] = useState<
    'off' | 'solving' | 'done' | 'error'
  >('off');
  const onSolvedRef = useRef(onSolved);
  onSolvedRef.current = onSolved;
  const onActiveRef = useRef(onActiveChange);
  onActiveRef.current = onActiveChange;

  useEffect(() => {
    let cancelled = false;

    const solveOnce = async () => {
      try {
        const { data } = await api.get<
          { enabled: false } | { enabled: true; challenge: Challenge }
        >('/auth/pow/challenge');
        if (cancelled) return;
        if (!data.enabled) {
          setStatus('off');
          onActiveRef.current?.(false);
          return;
        }
        onActiveRef.current?.(true);
        setStatus('solving');
        onSolvedRef.current('');

        const c = data.challenge;
        let solution = -1;
        for (let n = 0; n <= c.maxnumber; n++) {
          if ((await sha256Hex(c.salt + n)) === c.challenge) {
            solution = n;
            break;
          }
          if (cancelled) return;
        }
        if (cancelled) return;
        if (solution < 0) {
          setStatus('error');
          return;
        }
        const payload = btoa(
          JSON.stringify({
            algorithm: c.algorithm,
            challenge: c.challenge,
            number: solution,
            salt: c.salt,
            signature: c.signature,
          }),
        );
        onSolvedRef.current(payload);
        setStatus('done');
      } catch {
        if (!cancelled) setStatus('error');
      }
    };

    void solveOnce();
    const interval = setInterval(() => void solveOnce(), REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  if (status === 'off') return null;

  return (
    <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
      {status === 'solving' && (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Verifying you&apos;re human…
        </>
      )}
      {status === 'done' && (
        <>
          <ShieldCheck className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
          Verified
        </>
      )}
      {status === 'error' && (
        <span className="text-destructive">
          Verification failed — please reload and try again.
        </span>
      )}
    </div>
  );
}
