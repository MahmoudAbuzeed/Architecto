import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import { ARCHITECT_SYSTEM_PROMPT } from './system-prompt';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  /** Optional base64-encoded image (PNG/JPEG) to include with this message */
  imageBase64?: string;
  imageMediaType?: 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif';
}

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  model: string;
  creditMultiplier: number;
  creditsUsed: number;
}

export type StreamEvent =
  | { type: 'chunk'; text: string }
  | { type: 'usage'; usage: TokenUsage };

// Sonnet — fast and cost-effective for conversation / Q&A
const AI_MODEL_CHAT = 'claude-sonnet-4-20250514';
const CHAT_CREDIT_MULTIPLIER = 1;

// Opus — most intelligent model for final design generation
const AI_MODEL_DESIGN = 'claude-opus-4-6';
const DESIGN_CREDIT_MULTIPLIER = 5;

const MAX_TOKENS = 16384;

@Injectable()
export class AiService {
  private client: Anthropic;
  private readonly logger = new Logger(AiService.name);

  constructor(private configService: ConfigService) {
    this.client = new Anthropic({
      apiKey: this.configService.get<string>('ANTHROPIC_API_KEY'),
    });
  }

  /**
   * Stream chat response using Sonnet (conversation / Q&A).
   * Yields text chunks, then a final usage event.
   */
  async *streamChat(messages: ChatMessage[], extraInstruction?: string): AsyncGenerator<StreamEvent> {
    const prompt = extraInstruction ? ARCHITECT_SYSTEM_PROMPT + extraInstruction : ARCHITECT_SYSTEM_PROMPT;
    yield* this.streamWithModel(AI_MODEL_CHAT, CHAT_CREDIT_MULTIPLIER, prompt, messages);
  }

  /**
   * Stream design generation using Opus (final architecture output).
   * Yields text chunks, then a final usage event.
   */
  async *streamDesign(messages: ChatMessage[], extraInstruction?: string): AsyncGenerator<StreamEvent> {
    const prompt = extraInstruction ? ARCHITECT_SYSTEM_PROMPT + extraInstruction : ARCHITECT_SYSTEM_PROMPT;
    yield* this.streamWithModel(AI_MODEL_DESIGN, DESIGN_CREDIT_MULTIPLIER, prompt, messages);
  }

  /**
   * Stream chat with a custom system prompt using Sonnet (for Learn mode).
   * Yields text chunks, then a final usage event.
   */
  async *streamWithCustomPrompt(systemPrompt: string, messages: ChatMessage[]): AsyncGenerator<StreamEvent> {
    yield* this.streamWithModel(AI_MODEL_CHAT, CHAT_CREDIT_MULTIPLIER, systemPrompt, messages);
  }

  private async *streamWithModel(
    model: string,
    creditMultiplier: number,
    systemPrompt: string,
    messages: ChatMessage[],
  ): AsyncGenerator<StreamEvent> {
    try {
      const stream = this.client.messages.stream({
        model,
        max_tokens: MAX_TOKENS,
        system: systemPrompt,
        messages: messages.map((m) => {
          // If the message has an image, send multimodal content
          if (m.imageBase64 && m.role === 'user') {
            return {
              role: m.role as 'user',
              content: [
                {
                  type: 'image' as const,
                  source: {
                    type: 'base64' as const,
                    media_type: m.imageMediaType || 'image/png',
                    data: m.imageBase64,
                  },
                },
                {
                  type: 'text' as const,
                  text: m.content,
                },
              ],
            };
          }
          return {
            role: m.role,
            content: m.content,
          };
        }),
      });

      let outputText = '';
      for await (const event of stream) {
        if (
          event.type === 'content_block_delta' &&
          event.delta.type === 'text_delta'
        ) {
          outputText += event.delta.text;
          yield { type: 'chunk', text: event.delta.text };
        }
      }

      const finalMessage = await stream.finalMessage();
      const inputTokens = finalMessage.usage?.input_tokens ?? 0;
      const outputTokens = finalMessage.usage?.output_tokens ?? 0;
      const totalTokens = inputTokens + outputTokens;

      if (outputTokens <= 5 || !outputText.trim()) {
        this.logger.warn(
          `Near-empty AI response (${model}): stop=${finalMessage.stop_reason}, ` +
          `in=${inputTokens}, out=${outputTokens}, ` +
          `content_blocks=${finalMessage.content?.length ?? 0}, ` +
          `text="${outputText.slice(0, 100)}", ` +
          `msgs=${messages.length} [${messages.map((m) => m.role).join(',')}]`,
        );
      }

      yield {
        type: 'usage',
        usage: {
          inputTokens,
          outputTokens,
          totalTokens,
          model,
          creditMultiplier,
          creditsUsed: totalTokens * creditMultiplier,
        },
      };
    } catch (error) {
      this.logger.error(`Error streaming from Claude (${model})`, error);
      throw error;
    }
  }

  /**
   * Non-streaming chat using Sonnet. Returns text + usage.
   */
  async chat(messages: ChatMessage[]): Promise<{ text: string; usage: TokenUsage }> {
    return this.chatWithModel(AI_MODEL_CHAT, CHAT_CREDIT_MULTIPLIER, ARCHITECT_SYSTEM_PROMPT, messages);
  }

  /**
   * Non-streaming chat with custom prompt using Sonnet. Returns text + usage.
   */
  async chatWithCustomPrompt(
    systemPrompt: string,
    messages: ChatMessage[],
  ): Promise<{ text: string; usage: TokenUsage }> {
    return this.chatWithModel(AI_MODEL_CHAT, CHAT_CREDIT_MULTIPLIER, systemPrompt, messages);
  }

  /**
   * Simple text generation — takes a single prompt, returns the AI text.
   * Uses claude-haiku for cost-effective content generation tasks.
   */
  async generateText(prompt: string, options?: { maxTokens?: number }): Promise<string> {
    const response = await this.client.messages.create({
      model: 'claude-haiku-4-20250514',
      max_tokens: options?.maxTokens ?? 1200,
      messages: [{ role: 'user', content: prompt }],
    });
    const textBlock = response.content.find((b) => b.type === 'text');
    return textBlock ? textBlock.text : '';
  }

  private async chatWithModel(
    model: string,
    creditMultiplier: number,
    systemPrompt: string,
    messages: ChatMessage[],
  ): Promise<{ text: string; usage: TokenUsage }> {
    try {
      const response = await this.client.messages.create({
        model,
        max_tokens: MAX_TOKENS,
        system: systemPrompt,
        messages: messages.map((m) => {
          if (m.imageBase64 && m.role === 'user') {
            return {
              role: m.role as 'user',
              content: [
                {
                  type: 'image' as const,
                  source: {
                    type: 'base64' as const,
                    media_type: m.imageMediaType || 'image/png',
                    data: m.imageBase64,
                  },
                },
                {
                  type: 'text' as const,
                  text: m.content,
                },
              ],
            };
          }
          return {
            role: m.role,
            content: m.content,
          };
        }),
      });

      const textBlock = response.content.find(
        (block) => block.type === 'text',
      );
      const text = textBlock ? textBlock.text : '';

      const inputTokens = response.usage?.input_tokens ?? 0;
      const outputTokens = response.usage?.output_tokens ?? 0;
      const totalTokens = inputTokens + outputTokens;

      return {
        text,
        usage: {
          inputTokens,
          outputTokens,
          totalTokens,
          model,
          creditMultiplier,
          creditsUsed: totalTokens * creditMultiplier,
        },
      };
    } catch (error) {
      this.logger.error(`Error calling Claude (${model})`, error);
      throw error;
    }
  }
}
