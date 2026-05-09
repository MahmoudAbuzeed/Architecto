import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { BadRequestException } from '@nestjs/common';
import { UploadService } from './upload.service';

// Mock AWS SDK
const mockSend = jest.fn();
jest.mock('@aws-sdk/client-s3', () => ({
  S3Client: jest.fn().mockImplementation(() => ({ send: mockSend })),
  PutObjectCommand: jest
    .fn()
    .mockImplementation((params) => ({ ...params, _type: 'PutObject' })),
  GetObjectCommand: jest
    .fn()
    .mockImplementation((params) => ({ ...params, _type: 'GetObject' })),
  DeleteObjectCommand: jest
    .fn()
    .mockImplementation((params) => ({ ...params, _type: 'DeleteObject' })),
}));

jest.mock('crypto', () => ({
  randomUUID: jest.fn(() => 'test-uuid-1234'),
}));

describe('UploadService', () => {
  let service: UploadService;

  const configValues: Record<string, string> = {
    AWS_REGION: 'us-east-1',
    AWS_S3_BUCKET: 'test-bucket',
    AWS_ACCESS_KEY_ID: 'test-key',
    AWS_SECRET_ACCESS_KEY: 'test-secret',
  };

  beforeEach(async () => {
    mockSend.mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UploadService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(
              (key: string, defaultVal?: string) =>
                configValues[key] ?? defaultVal,
            ),
          },
        },
      ],
    }).compile();

    service = module.get<UploadService>(UploadService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('uploadFile', () => {
    it('should upload an image and return proxy URL when no CDN configured', async () => {
      mockSend.mockResolvedValue({});

      const buffer = Buffer.from('fake-image-data');
      const result = await service.uploadFile(buffer, 'image/png');

      expect(mockSend).toHaveBeenCalledTimes(1);
      expect(result).toBe('/api/upload/file/uploads/test-uuid-1234.png');
    });

    it('should return CloudFront URL when configured', async () => {
      mockSend.mockResolvedValue({});

      // Override config to include CloudFront URL
      const configWithCdn: Record<string, string> = {
        ...configValues,
        AWS_CLOUDFRONT_URL: 'https://cdn.example.com/',
      };
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          UploadService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn(
                (key: string, defaultVal?: string) =>
                  configWithCdn[key] ?? defaultVal,
              ),
            },
          },
        ],
      }).compile();
      const svcWithCdn = module.get<UploadService>(UploadService);

      const buffer = Buffer.from('fake-image-data');
      const result = await svcWithCdn.uploadFile(buffer, 'image/png');

      expect(result).toBe('https://cdn.example.com/uploads/test-uuid-1234.png');
    });

    it('should use custom folder', async () => {
      mockSend.mockResolvedValue({});

      const buffer = Buffer.from('fake-image-data');
      const result = await service.uploadFile(buffer, 'image/jpeg', 'avatars');

      expect(result).toBe('/api/upload/file/avatars/test-uuid-1234.jpg');
    });

    it('should throw BadRequestException for unsupported mime type', async () => {
      const buffer = Buffer.from('fake');
      await expect(
        service.uploadFile(buffer, 'application/pdf'),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.uploadFile(buffer, 'application/pdf'),
      ).rejects.toThrow('not allowed');
    });

    it('should throw BadRequestException for file too large (>5MB)', async () => {
      const buffer = Buffer.alloc(6 * 1024 * 1024); // 6MB
      await expect(service.uploadFile(buffer, 'image/png')).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.uploadFile(buffer, 'image/png')).rejects.toThrow(
        'too large',
      );
    });

    it('should throw BadRequestException when bucket not configured', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          UploadService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string, defaultVal?: string) => {
                if (key === 'AWS_S3_BUCKET') return '';
                return configValues[key] ?? defaultVal;
              }),
            },
          },
        ],
      }).compile();
      const svcNoBucket = module.get<UploadService>(UploadService);

      const buffer = Buffer.from('data');
      await expect(svcNoBucket.uploadFile(buffer, 'image/png')).rejects.toThrow(
        'S3 bucket not configured',
      );
    });
  });

  describe('uploadDocument', () => {
    it('should upload a PDF document', async () => {
      mockSend.mockResolvedValue({});

      const buffer = Buffer.from('fake-pdf');
      const result = await service.uploadDocument(buffer, 'application/pdf');

      expect(mockSend).toHaveBeenCalledTimes(1);
      expect(result).toBe('/api/upload/file/cvs/test-uuid-1234.pdf');
    });

    it('should upload a DOCX document', async () => {
      mockSend.mockResolvedValue({});

      const buffer = Buffer.from('fake-docx');
      const result = await service.uploadDocument(
        buffer,
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      );

      expect(result).toContain('.docx');
    });

    it('should throw for unsupported document type', async () => {
      const buffer = Buffer.from('data');
      await expect(service.uploadDocument(buffer, 'image/png')).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.uploadDocument(buffer, 'image/png')).rejects.toThrow(
        'not allowed',
      );
    });

    it('should throw for document too large (>10MB)', async () => {
      const buffer = Buffer.alloc(11 * 1024 * 1024);
      await expect(
        service.uploadDocument(buffer, 'application/pdf'),
      ).rejects.toThrow('too large');
    });

    it('should throw when bucket not configured', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          UploadService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string, defaultVal?: string) => {
                if (key === 'AWS_S3_BUCKET') return '';
                return configValues[key] ?? defaultVal;
              }),
            },
          },
        ],
      }).compile();
      const svcNoBucket = module.get<UploadService>(UploadService);

      const buffer = Buffer.from('data');
      await expect(
        svcNoBucket.uploadDocument(buffer, 'application/pdf'),
      ).rejects.toThrow('S3 bucket not configured');
    });
  });

  describe('getFileAsBase64', () => {
    it('should return base64 and mediaType for a proxy URL', async () => {
      const fileBuffer = Buffer.from('file-content');
      const asyncIterable = (async function* () {
        yield fileBuffer;
      })();
      mockSend.mockResolvedValue({
        Body: asyncIterable,
        ContentType: 'application/pdf',
      });

      const result = await service.getFileAsBase64(
        '/api/upload/file/cvs/test.pdf',
      );

      expect(result.base64).toBe(fileBuffer.toString('base64'));
      expect(result.mediaType).toBe('application/pdf');
    });

    it('should default mediaType to application/pdf when ContentType is missing', async () => {
      const fileBuffer = Buffer.from('file-content');
      const asyncIterable = (async function* () {
        yield fileBuffer;
      })();
      mockSend.mockResolvedValue({
        Body: asyncIterable,
        ContentType: undefined,
      });

      const result = await service.getFileAsBase64(
        '/api/upload/file/cvs/test.pdf',
      );

      expect(result.mediaType).toBe('application/pdf');
    });

    it('should throw BadRequestException for invalid URL', async () => {
      await expect(service.getFileAsBase64('not-a-valid-url')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('extractKeyFromUrl', () => {
    it('should extract key from proxy URL', () => {
      const key = service.extractKeyFromUrl('/api/upload/file/cvs/uuid.pdf');
      expect(key).toBe('cvs/uuid.pdf');
    });

    it('should extract key from CloudFront URL', () => {
      const key = service.extractKeyFromUrl(
        'https://cdn.example.com/avatars/uuid.jpg',
      );
      expect(key).toBe('avatars/uuid.jpg');
    });

    it('should return null for invalid URL', () => {
      const key = service.extractKeyFromUrl('not-a-url');
      expect(key).toBeNull();
    });
  });

  describe('getFile', () => {
    it('should return buffer and contentType from S3', async () => {
      const fileBuffer = Buffer.from('test-content');
      const asyncIterable = (async function* () {
        yield fileBuffer;
      })();
      mockSend.mockResolvedValue({
        Body: asyncIterable,
        ContentType: 'image/png',
      });

      const result = await service.getFile('uploads/test.png');

      expect(result.buffer).toEqual(fileBuffer);
      expect(result.contentType).toBe('image/png');
    });
  });

  describe('deleteFile', () => {
    it('should delete file from S3 by URL', async () => {
      mockSend.mockResolvedValue({});

      await service.deleteFile('https://cdn.example.com/uploads/test.png');

      expect(mockSend).toHaveBeenCalledTimes(1);
    });

    it('should not throw on invalid URL', async () => {
      await expect(service.deleteFile('invalid')).resolves.not.toThrow();
    });

    it('should not throw when S3 delete fails', async () => {
      mockSend.mockRejectedValue(new Error('S3 error'));

      await expect(
        service.deleteFile('https://cdn.example.com/uploads/test.png'),
      ).resolves.not.toThrow();
    });
  });
});
