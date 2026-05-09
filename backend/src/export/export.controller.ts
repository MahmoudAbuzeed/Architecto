import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { ExportService } from './export.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('designs')
@UseGuards(JwtAuthGuard)
export class ExportController {
  constructor(private exportService: ExportService) {}

  @Get(':sessionId/pdf')
  async exportPdf(
    @Param('sessionId') sessionId: string,
    @CurrentUser('id') userId: string,
    @Res() res: Response,
  ) {
    const { html, filename } = await this.exportService.generateDesignPdf(
      sessionId,
      userId,
    );
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(html);
  }

  @Post(':sessionId/export')
  exportDesign(
    @Param('sessionId') sessionId: string,
    @Body('format') format: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.exportService.exportDesign(sessionId, userId, format);
  }
}
