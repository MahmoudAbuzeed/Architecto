import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, BellOff, BellRing } from 'lucide-react';
import { Button } from '@/components/ui/button';
import api from '@/services/api';
import { SEO } from '@/components/SEO';

type State =
  | { status: 'loading' }
  | { status: 'ok' }
  | { status: 'error'; message: string }
  | { status: 'reenabled' };

export function UnsubscribePage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [state, setState] = useState<State>(() =>
    token
      ? { status: 'loading' }
      : {
          status: 'error',
          message:
            'This unsubscribe link is missing its token. Please click the link directly from your email, or manage notification preferences from your profile.',
        },
  );

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        await api.get(`/unsubscribe?token=${encodeURIComponent(token)}`);
        setState({ status: 'ok' });
      } catch (err) {
        const msg =
          (err as { response?: { data?: { message?: string } } }).response?.data?.message ??
          'Could not unsubscribe.';
        setState({ status: 'error', message: msg });
      }
    })();
  }, [token]);

  const reEnable = async () => {
    try {
      await api.patch('/users/me/notification-prefs', {
        learningRemindersEnabled: true,
        reminderHour: 8,
      });
      setState({ status: 'reenabled' });
    } catch {
      /* if the user is logged out, just link to profile */
      window.location.href = '/profile';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-zinc-50 to-white dark:from-zinc-950 dark:to-zinc-900">
      <SEO
        title="Unsubscribe"
        description="Manage your Architecto email and notification preferences."
        path="/unsubscribe"
      />
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 shadow-lg text-center"
      >
        {state.status === 'loading' && (
          <div className="flex flex-col items-center gap-3 py-6">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Updating your preferences…</p>
          </div>
        )}

        {state.status === 'ok' && (
          <>
            <motion.div
              animate={{ rotate: [0, 12, -8, 12, 0] }}
              transition={{ duration: 1.4 }}
              className="text-5xl mb-2"
            >
              👋
            </motion.div>
            <h1 className="text-2xl font-black tracking-tight">We’ll miss nudging you</h1>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Your learning reminders are turned off. Your streak is still yours — you can pick it back up anytime.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <Button onClick={reEnable} className="gap-2">
                <BellRing className="h-4 w-4" />
                Actually, keep them on — send me mornings only
              </Button>
              <Link to="/profile">
                <Button variant="ghost" className="w-full">Back to settings</Button>
              </Link>
            </div>
          </>
        )}

        {state.status === 'reenabled' && (
          <>
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 15 }}
              className="text-5xl mb-2"
            >
              🌅
            </motion.div>
            <h1 className="text-2xl font-black tracking-tight">Mornings it is</h1>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Reminders are back on at 8 AM. See you bright and early.
            </p>
            <div className="mt-6">
              <Link to="/profile">
                <Button variant="outline" className="w-full">Tweak in settings</Button>
              </Link>
            </div>
          </>
        )}

        {state.status === 'error' && (
          <>
            <BellOff className="h-10 w-10 mx-auto mb-3 text-rose-500" />
            <h1 className="text-xl font-bold">Something went wrong</h1>
            <p className="mt-2 text-sm text-muted-foreground">{state.message}</p>
            <div className="mt-5">
              <Link to="/profile">
                <Button variant="outline">Manage preferences</Button>
              </Link>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
