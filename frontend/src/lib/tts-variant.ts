import { useAuthStore } from '@/store/auth.store';

export type ArabicVoiceStyle = 'dialect' | 'multilingual';

/**
 * Resolve the Arabic TTS voice style to send to the backend `/tts/synthesize`
 * `variant` field. Priority:
 *   1. the user's saved profile preference (the Pro voice setting),
 *   2. the legacy `tts-arabic-variant` localStorage knob (back-compat / internal testing),
 *   3. `undefined` → let the backend choose its smart default (multilingual for the
 *      flagship ar-EG/ar-SA dialects, the dialect voice for long-tail dialects).
 *
 * Only meaningful for Arabic locales — callers gate on `lang` starting with "ar".
 * Implemented as a plain function (not a hook) so it can be called from inside the
 * imperative fetch helpers; reads the store snapshot via `getState()`.
 */
export function resolveArabicVoiceStyle(): ArabicVoiceStyle | undefined {
  const fromProfile = useAuthStore.getState().user?.arabicVoiceStyle;
  if (fromProfile === 'multilingual' || fromProfile === 'dialect') return fromProfile;
  if (typeof localStorage !== 'undefined') {
    const legacy = localStorage.getItem('tts-arabic-variant');
    if (legacy === 'multilingual' || legacy === 'dialect') return legacy;
  }
  return undefined;
}
