import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { WhiteboardService } from './whiteboard.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { FeatureFlagGuard } from '../common/guards/feature-flag.guard';
import { RequireFeature } from '../common/decorators/require-feature.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { WhiteboardPermission } from '@prisma/client';

@Controller()
@UseGuards(JwtAuthGuard, FeatureFlagGuard)
@RequireFeature('whiteboard')
export class WhiteboardController {
  constructor(private whiteboardService: WhiteboardService) {}

  @Post('teams/:teamId/whiteboards')
  createWhiteboard(
    @Param('teamId') teamId: string,
    @CurrentUser('id') userId: string,
    @Body('title') title: string,
  ) {
    return this.whiteboardService.createWhiteboard(
      teamId,
      userId,
      title || 'Untitled Whiteboard',
    );
  }

  @Get('teams/:teamId/whiteboards')
  getTeamWhiteboards(
    @Param('teamId') teamId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.whiteboardService.getTeamWhiteboards(teamId, userId);
  }

  @Get('whiteboards/:id')
  getWhiteboard(
    @Param('id') whiteboardId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.whiteboardService.getWhiteboard(whiteboardId, userId);
  }

  @Patch('whiteboards/:id')
  updateWhiteboard(
    @Param('id') whiteboardId: string,
    @CurrentUser('id') userId: string,
    @Body('title') title: string,
  ) {
    return this.whiteboardService.updateWhiteboard(whiteboardId, userId, title);
  }

  @Patch('whiteboards/:id/data')
  saveWhiteboardData(
    @Param('id') whiteboardId: string,
    @CurrentUser('id') userId: string,
    @Body('data') data: object,
  ) {
    return this.whiteboardService.saveWhiteboardData(
      whiteboardId,
      userId,
      data,
    );
  }

  @Delete('whiteboards/:id')
  deleteWhiteboard(
    @Param('id') whiteboardId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.whiteboardService.deleteWhiteboard(whiteboardId, userId);
  }

  @Post('whiteboards/:id/access')
  setAccess(
    @Param('id') whiteboardId: string,
    @CurrentUser('id') userId: string,
    @Body() body: { userId: string; permission: WhiteboardPermission },
  ) {
    return this.whiteboardService.setAccess(
      whiteboardId,
      userId,
      body.userId,
      body.permission,
    );
  }

  @Get('whiteboards/:id/members')
  getWhiteboardMembers(
    @Param('id') whiteboardId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.whiteboardService.getWhiteboardTeamMembers(
      whiteboardId,
      userId,
    );
  }

  @Delete('whiteboards/:id/access/:targetUserId')
  revokeAccess(
    @Param('id') whiteboardId: string,
    @Param('targetUserId') targetUserId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.whiteboardService.revokeAccess(
      whiteboardId,
      userId,
      targetUserId,
    );
  }
}
