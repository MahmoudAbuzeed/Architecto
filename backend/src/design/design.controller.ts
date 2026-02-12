import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { DesignService } from './design.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('designs')
@UseGuards(JwtAuthGuard)
export class DesignController {
  constructor(private designService: DesignService) {}

  @Get()
  getUserDesigns(@CurrentUser('id') userId: string) {
    return this.designService.getUserDesigns(userId);
  }

  @Get(':sessionId')
  getDesign(
    @Param('sessionId') sessionId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.designService.getDesign(sessionId, userId);
  }

  @Get(':sessionId/versions')
  getVersions(
    @Param('sessionId') sessionId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.designService.getVersions(sessionId, userId);
  }

  @Get(':sessionId/versions/:versionId')
  getVersion(
    @Param('sessionId') sessionId: string,
    @Param('versionId') versionId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.designService.getVersion(sessionId, versionId, userId);
  }

  @Post(':sessionId/versions/:versionId/restore')
  restoreVersion(
    @Param('sessionId') sessionId: string,
    @Param('versionId') versionId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.designService.restoreVersion(sessionId, versionId, userId);
  }
}
