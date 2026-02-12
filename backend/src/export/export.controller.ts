import { Controller, Post, Param, Body, UseGuards } from '@nestjs/common';
import { ExportService } from './export.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('designs')
@UseGuards(JwtAuthGuard)
export class ExportController {
  constructor(private exportService: ExportService) {}

  @Post(':sessionId/export')
  exportDesign(
    @Param('sessionId') sessionId: string,
    @Body('format') format: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.exportService.exportDesign(sessionId, userId, format);
  }
}
