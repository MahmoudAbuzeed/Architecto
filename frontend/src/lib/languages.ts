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
