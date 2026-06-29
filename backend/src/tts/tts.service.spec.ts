import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { TtsService } from './tts.service';
import { FeatureFlagService } from '../feature-flag/feature-flag.service';

// Mock global fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('TtsService', () => {
  let service: TtsService;
  let configService: ConfigService;
  let featureFlagService: FeatureFlagService;

  const mockConfigGet = jest.fn();
  const mockIsEnabled = jest.fn();

  beforeEach(async () => {
    mockFetch.mockReset();
    mockConfigGet.mockReset();
    mockIsEnabled.mockReset();

    mockConfigGet.mockImplementation((key: string) => {
      if (key === 'GOOGLE_TTS_API_KEY') return 'test-api-key';
      return undefined;
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TtsService,
        {
          provide: ConfigService,
          useValue: { get: mockConfigGet },
        },
        {
          provide: FeatureFlagService,
          useValue: { isEnabled: mockIsEnabled },
        },
      ],
    }).compile();

    service = module.get<TtsService>(TtsService);
    configService = module.get<ConfigService>(ConfigService);
    featureFlagService = module.get<FeatureFlagService>(FeatureFlagService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('isConfigured', () => {
    it('should return true when API key is set and feature flag is enabled', () => {
      mockIsEnabled.mockReturnValue(true);

      expect(service.isConfigured()).toBe(true);
      expect(mockIsEnabled).toHaveBeenCalledWith('voice_listen');
    });

    it('should return false when feature flag is disabled', () => {
      mockIsEnabled.mockReturnValue(false);

      expect(service.isConfigured()).toBe(false);
    });

    it('should return false when API key is not set', async () => {
      mockConfigGet.mockReturnValue(undefined);
      mockIsEnabled.mockReturnValue(true);

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          TtsService,
          {
            provide: ConfigService,
            useValue: { get: jest.fn(() => undefined) },
          },
          {
            provide: FeatureFlagService,
            useValue: { isEnabled: jest.fn(() => true) },
          },
        ],
      }).compile();
      const svc = module.get<TtsService>(TtsService);

      expect(svc.isConfigured()).toBe(false);
    });
  });

  describe('synthesize', () => {
    const mockAudioBase64 = Buffer.from('fake-audio').toString('base64');

    it('should synthesize text with default English voice (male)', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({ audioContent: mockAudioBase64 }),
      });

      const result = await service.synthesize('Hello world');

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const [url, options] = mockFetch.mock.calls[0];
      expect(url).toContain('texttospeech.googleapis.com');
      expect(url).toContain('test-api-key');

      const body = JSON.parse(options.body);
      expect(body.voice.languageCode).toBe('en-US');
      expect(body.voice.name).toContain('Puck'); // male default
      expect(body.audioConfig.audioEncoding).toBe('MP3');

      expect(result).toBeInstanceOf(Buffer);
      expect(result.toString()).toBe('fake-audio');
    });

    it('should use female voice when specified', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({ audioContent: mockAudioBase64 }),
      });

      await service.synthesize('Hello', 'en-US', 'female');

      const body = JSON.parse(mockFetch.mock.calls[0][1].body);
      expect(body.voice.name).toContain('Kore'); // female voice
    });

    it('should use Arabic voice for ar-SA locale', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({ audioContent: mockAudioBase64 }),
      });

      await service.synthesize('مرحبا', 'ar-SA', 'male');

      const body = JSON.parse(mockFetch.mock.calls[0][1].body);
      expect(body.voice.languageCode).toBe('ar-XA');
    });

    it('should fall back to English for unknown language', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({ audioContent: mockAudioBase64 }),
      });

      await service.synthesize('Test', 'xx-XX');

      const body = JSON.parse(mockFetch.mock.calls[0][1].body);
      expect(body.voice.languageCode).toBe('en-US');
    });

    it('should clean text with excessive newlines', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({ audioContent: mockAudioBase64 }),
      });

      await service.synthesize('Hello\n\n\n\n\nWorld');

      const body = JSON.parse(mockFetch.mock.calls[0][1].body);
      expect(body.input.text).toBe('Hello\n\nWorld');
    });

    it('should throw when API key is not configured', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          TtsService,
          {
            provide: ConfigService,
            useValue: { get: jest.fn(() => undefined) },
          },
          {
            provide: FeatureFlagService,
            useValue: { isEnabled: jest.fn(() => true) },
          },
        ],
      }).compile();
      const svc = module.get<TtsService>(TtsService);

      await expect(svc.synthesize('test')).rejects.toThrow(
        'No TTS provider configured',
      );
    });

    it('should throw when Google TTS API returns error', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 403,
        text: jest.fn().mockResolvedValue('Forbidden'),
      });

      await expect(service.synthesize('test')).rejects.toThrow(
        'Google TTS API error: 403',
      );
    });

    it('should throw when response has no audioContent', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({}),
      });

      await expect(service.synthesize('test')).rejects.toThrow(
        'No audio content',
      );
    });

    it('should handle fetch throwing an error', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      await expect(service.synthesize('test')).rejects.toThrow('Network error');
    });

    it('should use Japanese voice for ja-JP locale', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({ audioContent: mockAudioBase64 }),
      });

      await service.synthesize('テスト', 'ja-JP', 'female');

      const body = JSON.parse(mockFetch.mock.calls[0][1].body);
      expect(body.voice.languageCode).toBe('ja-JP');
      expect(body.voice.name).toContain('Kore');
    });
  });
});

describe('TtsService — Azure (primary provider)', () => {
  let service: TtsService;
  const mockConfigGet = jest.fn();
  const mockIsEnabled = jest.fn();

  // Azure returns raw bytes via arrayBuffer(); the SSML is in options.body.
  function mockAzureOk() {
    mockFetch.mockResolvedValue({
      ok: true,
      arrayBuffer: jest
        .fn()
        .mockResolvedValue(Uint8Array.from([1, 2, 3]).buffer),
    });
  }
  const lastSsml = () => mockFetch.mock.calls[0][1].body as string;
  const lastUrl = () => mockFetch.mock.calls[0][0] as string;

  beforeEach(async () => {
    mockFetch.mockReset();
    mockConfigGet.mockReset();
    mockIsEnabled.mockReset();
    mockConfigGet.mockImplementation((key: string) => {
      if (key === 'AZURE_SPEECH_KEY') return 'azure-test-key';
      if (key === 'AZURE_SPEECH_REGION') return 'eastus';
      return undefined;
    });
    mockIsEnabled.mockReturnValue(true);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TtsService,
        { provide: ConfigService, useValue: { get: mockConfigGet } },
        { provide: FeatureFlagService, useValue: { isEnabled: mockIsEnabled } },
      ],
    }).compile();
    service = module.get<TtsService>(TtsService);
  });

  it('routes to the Azure endpoint and returns the raw audio buffer', async () => {
    mockAzureOk();
    const result = await service.synthesize('مرحبا', 'ar-EG');
    expect(lastUrl()).toContain('eastus.tts.speech.microsoft.com');
    expect(result).toBeInstanceOf(Buffer);
    expect(Array.from(result)).toEqual([1, 2, 3]);
  });

  it('emits a namespaced envelope with sentence-boundary pacing', async () => {
    mockAzureOk();
    await service.synthesize('مرحبا', 'ar-EG');
    const ssml = lastSsml();
    expect(ssml).toContain("xmlns='http://www.w3.org/2001/10/synthesis'");
    expect(ssml).toContain("xmlns:mstts='http://www.w3.org/2001/mstts'");
    expect(ssml).toContain("<mstts:silence type='Sentenceboundary'");
  });

  it('defaults Arabic (ar-EG) to the NATIVE dialect voice with <sub> rescue', async () => {
    mockAzureOk();
    await service.synthesize('نستخدم load balancer', 'ar-EG');
    const ssml = lastSsml();
    expect(ssml).toContain('ar-EG-ShakirNeural'); // native dialect (male default)
    expect(ssml).not.toContain('MultilingualNeural');
    expect(ssml).not.toContain('<lang');
    expect(ssml).toContain("<sub alias='لُود بالانسر'>load balancer</sub>");
  });

  it('uses the multilingual voice ONLY when explicitly requested (opt-in)', async () => {
    mockAzureOk();
    await service.synthesize('نستخدم load balancer', 'ar-EG', 'female', 'multilingual');
    const ssml = lastSsml();
    expect(ssml).toContain('en-US-AvaMultilingualNeural');
    expect(ssml).toContain("<lang xml:lang='ar-EG'>");
  });

  it('honors an explicit dialect variant and rescues English terms via <sub>', async () => {
    mockAzureOk();
    await service.synthesize('نستخدم load balancer مع Redis', 'ar-EG', 'female', 'dialect');
    const ssml = lastSsml();
    expect(ssml).toContain('ar-EG-SalmaNeural'); // dialect female voice
    expect(ssml).not.toContain('MultilingualNeural');
    expect(ssml).toContain("<sub alias='لُود بالانسر'>load balancer</sub>");
    expect(ssml).toContain("<sub alias='رِيدِس'>Redis</sub>");
  });

  it('keeps long-tail dialects (ar-IQ) on the dialect voice with <sub> rescue', async () => {
    mockAzureOk();
    await service.synthesize('عندنا throughput عالي', 'ar-IQ');
    const ssml = lastSsml();
    expect(ssml).toContain('ar-IQ'); // dialect voice, not multilingual
    expect(ssml).not.toContain('MultilingualNeural');
    expect(ssml).toContain("<sub alias='ثرو بُوت'>throughput</sub>");
  });

  it('does not wrap English terms or use <lang> for non-Arabic locales', async () => {
    mockAzureOk();
    await service.synthesize('We use a load balancer', 'en-US');
    const ssml = lastSsml();
    expect(ssml).toContain('en-US-AndrewNeural'); // native voice
    expect(ssml).not.toContain('<sub');
    expect(ssml).not.toContain('<lang');
  });

  it('escapes XML special characters in the text', async () => {
    mockAzureOk();
    // No closing '>' so the markdown HTML-tag strip doesn't consume it; '&' kept
    // unspaced so the Arabic '&'→'و' expansion doesn't fire.
    await service.synthesize('القيمة 2 < 3 و A&B', 'ar-EG', 'male', 'dialect');
    const ssml = lastSsml();
    expect(ssml).toContain('2 &lt; 3');
    expect(ssml).toContain('A&amp;B');
  });

  it('strips markdown/code and expands Arabic symbols before synthesis', async () => {
    mockAzureOk();
    await service.synthesize('السرعة `100ms` و **مهم** => النتيجة', 'ar-EG', 'male', 'dialect');
    const ssml = lastSsml();
    expect(ssml).not.toContain('`');
    expect(ssml).not.toContain('**');
    expect(ssml).toContain('100 ميلي ثانية');
    expect(ssml).toContain('يؤدي إلى');
  });
});
