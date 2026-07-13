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
  Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { Throttle } from '@nestjs/throttler';
import { ChatService } from './chat.service';
import { UploadService } from '../upload/upload.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { startSse } from '../common/sse.util';

// Upload guardrails for chat attachments. Only images are ever sent to the
// model, so reject anything else at the boundary; cap the size to match the
// send-time MAX_IMAGE_BYTES so a too-large file is refused before it's buffered
// into memory or stored to S3 (cost/abuse vector).
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_UPLOAD_MIME = /^image\/(jpeg|png|gif|webp)$/;

const UPLOAD_INTERCEPTOR_OPTIONS = {
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (
    _req: unknown,
    file: { mimetype: string },
    cb: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    if (!ALLOWED_UPLOAD_MIME.test(file.mimetype)) {
      cb(
        new BadRequestException(
          'Unsupported file type. Only JPEG, PNG, GIF, or WebP images are allowed.',
        ),
        false,
      );
      return;
    }
    cb(null, true);
  },
};

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  private readonly logger = new Logger(ChatController.name);

  constructor(
    private chatService: ChatService,
    private uploadService: UploadService,
  ) {}

  /**
   * Write an error frame to an SSE stream. Our own HttpExceptions carry curated,
   * user-facing messages (and a code) — pass those through. Any other error is
   * logged in full server-side but reported to the client as a generic message,
   * so internal details (e.g. Anthropic SDK errors) never leak.
   */
  private writeStreamError(res: Response, err: unknown): void {
    let message = 'Something went wrong. Please try again.';
    let code: string | undefined = 'INTERNAL';
    if (err instanceof HttpException) {
      const r = err.getResponse();
      if (r && typeof r === 'object') {
        message = (r as { message?: string }).message ?? message;
        code = (r as { code?: string }).code;
      } else if (typeof r === 'string') {
        message = r;
      }
    } else {
      this.logger.error('Unhandled chat stream error', err as Error);
    }
    res.write(`data: ${JSON.stringify({ error: message, code })}\n\n`);
  }

  // Session creation is the entrypoint for Design generation (the Opus-cost,
  // highest-value path). Tighten the per-user throttle beyond the global limits
  // to blunt bulk-account AI-cost abuse under a launch spike; legitimate users
  // create very few sessions. Overrides the named `short`/`long` throttlers.
  @Throttle({
    short: { limit: 2, ttl: 1000 },
    long: { limit: 15, ttl: 60000 },
  })
  @Post('sessions')
  async createSession(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateSessionDto,
  ) {
    const session = await this.chatService.createSession(userId, dto);

    return { sessionId: session.id };
  }

  // Idempotent list read loaded on dashboards alongside other parallel reads;
  // relax `short` so normal fan-out doesn't trip the global 3/1s throttle.
  @Throttle({ short: { limit: 30, ttl: 1000 } })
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
  @UseInterceptors(FileInterceptor('file', UPLOAD_INTERCEPTOR_OPTIONS))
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

  // NOTE: intentionally NOT @SkipThrottle — free-tier chat turns are creditless,
  // so the per-user throttle (short/medium/long) is the rate backstop that stops
  // a scripted turn-flood (incl. many parallel SSE connections, which share the
  // per-user bucket) from running up unbounded creditless AI cost. Streaming is
  // unaffected: the guard gates only the initial request, not the open stream.
  @Post('sessions/:id/stream')
  async streamInitial(
    @Param('id') sessionId: string,
    @CurrentUser('id') userId: string,
    @Res() res: Response,
  ) {
    const heartbeat = startSse(res);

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
              freeDesignJustUsed: event.freeDesignJustUsed,
              fairUseDegraded: event.fairUseDegraded,
            })}\n\n`,
          );
        }
      }
    } catch (err: unknown) {
      this.writeStreamError(res, err);
    } finally {
      clearInterval(heartbeat);
      res.end();
    }
  }

  // NOT @SkipThrottle — see streamInitial above. The per-user throttle is the
  // rate backstop against a creditless free-tier turn-flood on this endpoint.
  @Post('sessions/:id/messages')
  async sendMessage(
    @Param('id') sessionId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: SendMessageDto,
    @Res() res: Response,
  ) {
    const heartbeat = startSse(res);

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
              freeDesignJustUsed: event.freeDesignJustUsed,
              fairUseDegraded: event.fairUseDegraded,
            })}\n\n`,
          );
        }
      }
    } catch (err: unknown) {
      this.writeStreamError(res, err);
    } finally {
      clearInterval(heartbeat);
      res.end();
    }
  }
}
