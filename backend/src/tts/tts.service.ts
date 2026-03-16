import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FeatureFlagService } from '../feature-flag/feature-flag.service.js';

/**
 * Google Cloud TTS — Chirp3-HD voices (highest quality, most natural).
 * Free tier: 1M characters/month.
 *
 * Each language has a male + female voice pair.
 */
interface VoicePair {
  languageCode: string;
  male: string;
  female: string;
}

const VOICE_MAP: Record<string, VoicePair> = {
  // Arabic (all dialects use ar-XA)
  'ar-SA': { languageCode: 'ar-XA', male: 'ar-XA-Chirp3-HD-Fenrir', female: 'ar-XA-Chirp3-HD-Pulcherrima' },
  'ar-EG': { languageCode: 'ar-XA', male: 'ar-XA-Chirp3-HD-Fenrir', female: 'ar-XA-Chirp3-HD-Pulcherrima' },
  'ar-LB': { languageCode: 'ar-XA', male: 'ar-XA-Chirp3-HD-Fenrir', female: 'ar-XA-Chirp3-HD-Pulcherrima' },
  'ar-SY': { languageCode: 'ar-XA', male: 'ar-XA-Chirp3-HD-Fenrir', female: 'ar-XA-Chirp3-HD-Pulcherrima' },
  'ar-IQ': { languageCode: 'ar-XA', male: 'ar-XA-Chirp3-HD-Fenrir', female: 'ar-XA-Chirp3-HD-Pulcherrima' },
  'ar-MA': { languageCode: 'ar-XA', male: 'ar-XA-Chirp3-HD-Fenrir', female: 'ar-XA-Chirp3-HD-Pulcherrima' },
  'ar-DZ': { languageCode: 'ar-XA', male: 'ar-XA-Chirp3-HD-Fenrir', female: 'ar-XA-Chirp3-HD-Pulcherrima' },
  'ar-TN': { languageCode: 'ar-XA', male: 'ar-XA-Chirp3-HD-Fenrir', female: 'ar-XA-Chirp3-HD-Pulcherrima' },
  'ar-JO': { languageCode: 'ar-XA', male: 'ar-XA-Chirp3-HD-Fenrir', female: 'ar-XA-Chirp3-HD-Pulcherrima' },
  'ar-AE': { languageCode: 'ar-XA', male: 'ar-XA-Chirp3-HD-Fenrir', female: 'ar-XA-Chirp3-HD-Pulcherrima' },
  'ar-KW': { languageCode: 'ar-XA', male: 'ar-XA-Chirp3-HD-Fenrir', female: 'ar-XA-Chirp3-HD-Pulcherrima' },
  'ar-SD': { languageCode: 'ar-XA', male: 'ar-XA-Chirp3-HD-Fenrir', female: 'ar-XA-Chirp3-HD-Pulcherrima' },
  // Other languages
  'en-US': { languageCode: 'en-US', male: 'en-US-Chirp3-HD-Charon', female: 'en-US-Chirp3-HD-Pulcherrima' },
  'es-ES': { languageCode: 'es-ES', male: 'es-ES-Chirp3-HD-Charon', female: 'es-ES-Chirp3-HD-Pulcherrima' },
  'fr-FR': { languageCode: 'fr-FR', male: 'fr-FR-Chirp3-HD-Charon', female: 'fr-FR-Chirp3-HD-Pulcherrima' },
  'hi-IN': { languageCode: 'hi-IN', male: 'hi-IN-Chirp3-HD-Charon', female: 'hi-IN-Chirp3-HD-Pulcherrima' },
  'de-DE': { languageCode: 'de-DE', male: 'de-DE-Chirp3-HD-Charon', female: 'de-DE-Chirp3-HD-Pulcherrima' },
  'pt-BR': { languageCode: 'pt-BR', male: 'pt-BR-Chirp3-HD-Charon', female: 'pt-BR-Chirp3-HD-Pulcherrima' },
  'zh-CN': { languageCode: 'cmn-CN', male: 'cmn-CN-Chirp3-HD-Charon', female: 'cmn-CN-Chirp3-HD-Pulcherrima' },
  'ja-JP': { languageCode: 'ja-JP', male: 'ja-JP-Chirp3-HD-Charon', female: 'ja-JP-Chirp3-HD-Pulcherrima' },
  'ko-KR': { languageCode: 'ko-KR', male: 'ko-KR-Chirp3-HD-Charon', female: 'ko-KR-Chirp3-HD-Pulcherrima' },
  'tr-TR': { languageCode: 'tr-TR', male: 'tr-TR-Chirp3-HD-Charon', female: 'tr-TR-Chirp3-HD-Pulcherrima' },
};

const DEFAULT_PAIR: VoicePair = { languageCode: 'en-US', male: 'en-US-Chirp3-HD-Charon', female: 'en-US-Chirp3-HD-Pulcherrima' };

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
      this.logger.warn('GOOGLE_TTS_API_KEY not set — TTS endpoint will return 503');
    }
  }

  isConfigured(): boolean {
    return !!this.apiKey && this.featureFlagService.isEnabled('voice_listen');
  }

  async synthesize(text: string, lang?: string, gender?: 'male' | 'female'): Promise<Buffer> {
    if (!this.apiKey) {
      throw new Error('Google TTS API key not configured');
    }

    const pair = (lang && VOICE_MAP[lang]) || DEFAULT_PAIR;
    const voiceName = gender === 'female' ? pair.female : pair.male;

    this.logger.log(`Synthesizing ${text.length} chars with ${voiceName} (lang: ${lang}, gender: ${gender})`);

    const response = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: { text },
          voice: {
            languageCode: pair.languageCode,
            name: voiceName,
          },
          audioConfig: {
            audioEncoding: 'MP3',
            sampleRateHertz: 24000,
          },
        }),
      },
    );

    if (!response.ok) {
      const errorBody = await response.text().catch(() => 'unknown');
      this.logger.error(`Google TTS API error ${response.status}: ${errorBody}`);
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
