import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { StudyBuddyService } from './study-buddy.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('learn/buddies')
@UseGuards(JwtAuthGuard)
export class StudyBuddyController {
  constructor(private readonly buddy: StudyBuddyService) {}

  @Get()
  getBuddies(@CurrentUser('id') userId: string) {
    return this.buddy.getBuddies(userId);
  }

  @Post('invite')
  invite(@CurrentUser('id') userId: string) {
    return this.buddy.sendInvite(userId);
  }

  @Post('accept')
  accept(
    @CurrentUser('id') userId: string,
    @Body() body: { inviteCode: string },
  ) {
    return this.buddy.acceptInvite(userId, body.inviteCode);
  }

  @Post(':id/nudge')
  nudge(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.buddy.nudge(userId, id);
  }

  @Delete(':id')
  remove(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.buddy.remove(userId, id);
  }
}
