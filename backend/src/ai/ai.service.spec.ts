import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { AiService, ChatMessage, StreamEvent } from './ai.service';

// Mock the Anthropic SDK
const mockStream = {
  [Symbol.asyncIterator]: jest.fn(),
  finalMessage: jest.fn(),
};

const mockCreate = jest.fn();
const mockStreamFn = jest.fn().mockReturnValue(mockStream);

jest.mock('@anthropic-ai/sdk', () => {
  return jest.fn().mockImplementation(() => ({
    messages: {
      create: mockCreate,
      stream: mockStreamFn,
    },
  }));
});

describe('AiService', () => {
  let service: AiService;
  let configService: ConfigService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue('test-api-key'),
          },
        },
      ],
    }).compile();

    service = module.get<AiService>(AiService);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('constructor', () => {
    it('should read ANTHROPIC_API_KEY from ConfigService', () => {
      expect(configService.get).toHaveBeenCalledWith('ANTHROPIC_API_KEY');
    });
  });

  describe('chat', () => {
    const messages: ChatMessage[] = [{ role: 'user', content: 'Hello' }];

    it('should return text and usage from a non-streaming call', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'Hello there!' }],
        usage: { input_tokens: 10, output_tokens: 20 },
      });

      const result = await service.chat(messages);

      expect(result.text).toBe('Hello there!');
      expect(result.usage.inputTokens).toBe(10);
      expect(result.usage.outputTokens).toBe(20);
      expect(result.usage.totalTokens).toBe(30);
      expect(result.usage.creditMultiplier).toBe(1);
      expect(result.usage.creditsUsed).toBe(30);
    });

    it('should return empty text when no text block in response', async () => {
      mockCreate.mockResolvedValue({
        content: [],
        usage: { input_tokens: 5, output_tokens: 0 },
      });

      const result = await service.chat(messages);
      expect(result.text).toBe('');
    });

    it('should handle missing usage gracefully', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'response' }],
        usage: {},
      });

      const result = await service.chat(messages);
      expect(result.usage.inputTokens).toBe(0);
      expect(result.usage.outputTokens).toBe(0);
    });

    it('should throw when Anthropic API errors', async () => {
      mockCreate.mockRejectedValue(new Error('API Error'));
      await expect(service.chat(messages)).rejects.toThrow('API Error');
    });
  });

  describe('chatWithCustomPrompt', () => {
    it('should call with custom system prompt', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'custom response' }],
        usage: { input_tokens: 5, output_tokens: 10 },
      });

      const result = await service.chatWithCustomPrompt('Custom prompt', [
        { role: 'user', content: 'test' },
      ]);

      expect(result.text).toBe('custom response');
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          system: [
            expect.objectContaining({ type: 'text', text: 'Custom prompt' }),
          ],
        }),
      );
    });
  });

  describe('generateText', () => {
    it('should generate text with haiku model', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'generated text' }],
        usage: { input_tokens: 10, output_tokens: 20 },
      });

      const result = await service.generateText('Some prompt');

      expect(result.text).toBe('generated text');
      expect(result.usage.model).toBe('claude-haiku-4-5-20251001');
      expect(result.usage.creditMultiplier).toBe(0.5);
      expect(result.usage.creditsUsed).toBe(Math.ceil(30 * 0.5));
    });

    it('should use default maxTokens of 1200', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'text' }],
        usage: { input_tokens: 1, output_tokens: 1 },
      });

      await service.generateText('prompt');
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({ max_tokens: 1200 }),
      );
    });

    it('should allow custom maxTokens', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'text' }],
        usage: { input_tokens: 1, output_tokens: 1 },
      });

      await service.generateText('prompt', { maxTokens: 2000 });
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({ max_tokens: 2000 }),
      );
    });

    it('should return empty text when no text block found', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'image', source: {} }],
        usage: { input_tokens: 1, output_tokens: 1 },
      });

      const result = await service.generateText('prompt');
      expect(result.text).toBe('');
    });

    it('should throw on API error', async () => {
      mockCreate.mockRejectedValue(new Error('Rate limit'));
      await expect(service.generateText('prompt')).rejects.toThrow(
        'Rate limit',
      );
    });
  });

  describe('generateTextWithDocument', () => {
    it('should send document with base64 source', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'doc analysis' }],
        usage: { input_tokens: 100, output_tokens: 50 },
      });

      const result = await service.generateTextWithDocument('Analyze this', {
        base64: 'base64data',
        mediaType: 'application/pdf',
      });

      expect(result.text).toBe('doc analysis');
      expect(result.usage.creditsUsed).toBe(Math.ceil(150 * 0.5));
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 1500,
        }),
      );
    });

    it('should allow custom maxTokens for document generation', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'text' }],
        usage: { input_tokens: 1, output_tokens: 1 },
      });

      await service.generateTextWithDocument(
        'prompt',
        { base64: 'data', mediaType: 'application/pdf' },
        { maxTokens: 3000 },
      );

      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({ max_tokens: 3000 }),
      );
    });

    it('should throw on API error', async () => {
      mockCreate.mockRejectedValue(new Error('Doc error'));
      await expect(
        service.generateTextWithDocument('p', {
          base64: 'd',
          mediaType: 'application/pdf',
        }),
      ).rejects.toThrow('Doc error');
    });
  });

  describe('streamChat', () => {
    it('should yield chunk events and a final usage event', async () => {
      const events = [
        {
          type: 'content_block_delta',
          delta: { type: 'text_delta', text: 'Hello ' },
        },
        {
          type: 'content_block_delta',
          delta: { type: 'text_delta', text: 'World' },
        },
      ];

      mockStream[Symbol.asyncIterator] = jest.fn().mockReturnValue({
        next: jest
          .fn()
          .mockResolvedValueOnce({ value: events[0], done: false })
          .mockResolvedValueOnce({ value: events[1], done: false })
          .mockResolvedValueOnce({ done: true }),
      });

      mockStream.finalMessage.mockResolvedValue({
        usage: { input_tokens: 10, output_tokens: 20 },
        stop_reason: 'end_turn',
        content: [{ type: 'text', text: 'Hello World' }],
      });

      const results: StreamEvent[] = [];
      for await (const event of service.streamChat([
        { role: 'user', content: 'Hi' },
      ])) {
        results.push(event);
      }

      expect(results).toHaveLength(3);
      expect(results[0]).toEqual({ type: 'chunk', text: 'Hello ' });
      expect(results[1]).toEqual({ type: 'chunk', text: 'World' });
      expect(results[2]).toEqual({
        type: 'usage',
        usage: expect.objectContaining({
          inputTokens: 10,
          outputTokens: 20,
          totalTokens: 30,
          creditMultiplier: 1,
        }),
      });
    });

    it('should send extraInstruction as a separate cached system block', async () => {
      mockStream[Symbol.asyncIterator] = jest.fn().mockReturnValue({
        next: jest.fn().mockResolvedValueOnce({ done: true }),
      });
      mockStream.finalMessage.mockResolvedValue({
        usage: { input_tokens: 0, output_tokens: 0 },
        stop_reason: 'end_turn',
        content: [],
      });

      const gen = service.streamChat(
        [{ role: 'user', content: 'Hi' }],
        ' Extra instruction',
      );

      for await (const _ of gen) {
        /* drain */
      }

      // The large architect prompt is now its own stable cached block (index 0)
      // and the per-call extraInstruction is a second block, so changing the
      // instruction no longer busts the cached prefix.
      const call = mockStreamFn.mock.calls[0][0];
      expect(call.system).toHaveLength(2);
      expect(call.system[1].text).toContain('Extra instruction');
      expect(call.system[1].cache_control).toEqual(
        expect.objectContaining({ type: 'ephemeral' }),
      );
    });

    it('should throw on stream error', async () => {
      mockStreamFn.mockImplementationOnce(() => {
        throw new Error('Stream error');
      });

      const gen = service.streamChat([{ role: 'user', content: 'Hi' }]);
      await expect(async () => {
        for await (const _ of gen) {
          /* drain */
        }
      }).rejects.toThrow('Stream error');
    });
  });

  describe('streamDesign', () => {
    it('should use opus model with credit multiplier 5', async () => {
      mockStream[Symbol.asyncIterator] = jest.fn().mockReturnValue({
        next: jest.fn().mockResolvedValueOnce({ done: true }),
      });
      mockStream.finalMessage.mockResolvedValue({
        usage: { input_tokens: 10, output_tokens: 10 },
        stop_reason: 'end_turn',
        content: [],
      });

      const results: StreamEvent[] = [];
      for await (const event of service.streamDesign([
        { role: 'user', content: 'Design' },
      ])) {
        results.push(event);
      }

      const usageEvent = results.find((e) => e.type === 'usage');
      expect(usageEvent).toBeDefined();
      if (usageEvent?.type === 'usage') {
        expect(usageEvent.usage.creditMultiplier).toBe(5);
        expect(usageEvent.usage.creditsUsed).toBe(100); // 20 * 5
      }
    });
  });

  describe('streamWithCustomPrompt', () => {
    it('should use sonnet model with custom system prompt', async () => {
      mockStream[Symbol.asyncIterator] = jest.fn().mockReturnValue({
        next: jest.fn().mockResolvedValueOnce({ done: true }),
      });
      mockStream.finalMessage.mockResolvedValue({
        usage: { input_tokens: 1, output_tokens: 1 },
        stop_reason: 'end_turn',
        content: [],
      });

      for await (const _ of service.streamWithCustomPrompt('My custom prompt', [
        { role: 'user', content: 'test' },
      ])) {
        /* drain */
      }

      expect(mockStreamFn).toHaveBeenCalledWith(
        expect.objectContaining({
          system: [
            expect.objectContaining({ type: 'text', text: 'My custom prompt' }),
          ],
        }),
      );
    });
  });

  describe('message building with images', () => {
    it('should build message with imageBase64 for user role', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'I see an image' }],
        usage: { input_tokens: 50, output_tokens: 10 },
      });

      const messages: ChatMessage[] = [
        {
          role: 'user',
          content: 'What is this?',
          imageBase64: 'abc123',
          imageMediaType: 'image/png',
        },
      ];

      await service.chat(messages);

      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          messages: [
            expect.objectContaining({
              role: 'user',
              content: expect.arrayContaining([
                expect.objectContaining({ type: 'image' }),
                expect.objectContaining({
                  type: 'text',
                  text: 'What is this?',
                }),
              ]),
            }),
          ],
        }),
      );
    });

    it('should build message with multiple images', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'response' }],
        usage: { input_tokens: 50, output_tokens: 10 },
      });

      const messages: ChatMessage[] = [
        {
          role: 'user',
          content: 'Compare these',
          images: [
            { base64: 'img1', mediaType: 'image/png' },
            { base64: 'img2', mediaType: 'image/jpeg' },
          ],
        },
      ];

      await service.chat(messages);

      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          messages: [
            expect.objectContaining({
              content: expect.arrayContaining([
                expect.objectContaining({
                  type: 'image',
                  source: expect.objectContaining({ data: 'img1' }),
                }),
                expect.objectContaining({
                  type: 'image',
                  source: expect.objectContaining({ data: 'img2' }),
                }),
              ]),
            }),
          ],
        }),
      );
    });

    it('should not add image blocks for assistant role messages', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'ok' }],
        usage: { input_tokens: 1, output_tokens: 1 },
      });

      const messages: ChatMessage[] = [
        {
          role: 'assistant',
          content: 'Previous response',
          imageBase64: 'abc123',
        },
      ];

      await service.chat(messages);

      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          messages: [{ role: 'assistant', content: 'Previous response' }],
        }),
      );
    });

    it('should build plain message when no images present', async () => {
      mockCreate.mockResolvedValue({
        content: [{ type: 'text', text: 'ok' }],
        usage: { input_tokens: 1, output_tokens: 1 },
      });

      await service.chat([{ role: 'user', content: 'Hello' }]);

      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          messages: [{ role: 'user', content: 'Hello' }],
        }),
      );
    });
  });
});
