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
 */
interface VoicePair {
  languageCode: string;
  male: string;
  female: string;
}

const VOICE_MAP: Record<string, VoicePair> = {
  // Arabic (all dialects use ar-XA)
  'ar-SA': {
    languageCode: 'ar-XA',
    male: 'ar-XA-Chirp3-HD-Puck',
    female: 'ar-XA-Chirp3-HD-Kore',
  },
  'ar-EG': {
    languageCode: 'ar-XA',
    male: 'ar-XA-Chirp3-HD-Puck',
    female: 'ar-XA-Chirp3-HD-Kore',
  },
  'ar-LB': {
    languageCode: 'ar-XA',
    male: 'ar-XA-Chirp3-HD-Puck',
    female: 'ar-XA-Chirp3-HD-Kore',
  },
  'ar-SY': {
    languageCode: 'ar-XA',
    male: 'ar-XA-Chirp3-HD-Puck',
    female: 'ar-XA-Chirp3-HD-Kore',
  },
  'ar-IQ': {
    languageCode: 'ar-XA',
    male: 'ar-XA-Chirp3-HD-Puck',
    female: 'ar-XA-Chirp3-HD-Kore',
  },
  'ar-MA': {
    languageCode: 'ar-XA',
    male: 'ar-XA-Chirp3-HD-Puck',
    female: 'ar-XA-Chirp3-HD-Kore',
  },
  'ar-DZ': {
    languageCode: 'ar-XA',
    male: 'ar-XA-Chirp3-HD-Puck',
    female: 'ar-XA-Chirp3-HD-Kore',
  },
  'ar-TN': {
    languageCode: 'ar-XA',
    male: 'ar-XA-Chirp3-HD-Puck',
    female: 'ar-XA-Chirp3-HD-Kore',
  },
  'ar-JO': {
    languageCode: 'ar-XA',
    male: 'ar-XA-Chirp3-HD-Puck',
    female: 'ar-XA-Chirp3-HD-Kore',
  },
  'ar-AE': {
    languageCode: 'ar-XA',
    male: 'ar-XA-Chirp3-HD-Puck',
    female: 'ar-XA-Chirp3-HD-Kore',
  },
  'ar-KW': {
    languageCode: 'ar-XA',
    male: 'ar-XA-Chirp3-HD-Puck',
    female: 'ar-XA-Chirp3-HD-Kore',
  },
  'ar-SD': {
    languageCode: 'ar-XA',
    male: 'ar-XA-Chirp3-HD-Puck',
    female: 'ar-XA-Chirp3-HD-Kore',
  },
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

  constructor(
    private configService: ConfigService,
    private featureFlagService: FeatureFlagService,
  ) {
    this.apiKey = this.configService.get<string>('GOOGLE_TTS_API_KEY');
    if (!this.apiKey) {
      this.logger.warn(
        'GOOGLE_TTS_API_KEY not set — TTS endpoint will return 503',
      );
    }
  }

  isConfigured(): boolean {
    return !!this.apiKey && this.featureFlagService.isEnabled('voice_listen');
  }

  async synthesize(
    text: string,
    lang?: string,
    gender?: 'male' | 'female',
  ): Promise<Buffer> {
    if (!this.apiKey) {
      throw new Error('Google TTS API key not configured');
    }

    const pair = (lang && VOICE_MAP[lang]) || DEFAULT_PAIR;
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
}
