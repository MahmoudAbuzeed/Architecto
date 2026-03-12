import { Module } from '@nestjs/common';
import { UploadService } from './upload.service';
import { UploadController } from './upload.controller';
import { FileProxyController } from './file-proxy.controller';

@Module({
  controllers: [UploadController, FileProxyController],
  providers: [UploadService],
  exports: [UploadService],
})
export class UploadModule {}
