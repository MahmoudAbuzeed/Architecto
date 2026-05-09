import {
  Controller,
  Get,
  Param,
  Res,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import type { Response } from 'express';
import { UploadService } from './upload.service';

/**
 * Public controller (no JwtAuthGuard) for serving S3 files.
 * Certificates and avatars need to be viewable without authentication.
 */
@Controller('upload')
export class FileProxyController {
  constructor(private readonly uploadService: UploadService) {}

  @Get('file/:folder/:filename')
  async proxyFile(
    @Param('folder') folder: string,
    @Param('filename') filename: string,
    @Res() res: Response,
  ): Promise<void> {
    const allowedFolders = [
      'certificates',
      'avatars',
      'uploads',
      'cvs',
      'team-imports',
    ];
    if (!allowedFolders.includes(folder)) {
      throw new NotFoundException('File not found');
    }
    if (!/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(filename)) {
      throw new BadRequestException('Invalid filename');
    }

    const key = `${folder}/${filename}`;
    try {
      const { buffer, contentType } = await this.uploadService.getFile(key);
      res.set({
        'Content-Type': contentType || 'image/png',
        'Cache-Control': 'public, max-age=31536000, immutable',
      });
      res.send(buffer);
    } catch {
      throw new NotFoundException('File not found');
    }
  }
}
