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

  /**
   * Flat-key files: certificates, avatars, uploads, cvs, team-imports
   * URL shape: /api/upload/file/{folder}/{filename}
   */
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
    if (!FILENAME_RE.test(filename)) {
      throw new BadRequestException('Invalid filename');
    }

    return this.serve(`${folder}/${filename}`, res);
  }

  /**
   * Screening artefacts (system-design PNGs, etc.) are stored under a nested
   * key: screening/{screeningId}/{stepId}/{uuid}.{ext}. The generic two-segment
   * proxy route can't match this, so it gets its own handler with strict UUID
   * validation on every path component.
   */
  @Get('file/screening/:screeningId/:stepId/:filename')
  async proxyScreeningFile(
    @Param('screeningId') screeningId: string,
    @Param('stepId') stepId: string,
    @Param('filename') filename: string,
    @Res() res: Response,
  ): Promise<void> {
    if (!UUID_RE.test(screeningId) || !UUID_RE.test(stepId)) {
      throw new BadRequestException('Invalid screening or step id');
    }
    if (!FILENAME_RE.test(filename)) {
      throw new BadRequestException('Invalid filename');
    }
    return this.serve(`screening/${screeningId}/${stepId}/${filename}`, res);
  }

  private async serve(key: string, res: Response): Promise<void> {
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

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FILENAME_RE = /^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/;
