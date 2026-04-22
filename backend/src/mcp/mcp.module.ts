import { Module } from '@nestjs/common';
import { McpController } from './mcp.controller';
import { McpService } from './mcp.service';
import { GalleryModule } from '../gallery/gallery.module';
import { TemplateModule } from '../template/template.module';

@Module({
  imports: [GalleryModule, TemplateModule],
  controllers: [McpController],
  providers: [McpService],
})
export class McpModule {}
