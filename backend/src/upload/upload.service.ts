import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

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
        ACL: 'public-read',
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
   * Get a file from S3 by key. Returns the buffer and content type.
   */
  async getFile(key: string): Promise<{ buffer: Buffer; contentType: string | undefined }> {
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
      await this.s3.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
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
