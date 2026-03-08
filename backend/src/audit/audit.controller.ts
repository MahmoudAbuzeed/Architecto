import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../common/guards/admin.guard';
import { AuditService } from './audit.service';

@Controller('audit')
@UseGuards(AdminGuard)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('logs')
  getAuditLogs(
    @Query('userId') userId?: string,
    @Query('action') action?: string,
    @Query('resource') resource?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.auditService.getAuditLogs({
      userId,
      action,
      resource,
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
    });
  }

  @Get('logs/user/:id')
  getUserAuditTrail(
    @Param('id') id: string,
    @Query('limit') limit?: string,
  ) {
    return this.auditService.getUserAuditTrail(id, limit ? +limit : undefined);
  }
}
