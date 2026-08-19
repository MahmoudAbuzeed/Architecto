import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useJuice } from '@/hooks/useJuice';
import { cn } from '@/lib/utils';

export type OtpStatus = 'idle' | 'error' | 'success';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  /** Fires once when the last digit is entered (typed or pasted). */
  onComplete?: (value: string) => void;
  length?: number;
  disabled?: boolean;
  status?: OtpStatus;
  autoFocus?: boolean;
  id?: string;
}

/**
 * Segmented one-time-code input. A single invisible native input sits over the
 * rendered cells so paste, backspace, and email/SMS code autofill
 * (autoComplete="one-time-code") all work exactly like a normal field.
 */
export function OtpInput({
  value,
  onChange,
  onComplete,
  length = 6,
  disabled = false,
  status = 'idle',
  autoFocus = false,
  id = 'otp',
}: OtpInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const juice = useJuice();

  const handleChange = (raw: string) => {
    const next = raw.replace(/\D/g, '').slice(0, length);
    if (next === value) return;
    onChange(next);
    if (next.length === length) onComplete?.(next);
  };

  // Keep the caret pinned to the end so the cells always mirror the real value
  const pinCaret = useCallback(() => {
    const el = inputRef.current;
    if (el) el.setSelectionRange(el.value.length, el.value.length);
  }, []);

  return (
    <motion.div
      className="relative"
      animate={status === 'error' ? juice.shake : { x: 0 }}
      transition={juice.shakeTransition}
    >
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="one-time-code"
        aria-label={`${length}-digit verification code`}
        maxLength={length}
        value={value}
        disabled={disabled}
        autoFocus={autoFocus}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={() => {
          setFocused(true);
          pinCaret();
        }}
        onBlur={() => setFocused(false)}
        onSelect={pinCaret}
        className="absolute inset-0 z-10 h-full w-full opacity-0 text-base"
      />
      <div className="flex items-center justify-center gap-2" aria-hidden="true">
        {Array.from({ length }).map((_, i) => {
          const char = value[i] ?? '';
          const showCaret = focused && !disabled && !char && i === value.length;
          return (
            <div key={i} className="flex items-center gap-2">
              {/* wider gap between the two halves, mirroring how codes read */}
              {length % 2 === 0 && i === length / 2 && <div className="w-1" />}
              <motion.div
                animate={
                  status === 'success' && !juice.reduced ? { scale: [1, 1.08, 1] } : { scale: 1 }
                }
                transition={{ delay: i * 0.05, duration: 0.3 }}
                className={cn(
                  'flex h-12 w-10 items-center justify-center rounded-lg border-2 bg-background font-mono text-xl font-semibold transition-colors sm:h-14 sm:w-11 sm:text-2xl',
                  status === 'error'
                    ? 'border-destructive/70 text-destructive'
                    : status === 'success'
                      ? 'border-emerald-500 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400'
                      : showCaret
                        ? 'border-primary ring-2 ring-primary/20'
                        : char
                          ? 'border-primary/50'
                          : 'border-input',
                )}
              >
                {char ? (
                  <motion.span
                    initial={juice.reduced ? false : { scale: 0.6, opacity: 0.4 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.15 }}
                  >
                    {char}
                  </motion.span>
                ) : showCaret ? (
                  <div className={cn('h-6 w-px bg-primary', !juice.reduced && 'animate-pulse')} />
                ) : null}
              </motion.div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
