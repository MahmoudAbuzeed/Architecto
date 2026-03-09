import {
  Controller,
  Post,
  Get,
  Delete,
  Patch,
  Param,
  Body,
  UseGuards,
  Res,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { SkipThrottle } from '@nestjs/throttler';
import { ChatService } from './chat.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Post('sessions')
  async createSession(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateSessionDto,
  ) {
    const session = await this.chatService.createSession(userId, dto);

    return { sessionId: session.id };
  }

  @Get('sessions')
  getUserSessions(@CurrentUser('id') userId: string) {
    return this.chatService.getUserSessions(userId);
  }

  @Get('sessions/:id')
  getSession(
    @Param('id') sessionId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.chatService.getSession(sessionId, userId);
  }

  @Patch('sessions/:id/language')
  async updateSessionLanguage(
    @Param('id') sessionId: string,
    @CurrentUser('id') userId: string,
    @Body('language') language: string,
  ) {
    return this.chatService.updateSessionLanguage(sessionId, userId, language);
  }

  @Delete('sessions/:id')
  @HttpCode(HttpStatus.OK)
  deleteSession(
    @Param('id') sessionId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.chatService.deleteSession(sessionId, userId);
  }

  @SkipThrottle()
  @Post('sessions/:id/stream')
  async streamInitial(
    @Param('id') sessionId: string,
    @CurrentUser('id') userId: string,
    @Res() res: Response,
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    try {
      for await (const event of this.chatService.streamResponse(
        sessionId,
        userId,
      )) {
        if (event.type === 'chunk') {
          res.write(`data: ${JSON.stringify({ content: event.content })}\n\n`);
        } else if (event.type === 'done') {
          res.write(
            `data: ${JSON.stringify({
              done: true,
              usage: event.usage
                ? {
                    inputTokens: event.usage.inputTokens,
                    outputTokens: event.usage.outputTokens,
                    creditsUsed: event.usage.creditsUsed,
                    model: event.usage.model,
                  }
                : undefined,
              creditsRemaining: event.creditsRemaining,
            })}\n\n`,
          );
        }
      }
    } catch (error) {
      res.write(
        `data: ${JSON.stringify({ error: error.message || 'An error occurred' })}\n\n`,
      );
    } finally {
      res.end();
    }
  }

  @SkipThrottle()
  @Post('sessions/:id/messages')
  async sendMessage(
    @Param('id') sessionId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: SendMessageDto,
    @Res() res: Response,
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    try {
      for await (const event of this.chatService.streamResponse(
        sessionId,
        userId,
        dto.content,
        dto.whiteboardImage,
      )) {
        if (event.type === 'chunk') {
          res.write(`data: ${JSON.stringify({ content: event.content })}\n\n`);
        } else if (event.type === 'done') {
          res.write(
            `data: ${JSON.stringify({
              done: true,
              usage: event.usage
                ? {
                    inputTokens: event.usage.inputTokens,
                    outputTokens: event.usage.outputTokens,
                    creditsUsed: event.usage.creditsUsed,
                    model: event.usage.model,
                  }
                : undefined,
              creditsRemaining: event.creditsRemaining,
            })}\n\n`,
          );
        }
      }
    } catch (error) {
      res.write(
        `data: ${JSON.stringify({ error: error.message || 'An error occurred' })}\n\n`,
      );
    } finally {
      res.end();
    }
  }
}
