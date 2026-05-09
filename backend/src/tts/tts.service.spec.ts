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
        'Google TTS API key not configured',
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
