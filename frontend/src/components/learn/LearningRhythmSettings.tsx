import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, BellOff, Check, Clock, Loader2 } from 'lucide-react';
import {
  learnScheduleService,
  type NotificationPrefs,
} from '@/services/learn-schedule.service';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { log } from '@/lib/log';

function detectTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

function listTimezones(): string[] {
  try {
    const fn = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] })
      .supportedValuesOf;
    if (typeof fn === 'function') return fn('timeZone');
  } catch {
    /* ignore */
  }
  // Fallback — a short, sane list. Users can type their own.
  return [
    'UTC',
    'America/New_York',
    'America/Chicago',
    'America/Los_Angeles',
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
    'Africa/Cairo',
    'Asia/Dubai',
    'Asia/Kolkata',
    'Asia/Singapore',
    'Asia/Tokyo',
    'Australia/Sydney',
  ];
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
function hourLabel(h: number): string {
  const period = h >= 12 ? 'PM' : 'AM';
  const display = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${display}${period}`;
}

export function LearningRhythmSettings() {
  const [prefs, setPrefs] = useState<NotificationPrefs | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [tzQuery, setTzQuery] = useState('');
  const [tzOpen, setTzOpen] = useState(false);
  const tzInputRef = useRef<HTMLInputElement>(null);

  const timezones = useMemo(listTimezones, []);
  const tzMatches = useMemo(() => {
    const q = tzQuery.toLowerCase();
    if (!q) return timezones.slice(0, 12);
    return timezones.filter((t) => t.toLowerCase().includes(q)).slice(0, 12);
  }, [timezones, tzQuery]);

  useEffect(() => {
    (async () => {
      try {
        const p = await learnScheduleService.getPrefs();
        // First-load: if user still has 'UTC' and the browser reports another zone,
        // suggest the detected zone inline but don't save until they confirm.
        setPrefs(p);
        if (p.timezone === 'UTC') {
          const detected = detectTimezone();
          if (detected && detected !== 'UTC') {
            setTzQuery(detected);
          }
        }
      } catch {
        setPrefs({
          timezone: detectTimezone(),
          reminderHour: 9,
          learningRemindersEnabled: true,
        });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const save = useCallback(
    async (patch: Partial<NotificationPrefs>) => {
      if (!prefs) return;
      setSaving(true);
      const optimistic = { ...prefs, ...patch };
      setPrefs(optimistic);
      try {
        const updated = await learnScheduleService.updatePrefs(patch);
        setPrefs(updated);
        setSavedFlash(true);
        setTimeout(() => setSavedFlash(false), 1400);
      } catch (err) {
        log.error('Save prefs failed', err);
        // Revert on error
        setPrefs(prefs);
      } finally {
        setSaving(false);
      }
    },
    [prefs],
  );

  if (loading || !prefs) {
    return (
      <Card>
        <CardContent className="py-10 flex items-center justify-center">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const enabled = prefs.learningRemindersEnabled;

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-sm">
            🔥
          </span>
          Your learning rhythm
        </CardTitle>
        <CardDescription>
          We’ll nudge you when a topic or review is waiting — only on days you have something planned.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Big toggle */}
        <button
          onClick={() => save({ learningRemindersEnabled: !enabled })}
          disabled={saving}
          className={`relative w-full rounded-2xl border-2 p-4 text-left transition-all ${
            enabled
              ? 'border-indigo-300 bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-950 dark:to-violet-950 dark:border-indigo-700'
              : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: enabled ? 0 : -12, scale: enabled ? 1 : 0.9 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                enabled
                  ? 'bg-gradient-to-br from-indigo-500 to-violet-500 text-white'
                  : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400'
              }`}
            >
              {enabled ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
            </motion.div>
            <div className="flex-1">
              <p className="font-semibold">
                {enabled ? 'Send me a nudge when my streak needs me' : 'Reminders are off'}
              </p>
              <p className="text-xs text-muted-foreground">
                {enabled
                  ? 'One friendly email on days you have a review or scheduled topic.'
                  : 'You won’t get any learning reminders.'}
              </p>
            </div>
            <div
              className={`h-6 w-11 rounded-full transition-colors ${
                enabled ? 'bg-indigo-500' : 'bg-zinc-300 dark:bg-zinc-700'
              } relative`}
            >
              <motion.div
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ${
                  enabled ? 'left-[22px]' : 'left-0.5'
                }`}
              />
            </div>
          </div>
        </button>

        {/* Timezone */}
        <div className={`space-y-1.5 transition-opacity ${enabled ? '' : 'opacity-50 pointer-events-none'}`}>
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Timezone
          </label>
          <div className="relative">
            <input
              ref={tzInputRef}
              value={tzOpen ? tzQuery : prefs.timezone}
              onFocus={() => {
                setTzQuery('');
                setTzOpen(true);
              }}
              onBlur={() => setTimeout(() => setTzOpen(false), 120)}
              onChange={(e) => setTzQuery(e.target.value)}
              placeholder="Start typing…"
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <AnimatePresence>
              {tzOpen && tzMatches.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="absolute z-10 mt-1 w-full max-h-60 overflow-y-auto rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-lg"
                >
                  {tzMatches.map((tz) => (
                    <button
                      key={tz}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        save({ timezone: tz });
                        setTzOpen(false);
                        setTzQuery('');
                      }}
                      className="block w-full text-left px-3 py-1.5 text-sm hover:bg-indigo-50 dark:hover:bg-indigo-950"
                    >
                      {tz}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {prefs.timezone === 'UTC' && detectTimezone() !== 'UTC' && (
            <p className="text-xs text-muted-foreground">
              We detected <button onClick={() => save({ timezone: detectTimezone() })} className="font-semibold text-indigo-600 dark:text-indigo-300 hover:underline">{detectTimezone()}</button> — tap to set.
            </p>
          )}
        </div>

        {/* Hour picker */}
        <div className={`space-y-1.5 transition-opacity ${enabled ? '' : 'opacity-50 pointer-events-none'}`}>
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Reminder time
          </label>
          <div className="flex gap-1.5 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-thin">
            {HOURS.filter((h) => h >= 5 && h <= 23).map((h) => {
              const active = h === prefs.reminderHour;
              return (
                <motion.button
                  key={h}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => save({ reminderHour: h })}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold tabular-nums transition-all ${
                    active
                      ? 'bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-md'
                      : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                  }`}
                >
                  {hourLabel(h)}
                </motion.button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" />
            You’ll hear from us around <strong className="font-semibold text-foreground mx-1">{hourLabel(prefs.reminderHour)}</strong> on learning days.
          </p>
        </div>

        {/* Live preview */}
        {enabled && (
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br from-white via-zinc-50 to-white dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-950 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-2">Preview</p>
            <div className="flex items-start gap-3">
              <span className="text-2xl shrink-0">📚</span>
              <div>
                <p className="text-sm font-bold">Ready for today’s session?</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  3 scheduled lessons · 2 reviews due · {hourLabel(prefs.reminderHour)} in {prefs.timezone}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Save indicator */}
        <div className="h-5 flex items-center gap-1.5 text-xs">
          {saving && (
            <>
              <Loader2 className="h-3 w-3 animate-spin" />
              <span className="text-muted-foreground">Saving…</span>
            </>
          )}
          {savedFlash && !saving && (
            <motion.span
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1 text-emerald-600"
            >
              <Check className="h-3 w-3" /> Saved
            </motion.span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
