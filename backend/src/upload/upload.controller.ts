import {
  Controller,
  Post,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { UploadService } from './upload.service';

@Controller('upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  /**
   * POST /api/upload/image
   * Body: raw binary (Content-Type: image/jpeg | image/png | image/webp | image/gif)
   * Returns: { url: string }
   */
  @Post('image')
  async uploadImage(@Req() req: Request): Promise<{ url: string }> {
    const mimeType = req.headers['content-type']?.split(';')[0]?.trim();
    if (!mimeType || !mimeType.startsWith('image/')) {
      throw new BadRequestException('Content-Type must be an image type');
    }

    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      req.on('data', (chunk: Buffer) => chunks.push(chunk));
      req.on('end', resolve);
      req.on('error', reject);
    });

    const buffer = Buffer.concat(chunks);
    if (buffer.length === 0) {
      throw new BadRequestException('Empty body');
    }

    const url = await this.uploadService.uploadFile(buffer, mimeType, 'avatars');
    return { url };
  }

  @Post('certificate')
  async uploadCertificate(@Req() req: Request): Promise<{ url: string }> {
    const mimeType = req.headers['content-type']?.split(';')[0]?.trim();
    if (!mimeType || !mimeType.startsWith('image/')) {
      throw new BadRequestException('Content-Type must be an image type');
    }

    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      req.on('data', (chunk: Buffer) => chunks.push(chunk));
      req.on('end', resolve);
      req.on('error', reject);
    });

    const buffer = Buffer.concat(chunks);
    if (buffer.length === 0) {
      throw new BadRequestException('Empty body');
    }

    const url = await this.uploadService.uploadFile(buffer, mimeType, 'certificates');
    return { url };
  }
}
