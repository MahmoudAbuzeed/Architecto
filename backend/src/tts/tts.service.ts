import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FeatureFlagService } from '../feature-flag/feature-flag.service.js';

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
  'ar-EG': { languageCode: 'ar-EG', male: 'ar-EG-ShakirNeural', female: 'ar-EG-SalmaNeural' },
  'ar-SA': { languageCode: 'ar-SA', male: 'ar-SA-HamedNeural', female: 'ar-SA-ZariyahNeural' },
  'ar-LB': { languageCode: 'ar-LB', male: 'ar-LB-RamiNeural', female: 'ar-LB-LaylaNeural' },
  'ar-SY': { languageCode: 'ar-SY', male: 'ar-SY-LaithNeural', female: 'ar-SY-AmanyNeural' },
  'ar-IQ': { languageCode: 'ar-IQ', male: 'ar-IQ-BasselNeural', female: 'ar-IQ-RanaNeural' },
  'ar-MA': { languageCode: 'ar-MA', male: 'ar-MA-JamalNeural', female: 'ar-MA-MounaNeural' },
  'ar-DZ': { languageCode: 'ar-DZ', male: 'ar-DZ-IsmaelNeural', female: 'ar-DZ-AminaNeural' },
  'ar-TN': { languageCode: 'ar-TN', male: 'ar-TN-HediNeural', female: 'ar-TN-ReemNeural' },
  'ar-JO': { languageCode: 'ar-JO', male: 'ar-JO-TaimNeural', female: 'ar-JO-SanaNeural' },
  'ar-AE': { languageCode: 'ar-AE', male: 'ar-AE-HamdanNeural', female: 'ar-AE-FatimaNeural' },
  'ar-KW': { languageCode: 'ar-KW', male: 'ar-KW-FahedNeural', female: 'ar-KW-NouraNeural' },
  // Azure has no Sudanese voice — Egyptian is the closest widely-understood neighbour.
  'ar-SD': { languageCode: 'ar-EG', male: 'ar-EG-ShakirNeural', female: 'ar-EG-SalmaNeural' },
  // Other languages (warm, conversational neural voices)
  'en-US': { languageCode: 'en-US', male: 'en-US-AndrewNeural', female: 'en-US-AvaNeural' },
  'es-ES': { languageCode: 'es-ES', male: 'es-ES-AlvaroNeural', female: 'es-ES-ElviraNeural' },
  'fr-FR': { languageCode: 'fr-FR', male: 'fr-FR-HenriNeural', female: 'fr-FR-DeniseNeural' },
  'hi-IN': { languageCode: 'hi-IN', male: 'hi-IN-MadhurNeural', female: 'hi-IN-SwaraNeural' },
  'de-DE': { languageCode: 'de-DE', male: 'de-DE-ConradNeural', female: 'de-DE-KatjaNeural' },
  'pt-BR': { languageCode: 'pt-BR', male: 'pt-BR-AntonioNeural', female: 'pt-BR-FranciscaNeural' },
  'zh-CN': { languageCode: 'zh-CN', male: 'zh-CN-YunxiNeural', female: 'zh-CN-XiaoxiaoNeural' },
  'ja-JP': { languageCode: 'ja-JP', male: 'ja-JP-KeitaNeural', female: 'ja-JP-NanamiNeural' },
  'ko-KR': { languageCode: 'ko-KR', male: 'ko-KR-InJoonNeural', female: 'ko-KR-SunHiNeural' },
  'tr-TR': { languageCode: 'tr-TR', male: 'tr-TR-AhmetNeural', female: 'tr-TR-EmelNeural' },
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

export type TtsVariant = 'dialect' | 'multilingual';

/** Resolve the Azure voice pair for a locale, with sensible per-family fallback. */
function azurePairFor(lang?: string): VoicePair {
  if (lang && AZURE_VOICE_MAP[lang]) return AZURE_VOICE_MAP[lang];
  return isArabicLocale(lang) ? AZURE_ARABIC_DEFAULT : AZURE_DEFAULT;
}

function isArabicLocale(lang?: string): boolean {
  return !!lang && (lang === 'ar' || lang.toLowerCase().startsWith('ar-'));
}

/** Escape text for safe inclusion inside an SSML document. */
function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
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

/**
 * Arabic locales for which Azure's multilingual code-switching voices are the
 * smart DEFAULT. For technical content, pronouncing "Kafka/latency/load balancer"
 * correctly matters more than dialect authenticity, and only ar-EG / ar-SA are
 * covered by the multilingual voices (`ar` maps to ar-SA). Long-tail dialects
 * have no multilingual equivalent, so they default to their dialect voice + the
 * `<sub>` term rescue below. Users can override per-request via `variant`.
 */
const MULTILINGUAL_DEFAULT_LOCALES = new Set(['ar', 'ar-EG', 'ar-SA']);

function prefersMultilingualByDefault(lang?: string): boolean {
  return !!lang && MULTILINGUAL_DEFAULT_LOCALES.has(lang);
}

/**
 * System-design English tech terms → Arabic-script phonetic aliases, for the
 * MONOLINGUAL dialect-voice path. A dialect voice has no grapheme-to-phoneme path
 * for Latin-script English and letter-spells it (the "robotic" staccato), so we
 * wrap each known term in `<sub alias="…">` to read it naturally while keeping the
 * authentic dialect for surrounding Arabic. Conservative seed list — aliases need
 * listening QA (a wrong alias sounds off but never errors, unlike `<phoneme>`,
 * which 400s the whole request). Later this can graduate to a hosted Azure
 * `<lexicon>` (≤100 KB, one locale per file) maintained beside topics.config.ts.
 */
const TECH_TERM_ALIASES: Record<string, string> = {
  'load balancer': 'لُود بالانسر',
  'load balancing': 'لُود بالانسينج',
  'rate limiter': 'ريت ليميتر',
  'message queue': 'ميسيج كيو',
  'api gateway': 'إيه بي آي جيتواي',
  'service mesh': 'سيرفيس ميش',
  'event driven': 'إيفينت دريفن',
  microservices: 'مايكروسيرفيسز',
  microservice: 'مايكروسيرفيس',
  kubernetes: 'كوبرنيتيس',
  docker: 'دوكر',
  kafka: 'كافكا',
  redis: 'ريديس',
  postgresql: 'بوستجريس كيو إل',
  postgres: 'بوستجرس',
  mongodb: 'مونجو دي بي',
  nginx: 'إنجن إكس',
  database: 'داتابيز',
  caching: 'كاشينج',
  cache: 'كاش',
  throughput: 'ثرو-بُوت',
  latency: 'لايتنسي',
  bandwidth: 'باندويدث',
  scalability: 'سكيلابيليتي',
  scaling: 'سكيلينج',
  sharding: 'شاردينج',
  shard: 'شارد',
  partitioning: 'بارتيشننج',
  partition: 'بارتيشن',
  replication: 'ريبليكيشن',
  replica: 'ريبليكا',
  consistency: 'كونسيستنسي',
  availability: 'أفايلابيليتي',
  throttling: 'ثروتلينج',
  gateway: 'جيتواي',
  proxy: 'بروكسي',
  endpoint: 'إندبوينت',
  webhook: 'ويب هوك',
  payload: 'بايلود',
  timeout: 'تايم أوت',
  failover: 'فيل أوفر',
  bottleneck: 'بوتل-نك',
  cluster: 'كلستر',
  container: 'كونتينر',
  backend: 'باك إند',
  frontend: 'فرونت إند',
  server: 'سيرفر',
  client: 'كلاينت',
  request: 'ريكوست',
  response: 'ريسبونس',
  queue: 'كيو',
  indexing: 'إندكسينج',
  index: 'إندكس',
  schema: 'سكيما',
  token: 'توكن',
  session: 'سيشن',
  traffic: 'ترافيك',
  workload: 'وورك-لود',
  pipeline: 'بايب-لاين',
  streaming: 'ستريمينج',
};

// Multi-word phrases first (longest match wins); whole-term only (not inside a
// larger Latin word). Lookbehind/lookahead exclude adjacent Latin letters/digits.
const TECH_TERM_REGEX = new RegExp(
  `(?<![A-Za-z0-9])(${Object.keys(TECH_TERM_ALIASES)
    .sort((a, b) => b.length - a.length)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|')})(?![A-Za-z0-9])`,
  'gi',
);

/**
 * Escape text for SSML AND wrap recognized English tech terms in `<sub>` so a
 * monolingual Arabic voice pronounces them naturally. Only the literal text
 * segments are XML-escaped; the `<sub>` tags we emit are intentionally raw.
 */
function escapeXmlWithTermRescue(text: string): string {
  let out = '';
  let last = 0;
  TECH_TERM_REGEX.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TECH_TERM_REGEX.exec(text)) !== null) {
    const term = m[0];
    const alias = TECH_TERM_ALIASES[term.toLowerCase()];
    out += escapeXml(text.slice(last, m.index));
    out += `<sub alias='${escapeXml(alias)}'>${escapeXml(term)}</sub>`;
    last = m.index + term.length;
  }
  out += escapeXml(text.slice(last));
  return out;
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

@Injectable()
export class TtsService {
  private readonly logger = new Logger(TtsService.name);
  private readonly apiKey: string | undefined;
  private readonly azureKey: string | undefined;
  private readonly azureRegion: string | undefined;

  constructor(
    private configService: ConfigService,
    private featureFlagService: FeatureFlagService,
  ) {
    this.apiKey = this.configService.get<string>('GOOGLE_TTS_API_KEY');
    this.azureKey = this.configService.get<string>('AZURE_SPEECH_KEY');
    this.azureRegion = this.configService.get<string>('AZURE_SPEECH_REGION');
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
    const pair = azurePairFor(lang);
    const isArabic = isArabicLocale(lang);
    // Resolve the effective variant. An explicit choice always wins; otherwise
    // flagship Arabic (ar/ar-EG/ar-SA) defaults to the multilingual code-switching
    // voice so embedded English tech terms are pronounced naturally instead of
    // letter-spelled (the main cause of "robotic"). Long-tail dialects keep their
    // dialect voice (+ <sub> term rescue). The `multilingual` voice is only
    // meaningful for Arabic; non-Arabic always uses its native voice.
    const effectiveVariant: TtsVariant =
      variant ?? (prefersMultilingualByDefault(lang) ? 'multilingual' : 'dialect');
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

    // Namespaced envelope: without xmlns/xmlns:mstts the mstts:* and <lang>
    // elements silently no-op. A gentle sentence-boundary pause softens the
    // lecture-drone cadence WITHOUT a global rate change (a previous +5% rate bump
    // introduced a robotic cadence — do not reintroduce it).
    const ssml =
      `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' ` +
      `xmlns:mstts='http://www.w3.org/2001/mstts' xml:lang='${pair.languageCode}'>` +
      `<voice name='${voiceName}'>` +
      `<mstts:silence type='Sentenceboundary' value='120ms'/>` +
      `${inner}` +
      `</voice></speak>`;

    this.logger.log(
      `Synthesizing ${text.length} chars with Azure ${voiceName} (lang: ${lang}, gender: ${gender}, variant: ${effectiveVariant})`,
    );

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
      this.logger.error(
        `Azure TTS API error ${response.status}: ${errorBody}`,
      );
      throw new Error(`Azure TTS API error: ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    this.logger.log(`Generated ${buffer.length} bytes of audio (Azure)`);
    return buffer;
  }
}
