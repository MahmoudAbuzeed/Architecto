import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import { ARCHITECT_SYSTEM_PROMPT } from './system-prompt';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

// Claude Opus 4.6 — most intelligent model for complex reasoning & architecture
const AI_MODEL = 'claude-opus-4-6';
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

  async *streamChat(messages: ChatMessage[]): AsyncGenerator<string> {
    try {
      const stream = this.client.messages.stream({
        model: AI_MODEL,
        max_tokens: MAX_TOKENS,
        system: ARCHITECT_SYSTEM_PROMPT,
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });

      for await (const event of stream) {
        if (
          event.type === 'content_block_delta' &&
          event.delta.type === 'text_delta'
        ) {
          yield event.delta.text;
        }
      }
    } catch (error) {
      this.logger.error('Error streaming from Claude', error);
      throw error;
    }
  }

  async chat(messages: ChatMessage[]): Promise<string> {
    try {
      const response = await this.client.messages.create({
        model: AI_MODEL,
        max_tokens: MAX_TOKENS,
        system: ARCHITECT_SYSTEM_PROMPT,
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });

      const textBlock = response.content.find(
        (block) => block.type === 'text',
      );
      return textBlock ? textBlock.text : '';
    } catch (error) {
      this.logger.error('Error calling Claude', error);
      throw error;
    }
  }

  async chatWithCustomPrompt(
    systemPrompt: string,
    messages: ChatMessage[],
  ): Promise<string> {
    try {
      const response = await this.client.messages.create({
        model: AI_MODEL,
        max_tokens: MAX_TOKENS,
        system: systemPrompt,
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });

      const textBlock = response.content.find(
        (block) => block.type === 'text',
      );
      return textBlock ? textBlock.text : '';
    } catch (error) {
      this.logger.error('Error calling Claude with custom prompt', error);
      throw error;
    }
  }
}
