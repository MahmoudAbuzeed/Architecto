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

/**
 * Convert plain text to SSML with natural pauses at punctuation.
 * This makes the voice sound significantly more conversational.
 */
function prepareInput(text: string): { text: string } {
  // Just send plain text — let the Chirp3-HD model handle natural pacing.
  // No SSML, no artificial pauses, no pitch/rate manipulation.
  // The model is trained to sound natural on its own.
  const cleaned = text.replace(/\n{3,}/g, '\n\n').trim();
  return { text: cleaned };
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
    variant: TtsVariant = 'dialect',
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
    const input = prepareInput(text);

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
    variant: TtsVariant = 'dialect',
  ): Promise<Buffer> {
    const pair = azurePairFor(lang);
    // Multilingual variant: only meaningful for Arabic (the only content with
    // heavy embedded English). Keep the requested Arabic dialect locale in
    // `xml:lang` but use a code-switching multilingual voice so English terms
    // are pronounced naturally. Non-Arabic always uses the native voice.
    const useMultilingual = variant === 'multilingual' && isArabicLocale(lang);
    const voiceName = useMultilingual
      ? gender === 'female'
        ? AZURE_MULTILINGUAL_VOICES.female
        : AZURE_MULTILINGUAL_VOICES.male
      : gender === 'female'
        ? pair.female
        : pair.male;
    const cleaned = prepareInput(text).text;

    // No prosody manipulation: Azure neural voices sound most natural at their
    // native rate; the previous `+5%` bump introduced a subtly robotic cadence.
    const ssml =
      `<speak version='1.0' xml:lang='${pair.languageCode}'>` +
      `<voice xml:lang='${pair.languageCode}' name='${voiceName}'>` +
      `${escapeXml(cleaned)}` +
      `</voice></speak>`;

    this.logger.log(
      `Synthesizing ${text.length} chars with Azure ${voiceName} (lang: ${lang}, gender: ${gender}, variant: ${variant})`,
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
