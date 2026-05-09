import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
];
const ALLOWED_DOC_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_DOC_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);
  private readonly s3: S3Client;
  private readonly bucket: string;
  private readonly region: string;

  constructor(private config: ConfigService) {
    this.region = config.get('AWS_REGION', 'us-east-1');
    this.bucket = config.get('AWS_S3_BUCKET', '');

    this.s3 = new S3Client({
      region: this.region,
      credentials: {
        accessKeyId: config.get('AWS_ACCESS_KEY_ID', ''),
        secretAccessKey: config.get('AWS_SECRET_ACCESS_KEY', ''),
      },
    });
  }

  /**
   * Upload a file buffer to S3.
   * Returns the public URL.
   */
  async uploadFile(
    buffer: Buffer,
    mimeType: string,
    folder = 'uploads',
  ): Promise<string> {
    if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
      throw new BadRequestException(`File type ${mimeType} is not allowed`);
    }
    if (buffer.length > MAX_SIZE_BYTES) {
      throw new BadRequestException('File too large (max 5 MB)');
    }
    if (!this.bucket) {
      throw new BadRequestException('S3 bucket not configured');
    }

    const ext = mimeType.split('/')[1].replace('jpeg', 'jpg');
    const key = `${folder}/${randomUUID()}.${ext}`;

    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
        ContentDisposition: 'inline',
        CacheControl: 'max-age=31536000', // 1 year
      }),
    );

    // Return CloudFront URL if configured, otherwise use our proxy endpoint
    const cdnUrl = this.config.get<string>('AWS_CLOUDFRONT_URL');
    if (cdnUrl) {
      return `${cdnUrl.replace(/\/$/, '')}/${key}`;
    }
    // Use backend proxy to avoid S3 public access requirements
    return `/api/upload/file/${key}`;
  }

  /**
   * Upload a document (PDF, DOC, DOCX) to S3.
   */
  async uploadDocument(
    buffer: Buffer,
    mimeType: string,
    folder = 'cvs',
  ): Promise<string> {
    if (!ALLOWED_DOC_TYPES.includes(mimeType)) {
      throw new BadRequestException(
        `File type ${mimeType} is not allowed. Accepted: PDF, DOC, DOCX`,
      );
    }
    if (buffer.length > MAX_DOC_SIZE_BYTES) {
      throw new BadRequestException('File too large (max 10 MB)');
    }
    if (!this.bucket) {
      throw new BadRequestException('S3 bucket not configured');
    }

    const extMap: Record<string, string> = {
      'application/pdf': 'pdf',
      'application/msword': 'doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        'docx',
    };
    const ext = extMap[mimeType] ?? 'pdf';
    const key = `${folder}/${randomUUID()}.${ext}`;

    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
        ContentDisposition: `attachment; filename="${key.split('/').pop()}"`,
        CacheControl: 'max-age=31536000',
      }),
    );

    const cdnUrl = this.config.get<string>('AWS_CLOUDFRONT_URL');
    if (cdnUrl) {
      return `${cdnUrl.replace(/\/$/, '')}/${key}`;
    }
    return `/api/upload/file/${key}`;
  }

  /**
   * Fetch a file from S3 and return as base64 + media type for Claude API document support.
   */
  async getFileAsBase64(
    fileUrl: string,
  ): Promise<{ base64: string; mediaType: string }> {
    const key = this.extractKeyFromUrl(fileUrl);
    if (!key) throw new BadRequestException('Invalid file URL');

    const { buffer, contentType } = await this.getFile(key);
    return {
      base64: buffer.toString('base64'),
      mediaType: contentType || 'application/pdf',
    };
  }

  /**
   * Extract S3 key from a URL (CloudFront, S3 direct, or proxy URL).
   */
  extractKeyFromUrl(url: string): string | null {
    // Proxy URL: /api/upload/file/cvs/uuid.pdf
    if (url.startsWith('/api/upload/file/')) {
      return url.replace('/api/upload/file/', '');
    }
    return this.extractKey(url);
  }

  /**
   * Get a file from S3 by key. Returns the buffer and content type.
   */
  async getFile(
    key: string,
  ): Promise<{ buffer: Buffer; contentType: string | undefined }> {
    const response = await this.s3.send(
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
    );
    const stream = response.Body as NodeJS.ReadableStream;
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.from(chunk as Uint8Array));
    }
    return { buffer: Buffer.concat(chunks), contentType: response.ContentType };
  }

  /**
   * Delete an object from S3 by its full URL.
   */
  async deleteFile(url: string): Promise<void> {
    try {
      const key = this.extractKey(url);
      if (!key) return;
      await this.s3.send(
        new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
      );
    } catch (err) {
      this.logger.warn(`Failed to delete S3 object: ${err}`);
    }
  }

  private extractKey(url: string): string | null {
    try {
      const u = new URL(url);
      // CloudFront: cdn.example.com/avatars/uuid.jpg → avatars/uuid.jpg
      // S3: bucket.s3.region.amazonaws.com/avatars/uuid.jpg → avatars/uuid.jpg
      return u.pathname.replace(/^\//, '');
    } catch {
      return null;
    }
  }
}
