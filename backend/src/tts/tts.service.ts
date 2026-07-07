import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FeatureFlagService } from '../feature-flag/feature-flag.service.js';
import { escapeXml, escapeXmlWithTermRescue } from './tech-terms.js';

/**
 * Google Cloud TTS — Chirp3-HD voices with SSML for natural delivery.
 * Free tier: 1M characters/month.
 *
 * Best voices picked from listening tests:
 *   Male:   Puck  (warm, conversational)
 *   Female: Kore  (clear, natural)
 *
 * ARABIC EXCEPTION: Google only offers `ar-XA` (Modern Standard Arabic), which
 * mispronounces colloquial dialect (Egyptian/Saudi/Levantine عامية) and sounds
 * unnatural. For Arabic we instead route to Azure TTS, which has true
 * per-dialect neural voices (ar-EG, ar-SA, ar-LB, ...). See AZURE_VOICE_MAP.
 * If Azure is not configured we transparently fall back to Google ar-XA.
 */
interface VoicePair {
  languageCode: string;
  male: string;
  female: string;
}

// Google ar-XA fallback used only when Azure is not configured.
const GOOGLE_ARABIC_PAIR: VoicePair = {
  languageCode: 'ar-XA',
  male: 'ar-XA-Chirp3-HD-Puck',
  female: 'ar-XA-Chirp3-HD-Kore',
};

const VOICE_MAP: Record<string, VoicePair> = {
  // Other languages
  'en-US': {
    languageCode: 'en-US',
    male: 'en-US-Chirp3-HD-Puck',
    female: 'en-US-Chirp3-HD-Kore',
  },
  'es-ES': {
    languageCode: 'es-ES',
    male: 'es-ES-Chirp3-HD-Puck',
    female: 'es-ES-Chirp3-HD-Kore',
  },
  'fr-FR': {
    languageCode: 'fr-FR',
    male: 'fr-FR-Chirp3-HD-Puck',
    female: 'fr-FR-Chirp3-HD-Kore',
  },
  'hi-IN': {
    languageCode: 'hi-IN',
    male: 'hi-IN-Chirp3-HD-Puck',
    female: 'hi-IN-Chirp3-HD-Kore',
  },
  'de-DE': {
    languageCode: 'de-DE',
    male: 'de-DE-Chirp3-HD-Puck',
    female: 'de-DE-Chirp3-HD-Kore',
  },
  'pt-BR': {
    languageCode: 'pt-BR',
    male: 'pt-BR-Chirp3-HD-Puck',
    female: 'pt-BR-Chirp3-HD-Kore',
  },
  'zh-CN': {
    languageCode: 'cmn-CN',
    male: 'cmn-CN-Chirp3-HD-Puck',
    female: 'cmn-CN-Chirp3-HD-Kore',
  },
  'ja-JP': {
    languageCode: 'ja-JP',
    male: 'ja-JP-Chirp3-HD-Puck',
    female: 'ja-JP-Chirp3-HD-Kore',
  },
  'ko-KR': {
    languageCode: 'ko-KR',
    male: 'ko-KR-Chirp3-HD-Puck',
    female: 'ko-KR-Chirp3-HD-Kore',
  },
  'tr-TR': {
    languageCode: 'tr-TR',
    male: 'tr-TR-Chirp3-HD-Puck',
    female: 'tr-TR-Chirp3-HD-Kore',
  },
};

const DEFAULT_PAIR: VoicePair = {
  languageCode: 'en-US',
  male: 'en-US-Chirp3-HD-Puck',
  female: 'en-US-Chirp3-HD-Kore',
};

/**
 * Azure Cognitive Services neural voices — the PRIMARY provider for all
 * languages (Google billing was closed, so the Google key is dead). Arabic
 * entries are dialect-native (not MSA), so colloquial replies are pronounced
 * naturally. The map key is the BCP-47 locale the frontend already sends
 * (case-preserved, e.g. `ar-EG`, `en-US`). `languageCode` is the Azure locale
 * used in the SSML `xml:lang`.
 *
 * Voice names verified against Azure's public neural voice list.
 */
const AZURE_VOICE_MAP: Record<string, VoicePair> = {
  // Arabic — per-dialect (native, not MSA)
  'ar-EG': {
    languageCode: 'ar-EG',
    male: 'ar-EG-ShakirNeural',
    female: 'ar-EG-SalmaNeural',
  },
  'ar-SA': {
    languageCode: 'ar-SA',
    male: 'ar-SA-HamedNeural',
    female: 'ar-SA-ZariyahNeural',
  },
  'ar-LB': {
    languageCode: 'ar-LB',
    male: 'ar-LB-RamiNeural',
    female: 'ar-LB-LaylaNeural',
  },
  'ar-SY': {
    languageCode: 'ar-SY',
    male: 'ar-SY-LaithNeural',
    female: 'ar-SY-AmanyNeural',
  },
  'ar-IQ': {
    languageCode: 'ar-IQ',
    male: 'ar-IQ-BasselNeural',
    female: 'ar-IQ-RanaNeural',
  },
  'ar-MA': {
    languageCode: 'ar-MA',
    male: 'ar-MA-JamalNeural',
    female: 'ar-MA-MounaNeural',
  },
  'ar-DZ': {
    languageCode: 'ar-DZ',
    male: 'ar-DZ-IsmaelNeural',
    female: 'ar-DZ-AminaNeural',
  },
  'ar-TN': {
    languageCode: 'ar-TN',
    male: 'ar-TN-HediNeural',
    female: 'ar-TN-ReemNeural',
  },
  'ar-JO': {
    languageCode: 'ar-JO',
    male: 'ar-JO-TaimNeural',
    female: 'ar-JO-SanaNeural',
  },
  'ar-AE': {
    languageCode: 'ar-AE',
    male: 'ar-AE-HamdanNeural',
    female: 'ar-AE-FatimaNeural',
  },
  'ar-KW': {
    languageCode: 'ar-KW',
    male: 'ar-KW-FahedNeural',
    female: 'ar-KW-NouraNeural',
  },
  // Azure has no Sudanese voice — Egyptian is the closest widely-understood neighbour.
  'ar-SD': {
    languageCode: 'ar-EG',
    male: 'ar-EG-ShakirNeural',
    female: 'ar-EG-SalmaNeural',
  },
  // Other languages (warm, conversational neural voices)
  'en-US': {
    languageCode: 'en-US',
    male: 'en-US-AndrewNeural',
    female: 'en-US-AvaNeural',
  },
  'es-ES': {
    languageCode: 'es-ES',
    male: 'es-ES-AlvaroNeural',
    female: 'es-ES-ElviraNeural',
  },
  'fr-FR': {
    languageCode: 'fr-FR',
    male: 'fr-FR-HenriNeural',
    female: 'fr-FR-DeniseNeural',
  },
  'hi-IN': {
    languageCode: 'hi-IN',
    male: 'hi-IN-MadhurNeural',
    female: 'hi-IN-SwaraNeural',
  },
  'de-DE': {
    languageCode: 'de-DE',
    male: 'de-DE-ConradNeural',
    female: 'de-DE-KatjaNeural',
  },
  'pt-BR': {
    languageCode: 'pt-BR',
    male: 'pt-BR-AntonioNeural',
    female: 'pt-BR-FranciscaNeural',
  },
  'zh-CN': {
    languageCode: 'zh-CN',
    male: 'zh-CN-YunxiNeural',
    female: 'zh-CN-XiaoxiaoNeural',
  },
  'ja-JP': {
    languageCode: 'ja-JP',
    male: 'ja-JP-KeitaNeural',
    female: 'ja-JP-NanamiNeural',
  },
  'ko-KR': {
    languageCode: 'ko-KR',
    male: 'ko-KR-InJoonNeural',
    female: 'ko-KR-SunHiNeural',
  },
  'tr-TR': {
    languageCode: 'tr-TR',
    male: 'tr-TR-AhmetNeural',
    female: 'tr-TR-EmelNeural',
  },
};

// MSA / unknown-Arabic default: Saudi voice is the most neutral choice and
// matches the frontend's `ar` → `ar-SA` mapping.
const AZURE_ARABIC_DEFAULT: VoicePair = AZURE_VOICE_MAP['ar-SA'];
// Non-Arabic unknown-locale default.
const AZURE_DEFAULT: VoicePair = AZURE_VOICE_MAP['en-US'];

/**
 * Azure multilingual neural voices. Unlike the per-dialect Arabic voices, these
 * code-switch cleanly — they pronounce embedded English technical terms
 * (Amazon, latency, throughput, …) naturally instead of mangling them, which is
 * what makes the dialect voices sound robotic on our heavily English-laced
 * Arabic content. They speak whatever locale is set in `xml:lang`, so we keep
 * the requested Arabic dialect locale; delivery is closer to MSA than true
 * dialect. Selected per-request via the `multilingual` variant. */
const AZURE_MULTILINGUAL_VOICES = {
  male: 'en-US-AndrewMultilingualNeural',
  female: 'en-US-AvaMultilingualNeural',
};

/**
 * Conversational speaking styles, keyed by EXACT Azure voice name. A warm
 * `chat` style makes delivery noticeably less robotic. Azure returns HTTP 400
 * if a voice does not support the requested style, so this is a strict
 * whitelist — any voice without an entry emits no `<mstts:express-as>`.
 *
 * NOTE: Azure's per-dialect Arabic neural voices (ar-EG, ar-SA, …) do NOT
 * expose styles, so they are intentionally absent — their naturalness comes
 * from the `<sub>` term rescue + sentence-boundary pauses, not styles.
 *
 * Whitelist is best-effort: `STYLE_UNSUPPORTED` (below) self-corrects at
 * runtime if Azure ever rejects a styled request, so a stale entry degrades to
 * neutral delivery after a single retry instead of breaking voice.
 */
const VOICE_STYLE_MAP: Record<string, { style: string; styleDegree?: number }> =
  {
    'en-US-AvaNeural': { style: 'chat' },
    'en-US-AndrewNeural': { style: 'chat' },
    'zh-CN-XiaoxiaoNeural': { style: 'chat' },
  };

/**
 * Voices that Azure rejected a style for at runtime (HTTP 400). Populated by
 * the 400-retry path so we only ever pay the wasted styled request ONCE per
 * voice per process — every subsequent request for that voice skips the style.
 */
const STYLE_UNSUPPORTED = new Set<string>();

/** Test-only: clear the runtime style-support cache between specs. */
export function __resetTtsStyleCache(): void {
  STYLE_UNSUPPORTED.clear();
}

function styleForVoice(
  voiceName: string,
): { style: string; styleDegree?: number } | null {
  if (STYLE_UNSUPPORTED.has(voiceName)) return null;
  return VOICE_STYLE_MAP[voiceName] ?? null;
}

/**
 * Gentle, per-language prosody. Keyed by full locale or primary subtag
 * (`prosodyForLang` falls back from `ar-EG` → `ar`, so one entry covers every
 * dialect). A previous GLOBAL `rate='+5%'` (applied to every locale at once)
 * sounded robotic and was reverted — so this does ONE narrow job: nudge down
 * the few DENSE-SCRIPT voices that Azure neural engines read too fast, where
 * word/mora/tone boundaries blur on technical, English-laced content.
 *
 * Latin-script languages (en/es/fr/de/pt/tr) are intentionally ABSENT → no
 * `<prosody>` is emitted → output stays byte-identical to before. NO pitch
 * shifts anywhere (pitch manipulation is the single biggest robotic tell, and
 * Azure neural voices already pitch naturally). All rates stay within a small
 * −4%..0% band, far from the rejected +5%. Warmth comes from the `chat`
 * `express-as` style (en/zh) + the 120ms sentence pause, NOT from prosody.
 * Listening-QA each value before relying on it; any entry can revert to {}.
 */
const PROSODY_MAP: Record<string, { rate?: string; pitch?: string }> = {
  ar: { rate: '-3%' }, // dialect voices clip connected script + <sub> English terms
  hi: { rate: '-4%' }, // Devanagari conjuncts compress at default speed
  ja: { rate: '-4%' }, // mora-timed; katakana loanwords get clipped
  zh: { rate: '-3%' }, // tones smear on technical terms (gentle — already has `chat`)
  ko: { rate: '-3%' }, // Hangul syllable blocks run together
};

function prosodyForLang(languageCode: string): {
  rate?: string;
  pitch?: string;
} {
  const primary = languageCode.split('-')[0];
  return PROSODY_MAP[languageCode] ?? PROSODY_MAP[primary] ?? {};
}

export type TtsVariant = 'dialect' | 'multilingual';

/** Resolve the Azure voice pair for a locale, with sensible per-family fallback. */
function azurePairFor(lang?: string): VoicePair {
  if (lang && AZURE_VOICE_MAP[lang]) return AZURE_VOICE_MAP[lang];
  return isArabicLocale(lang) ? AZURE_ARABIC_DEFAULT : AZURE_DEFAULT;
}

function isArabicLocale(lang?: string): boolean {
  return !!lang && (lang === 'ar' || lang.toLowerCase().startsWith('ar-'));
}

// Languages that currently ship spoken voice (TTS). Arabic is excluded for now —
// its dialect voices aren't native-sounding enough on our English-laced
// technical content. Matches by exact code OR primary subtag, so it accepts both
// app codes ('en','ar-eg') and BCP-47 locales ('en-US','ar-EG'); adding 'ar'
// would re-enable every dialect. KEEP IN SYNC with the frontend allowlist in
// frontend/src/lib/languages.ts (VOICE_ENABLED_LANGUAGES).
const VOICE_ENABLED_LANGUAGES = [
  'en',
  'es',
  'fr',
  'hi',
  'de',
  'pt',
  'zh',
  'ja',
  'ko',
  'tr',
];

/** Whether spoken voice is enabled for a locale. Undefined → English path (enabled). */
export function isVoiceEnabledLocale(lang?: string): boolean {
  if (!lang) return true;
  const c = lang.toLowerCase();
  const primary = c.split('-')[0];
  return (
    VOICE_ENABLED_LANGUAGES.includes(c) ||
    VOICE_ENABLED_LANGUAGES.includes(primary)
  );
}

const ARABIC_CHARS = /[؀-ۿݐ-ݿࢠ-ࣿ]/g;
const LATIN_CHARS = /[A-Za-z]/g;

/**
 * Decide which locale's NATIVE voice should read a single chunk. `anchorLang`
 * is the session locale (the default); we only OVERRIDE it when the chunk is
 * overwhelmingly the *other* script — e.g. a whole English sentence streamed
 * inside an Arabic session, or vice-versa. Embedded English terms inside an
 * otherwise-Arabic sentence stay on the dialect voice (and are handled by the
 * `<sub>` rescue in tech-terms.ts), so the dialect is never lost mid-sentence.
 *
 * Pure letter-ratio heuristic, no dependencies. Asymmetric on purpose: an
 * Arabic chunk laced with English terms is still Arabic, so we only flip to
 * English when the chunk is almost entirely Latin.
 */
function detectChunkScript(text: string, anchorLang?: string): string {
  const arabic = (text.match(ARABIC_CHARS) || []).length;
  const latin = (text.match(LATIN_CHARS) || []).length;
  const total = arabic + latin;
  const anchor = anchorLang ?? 'en-US';
  if (total < 3) return anchor; // too short to judge — keep the anchor
  const arabicRatio = arabic / total;
  if (isArabicLocale(anchor)) {
    // Arabic session: flip to English only for an essentially all-Latin chunk.
    return arabicRatio < 0.15 ? 'en-US' : anchor;
  }
  // Non-Arabic session: flip to Arabic only for an overwhelmingly-Arabic chunk.
  // No dialect hint here, so use the neutral Saudi default.
  return arabicRatio > 0.6 ? 'ar-SA' : anchor;
}

// Emoji / pictograph / dingbat ranges — these sound terrible read aloud.
const EMOJI_REGEX =
  /[\u{1F300}-\u{1FAFF}\u{1F000}-\u{1F0FF}\u{1F100}-\u{1F1FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE00}-\u{FE0F}\u{200D}]/gu;

/**
 * Strip markdown / code / emoji so the voice reads clean prose. Mirrors the
 * frontend `stripForTTS` as defense-in-depth: the chat/learn paths already clean
 * client-side, but `/tts/welcome` and any future server-side caller don't.
 */
function stripMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[sticker:\w+\]/g, '')
    .replace(EMOJI_REGEX, '')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')
    .replace(/\*{1,3}(.*?)\*{1,3}/g, '$1')
    .replace(/_{1,3}(.*?)_{1,3}/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-*_]{3,}\s*$/gm, '')
    .replace(/<[^>]+>/g, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '');
}

/**
 * Expand symbols and units to spoken Arabic words. Arabic-only on purpose — a
 * dialect voice reads bare `%`/`->`/`100ms` literally or skips them, which adds
 * to the robotic feel; expanding them in non-Arabic text would be wrong.
 */
function expandArabicSymbols(text: string): string {
  return text
    .replace(/(\d+(?:\.\d+)?)\s*ms\b/gi, '$1 ميلي ثانية')
    .replace(/(\d+(?:\.\d+)?)\s*GB\b/gi, '$1 جيجابايت')
    .replace(/(\d+(?:\.\d+)?)\s*MB\b/gi, '$1 ميجابايت')
    .replace(/(\d+(?:\.\d+)?)\s*KB\b/gi, '$1 كيلوبايت')
    .replace(/(\d+(?:\.\d+)?)\s*TB\b/gi, '$1 تيرابايت')
    .replace(/(\d+(?:\.\d+)?)\s*s\b/gi, '$1 ثانية')
    .replace(/\s*(?:=>|->|→)\s*/g, ' يؤدي إلى ')
    .replace(/(\d)\s*%/g, '$1 بالمئة')
    .replace(/\s&\s/g, ' و ')
    .replace(/\s\+\s/g, ' زائد ');
}

/**
 * Normalize raw text before synthesis: strip markup/emoji, expand symbols (Arabic
 * only), collapse whitespace. Returns PLAIN text (no XML escaping — escaping is
 * done last, in the SSML builder, so `<sub>`/`<lang>` tags can be emitted safely).
 */
function prepareInput(text: string, isArabic = false): string {
  let t = stripMarkdown(text);
  if (isArabic) t = expandArabicSymbols(t);
  return t
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/** Build the inner SSML (inside `<voice>`) for the given text + voice strategy. */
function buildVoiceInner(
  cleaned: string,
  opts: { useMultilingual: boolean; isArabic: boolean; languageCode: string },
): string {
  if (opts.useMultilingual) {
    // Multilingual voices honor <lang> — bias Arabic stretches to the dialect
    // locale while embedded English terms are pronounced natively.
    return `<lang xml:lang='${opts.languageCode}'>${escapeXml(cleaned)}</lang>`;
  }
  // Monolingual dialect voice: rescue embedded English terms via <sub>.
  if (opts.isArabic) return escapeXmlWithTermRescue(cleaned);
  return escapeXml(cleaned);
}

/** Wrap `inner` in `<prosody>` only when a non-empty rate/pitch is given. */
function wrapProsody(
  inner: string,
  prosody: { rate?: string; pitch?: string },
): string {
  const attrs: string[] = [];
  if (prosody.rate) attrs.push(`rate='${prosody.rate}'`);
  if (prosody.pitch) attrs.push(`pitch='${prosody.pitch}'`);
  return attrs.length
    ? `<prosody ${attrs.join(' ')}>${inner}</prosody>`
    : inner;
}

export interface ComposedSsml {
  ssml: string;
  voiceName: string;
  /** Locale the voice actually speaks (may differ from the caller's anchor). */
  effectiveLang: string;
  /** True if the SSML includes a style/prosody that Azure could reject (400). */
  expressive: boolean;
}

/**
 * Build the full Azure SSML for one chunk. Pure (no I/O) so it can be unit
 * tested directly. Resolves the NATIVE voice for the chunk's dominant script,
 * adds a conversational style for voices that support it, and rescues embedded
 * English terms for Arabic. Pass `{ plain: true }` to force a neutral envelope
 * (no style / prosody) — used by the 400-retry safety net.
 */
export function composeAzureSsml(
  text: string,
  lang?: string,
  gender?: 'male' | 'female',
  variant?: TtsVariant,
  lexiconUri?: string,
  opts?: { plain?: boolean },
): ComposedSsml {
  // Route THIS chunk to the native voice for its dominant script. Detect on
  // markdown-stripped text but BEFORE expandArabicSymbols (which injects Arabic
  // words and would skew the ratio).
  const effectiveLang = detectChunkScript(stripMarkdown(text), lang);
  const pair = azurePairFor(effectiveLang);
  const isArabic = isArabicLocale(effectiveLang);

  // DEFAULT = the NATIVE voice for the (effective) language/dialect. The
  // multilingual voice is OPT-IN only (the "Clear" Pro setting) and only ever
  // applies to Arabic — it reads Arabic with an English accent, which users
  // reject. Embedded English terms in Arabic are handled by the `<sub>` rescue.
  const effectiveVariant: TtsVariant = variant ?? 'dialect';
  const useMultilingual = effectiveVariant === 'multilingual' && isArabic;
  const voiceName = useMultilingual
    ? gender === 'female'
      ? AZURE_MULTILINGUAL_VOICES.female
      : AZURE_MULTILINGUAL_VOICES.male
    : gender === 'female'
      ? pair.female
      : pair.male;

  const cleaned = prepareInput(text, isArabic);
  const inner = buildVoiceInner(cleaned, {
    useMultilingual,
    isArabic,
    languageCode: pair.languageCode,
  });

  // Optional hosted custom lexicon — must appear first inside <voice>. Only
  // referenced for Arabic (the only content with embedded English terms).
  const lexiconEl =
    lexiconUri && isArabic ? `<lexicon uri='${escapeXml(lexiconUri)}'/>` : '';

  // Conversational warmth (less robotic) — only for voices verified to support
  // it; Arabic dialect voices get none. Suppressed entirely when `plain`.
  const style = opts?.plain ? null : styleForVoice(voiceName);
  const prosody = opts?.plain ? {} : prosodyForLang(pair.languageCode);

  const body = wrapProsody(inner, prosody);
  const spoken = style
    ? `<mstts:express-as style='${style.style}'` +
      (style.styleDegree ? ` styledegree='${style.styleDegree}'` : '') +
      `>${body}</mstts:express-as>`
    : body;

  // Namespaced envelope: without xmlns/xmlns:mstts the mstts:* and <lang>
  // elements silently no-op. A gentle sentence-boundary pause softens the
  // lecture-drone cadence WITHOUT a global rate change (a previous +5% rate bump
  // introduced a robotic cadence — do not reintroduce it).
  const ssml =
    `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' ` +
    `xmlns:mstts='http://www.w3.org/2001/mstts' xml:lang='${pair.languageCode}'>` +
    `<voice name='${voiceName}'>` +
    `${lexiconEl}` +
    `<mstts:silence type='Sentenceboundary' value='120ms'/>` +
    `${spoken}` +
    `</voice></speak>`;

  return {
    ssml,
    voiceName,
    effectiveLang,
    expressive: !!style || !!prosody.rate || !!prosody.pitch,
  };
}

@Injectable()
export class TtsService {
  private readonly logger = new Logger(TtsService.name);
  private readonly apiKey: string | undefined;
  private readonly azureKey: string | undefined;
  private readonly azureRegion: string | undefined;
  // Optional hosted Azure custom <lexicon> (PLS) URL. When set, it is referenced
  // in every Arabic SSML request so ops can extend pronunciations WITHOUT a
  // redeploy. Additive to the always-on inline <sub> rescue (which already covers
  // the committed term map, case-insensitively); a hosted lexicon mainly catches
  // terms NOT in that map. Point it at our own /api/tts/lexicon/<locale> (kept in
  // sync with tech-terms.ts) or any public .xml/.pls (≤100 KB, one locale/file).
  private readonly lexiconUri: string | undefined;

  constructor(
    private configService: ConfigService,
    private featureFlagService: FeatureFlagService,
  ) {
    this.apiKey = this.configService.get<string>('GOOGLE_TTS_API_KEY');
    this.azureKey = this.configService.get<string>('AZURE_SPEECH_KEY');
    this.azureRegion = this.configService.get<string>('AZURE_SPEECH_REGION');
    this.lexiconUri = this.configService.get<string>('AZURE_TTS_LEXICON_URI');
    if (!this.azureConfigured()) {
      this.logger.warn(
        'AZURE_SPEECH_KEY/REGION not set — Azure is the primary TTS provider for ALL languages; ' +
          (this.apiKey
            ? 'falling back to Google (note: Google billing closed, key likely dead).'
            : 'TTS will return 503.'),
      );
    }
  }

  private azureConfigured(): boolean {
    return !!this.azureKey && !!this.azureRegion;
  }

  isConfigured(): boolean {
    // Azure is primary (Google billing closed). Configured if either provider
    // has credentials and the feature flag is on.
    return (
      (this.azureConfigured() || !!this.apiKey) &&
      this.featureFlagService.isEnabled('voice_listen')
    );
  }

  async synthesize(
    text: string,
    lang?: string,
    gender?: 'male' | 'female',
    variant?: TtsVariant,
  ): Promise<Buffer> {
    // Azure is the primary provider for ALL languages. Google is only a
    // last-resort fallback if Azure is unconfigured (its key is currently dead
    // anyway, since the Google billing account was closed).
    if (this.azureConfigured()) {
      return this.synthesizeAzure(text, lang, gender, variant);
    }

    if (!this.apiKey) {
      throw new Error('No TTS provider configured (set AZURE_SPEECH_KEY)');
    }

    const pair = isArabicLocale(lang)
      ? GOOGLE_ARABIC_PAIR
      : (lang && VOICE_MAP[lang]) || DEFAULT_PAIR;
    const voiceName = gender === 'female' ? pair.female : pair.male;
    const input = { text: prepareInput(text, isArabicLocale(lang)) };

    this.logger.log(
      `Synthesizing ${text.length} chars with ${voiceName} (lang: ${lang}, gender: ${gender})`,
    );

    const response = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input,
          voice: {
            languageCode: pair.languageCode,
            name: voiceName,
          },
          audioConfig: {
            audioEncoding: 'MP3',
            sampleRateHertz: 24000,
            speakingRate: 1.05,
          },
        }),
      },
    );

    if (!response.ok) {
      const errorBody = await response.text().catch(() => 'unknown');
      this.logger.error(
        `Google TTS API error ${response.status}: ${errorBody}`,
      );
      throw new Error(`Google TTS API error: ${response.status}`);
    }

    const data = (await response.json()) as { audioContent?: string };

    if (!data.audioContent) {
      throw new Error('No audio content in Google TTS response');
    }

    const buffer = Buffer.from(data.audioContent, 'base64');
    this.logger.log(`Generated ${buffer.length} bytes of audio`);
    return buffer;
  }

  /**
   * Azure Cognitive Services TTS — primary provider for all languages
   * (dialect-native for Arabic). Returns MP3 (audio/mpeg) so the existing
   * frontend playback is unchanged.
   */
  private async synthesizeAzure(
    text: string,
    lang?: string,
    gender?: 'male' | 'female',
    variant?: TtsVariant,
  ): Promise<Buffer> {
    const composed = composeAzureSsml(
      text,
      lang,
      gender,
      variant,
      this.lexiconUri,
    );

    this.logger.log(
      `Synthesizing ${text.length} chars with Azure ${composed.voiceName} ` +
        `(lang: ${lang ?? 'auto'} → ${composed.effectiveLang}, gender: ${gender}, variant: ${variant ?? 'dialect'})`,
    );

    try {
      return await this.postAzureSsml(composed.ssml);
    } catch (err) {
      // Azure rejects unsupported <mstts:express-as>/<prosody> with HTTP 400.
      // If we sent expressive markup, mark the voice and retry once with a
      // plain envelope so a stale VOICE_STYLE_MAP entry degrades to neutral
      // delivery instead of producing no audio at all.
      if (composed.expressive && /Azure TTS API error: 400/.test(String(err))) {
        STYLE_UNSUPPORTED.add(composed.voiceName);
        this.logger.warn(
          `Azure 400 with expressive SSML for ${composed.voiceName}; retrying plain.`,
        );
        const plain = composeAzureSsml(
          text,
          lang,
          gender,
          variant,
          this.lexiconUri,
          { plain: true },
        );
        return this.postAzureSsml(plain.ssml);
      }
      throw err;
    }
  }

  /** POST one SSML document to Azure and return the MP3 bytes (throws on error). */
  private async postAzureSsml(ssml: string): Promise<Buffer> {
    const response = await fetch(
      `https://${this.azureRegion}.tts.speech.microsoft.com/cognitiveservices/v1`,
      {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': this.azureKey!,
          'Content-Type': 'application/ssml+xml',
          // Higher-fidelity output (was 48 kbit/s) — clearer, less compressed,
          // which most helps dense consonant languages like Arabic.
          'X-Microsoft-OutputFormat': 'audio-24khz-96kbitrate-mono-mp3',
          'User-Agent': 'architecto-tts',
        },
        body: ssml,
      },
    );

    if (!response.ok) {
      const errorBody = await response.text().catch(() => 'unknown');
      this.logger.error(`Azure TTS API error ${response.status}: ${errorBody}`);
      throw new Error(`Azure TTS API error: ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    this.logger.log(`Generated ${buffer.length} bytes of audio (Azure)`);
    return buffer;
  }
}
