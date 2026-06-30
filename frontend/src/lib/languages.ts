export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr' },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', dir: 'ltr' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', dir: 'ltr' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', dir: 'ltr' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', dir: 'ltr' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', dir: 'ltr' },
] as const;

export type LanguageCode = typeof SUPPORTED_LANGUAGES[number]['code'];

export const ARABIC_DIALECTS = [
  { code: 'ar', name: 'Modern Standard Arabic', nativeName: 'العربية الفصحى' },
  { code: 'ar-eg', name: 'Egyptian Arabic', nativeName: 'مصري' },
  { code: 'ar-sa', name: 'Saudi Arabic', nativeName: 'سعودي' },
  { code: 'ar-lb', name: 'Lebanese Arabic', nativeName: 'لبناني' },
  { code: 'ar-sy', name: 'Syrian Arabic', nativeName: 'سوري' },
  { code: 'ar-iq', name: 'Iraqi Arabic', nativeName: 'عراقي' },
  { code: 'ar-ma', name: 'Moroccan Arabic', nativeName: 'مغربي' },
  { code: 'ar-dz', name: 'Algerian Arabic', nativeName: 'جزائري' },
  { code: 'ar-tn', name: 'Tunisian Arabic', nativeName: 'تونسي' },
  { code: 'ar-jo', name: 'Jordanian Arabic', nativeName: 'أردني' },
  { code: 'ar-ae', name: 'Emirati Arabic', nativeName: 'إماراتي' },
  { code: 'ar-kw', name: 'Kuwaiti Arabic', nativeName: 'كويتي' },
  { code: 'ar-sd', name: 'Sudanese Arabic', nativeName: 'سوداني' },
] as const;

export type ArabicDialectCode = typeof ARABIC_DIALECTS[number]['code'];

/** Check if a language code is Arabic (base or dialect) */
export function isArabic(code: string): boolean {
  return code === 'ar' || code.startsWith('ar-');
}

/** Get dialect info for an Arabic dialect code */
export function getArabicDialect(code: string) {
  return ARABIC_DIALECTS.find((d) => d.code === code) ?? ARABIC_DIALECTS[0];
}

export function getLanguageByCode(code: string) {
  // For Arabic dialects, return base Arabic info (for dir, etc.)
  if (code.startsWith('ar-')) {
    const dialect = getArabicDialect(code);
    return { code, name: dialect.name, nativeName: dialect.nativeName, dir: 'rtl' as const };
  }
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[0];
}

/** Get all valid language codes (base + Arabic dialects) */
export function getAllLanguageCodes(): string[] {
  const baseCodes = SUPPORTED_LANGUAGES.map((l) => l.code);
  const dialectCodes = ARABIC_DIALECTS.filter((d) => d.code !== 'ar').map((d) => d.code);
  return [...baseCodes, ...dialectCodes];
}

/**
 * Map app language codes to Web Speech API BCP-47 locale codes.
 * The Speech API needs full locale codes (e.g. "ar-EG" not "ar-eg") for
 * best recognition accuracy, especially for dialects.
 */
const SPEECH_LOCALE_MAP: Record<string, string> = {
  en: 'en-US',
  ar: 'ar-SA',
  'ar-eg': 'ar-EG',
  'ar-sa': 'ar-SA',
  'ar-lb': 'ar-LB',
  'ar-sy': 'ar-SY',
  'ar-iq': 'ar-IQ',
  'ar-ma': 'ar-MA',
  'ar-dz': 'ar-DZ',
  'ar-tn': 'ar-TN',
  'ar-jo': 'ar-JO',
  'ar-ae': 'ar-AE',
  'ar-kw': 'ar-KW',
  'ar-sd': 'ar-SD',
  es: 'es-ES',
  fr: 'fr-FR',
  hi: 'hi-IN',
  de: 'de-DE',
  pt: 'pt-BR',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ko: 'ko-KR',
  tr: 'tr-TR',
};

export function toSpeechLocale(code: string): string {
  return SPEECH_LOCALE_MAP[code] ?? code;
}

/**
 * Languages that currently ship the "Listen" / spoken-voice (TTS) features.
 *
 * Arabic is intentionally EXCLUDED for now: Azure's Arabic dialect voices don't
 * sound native enough on our heavily English-laced technical content (the
 * `<sub>` term rescue is best-effort and the content skews MSA). The other
 * neural voices are high quality, so they stay on. The free speech-to-text
 * MIC is NOT affected by this list — only the AI speaking aloud.
 *
 * To re-enable Arabic later: add 'ar' (covers every dialect via the primary-
 * subtag check below) or a specific dialect like 'ar-eg'. All Arabic TTS
 * infrastructure (voices, term rescue, the Pro voice-style setting) stays in
 * place and dormant — nothing was deleted.
 */
export const VOICE_ENABLED_LANGUAGES: string[] = [
  'en', 'es', 'fr', 'hi', 'de', 'pt', 'zh', 'ja', 'ko', 'tr',
];

/**
 * Whether a language has the spoken-voice (TTS) features enabled. Accepts both
 * app codes ('en', 'ar-eg') and BCP-47 locales ('en-US', 'ar-EG') — it matches
 * on the exact code OR its primary subtag, so one 'ar' entry covers all
 * dialects/regions.
 */
export function isVoiceEnabledForLang(code: string | undefined | null): boolean {
  if (!code) return false;
  const c = code.toLowerCase();
  const primary = c.split('-')[0];
  return VOICE_ENABLED_LANGUAGES.includes(c) || VOICE_ENABLED_LANGUAGES.includes(primary);
}
