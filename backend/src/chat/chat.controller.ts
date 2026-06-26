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
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  HttpException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { SkipThrottle } from '@nestjs/throttler';
import { ChatService } from './chat.service';
import { UploadService } from '../upload/upload.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(
    private chatService: ChatService,
    private uploadService: UploadService,
  ) {}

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

  @Get('sessions/:id/reference-architecture')
  getReferenceArchitecture(
    @Param('id') sessionId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.chatService.getReferenceArchitecture(sessionId, userId);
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

  @Post('sessions/:id/upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadAttachment(
    @Param('id') sessionId: string,
    @CurrentUser('id') userId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }
    const url = await this.uploadService.uploadFile(
      file.buffer,
      file.mimetype,
      'chat-attachments',
    );
    return {
      url,
      fileName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
    };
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
              designSaveFailed: event.designSaveFailed,
            })}\n\n`,
          );
        }
      }
    } catch (err: unknown) {
      let message = 'An error occurred';
      let code: string | undefined;
      if (err instanceof HttpException) {
        const r = err.getResponse();
        if (r && typeof r === 'object') {
          message = (r as { message?: string }).message ?? message;
          code = (r as { code?: string }).code;
        } else if (typeof r === 'string') {
          message = r;
        }
      } else if (err instanceof Error) {
        message = err.message;
      }
      res.write(`data: ${JSON.stringify({ error: message, code })}\n\n`);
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
        dto.attachmentUrls,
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
              designSaveFailed: event.designSaveFailed,
            })}\n\n`,
          );
        }
      }
    } catch (err: unknown) {
      let message = 'An error occurred';
      let code: string | undefined;
      if (err instanceof HttpException) {
        const r = err.getResponse();
        if (r && typeof r === 'object') {
          message = (r as { message?: string }).message ?? message;
          code = (r as { code?: string }).code;
        } else if (typeof r === 'string') {
          message = r;
        }
      } else if (err instanceof Error) {
        message = err.message;
      }
      res.write(`data: ${JSON.stringify({ error: message, code })}\n\n`);
    } finally {
      res.end();
    }
  }
}
