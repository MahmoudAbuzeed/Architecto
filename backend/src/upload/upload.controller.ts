import {
  Controller,
  Post,
  Get,
  Param,
  Req,
  Res,
  UseGuards,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { UploadService } from './upload.service';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  /**
   * GET /api/upload/file/:folder/:filename
   * Proxies files from S3 — no auth required so images render in browser.
   */
  @Get('file/:folder/:filename')
  async serveFile(
    @Param('folder') folder: string,
    @Param('filename') filename: string,
    @Res() res: Response,
  ) {
    const key = `${folder}/${filename}`;
    try {
      const { buffer, contentType } = await this.uploadService.getFile(key);
      res.setHeader('Content-Type', contentType || 'application/octet-stream');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(buffer);
    } catch {
      throw new NotFoundException('File not found');
    }
  }

  /**
   * POST /api/upload/image
   * Body: raw binary (Content-Type: image/jpeg | image/png | image/webp | image/gif)
   * Returns: { url: string }
   */
  @UseGuards(JwtAuthGuard)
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

    const url = await this.uploadService.uploadFile(
      buffer,
      mimeType,
      'avatars',
    );
    return { url };
  }

  @UseGuards(JwtAuthGuard)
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

    const url = await this.uploadService.uploadFile(
      buffer,
      mimeType,
      'certificates',
    );
    return { url };
  }

  /**
   * POST /api/upload/cv
   * Body: raw binary (Content-Type: application/pdf | application/msword | application/vnd.openxmlformats-officedocument.wordprocessingml.document)
   * Returns: { url: string }
   */
  @UseGuards(JwtAuthGuard)
  @Post('cv')
  async uploadCv(@Req() req: Request): Promise<{ url: string }> {
    const mimeType = req.headers['content-type']?.split(';')[0]?.trim();
    if (!mimeType) {
      throw new BadRequestException('Content-Type header required');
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

    const url = await this.uploadService.uploadDocument(
      buffer,
      mimeType,
      'cvs',
    );
    return { url };
  }

  /**
   * POST /api/upload/logo
   * Body: raw binary (Content-Type: image/jpeg | image/png | image/webp | image/gif)
   * Returns: { url: string }
   * Stores the company logo in the S3 `logos/` folder.
   */
  @UseGuards(JwtAuthGuard)
  @Post('logo')
  async uploadLogo(@Req() req: Request): Promise<{ url: string }> {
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

    const url = await this.uploadService.uploadFile(buffer, mimeType, 'logos');
    return { url };
  }

  @UseGuards(JwtAuthGuard)
  @Post('team-import')
  async uploadTeamImport(@Req() req: Request): Promise<{ url: string }> {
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

    const url = await this.uploadService.uploadFile(
      buffer,
      mimeType,
      'team-imports',
    );
    return { url };
  }
}
