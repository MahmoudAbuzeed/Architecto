import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { LearnScheduleService } from './learn-schedule.service';
import {
  BulkCreateScheduleDto,
  CreateScheduleDto,
  ListScheduleQueryDto,
  UpdateScheduleDto,
} from './dto/learn-schedule.dto';

@UseGuards(JwtAuthGuard)
@Controller('learn/schedule')
export class LearnScheduleController {
  constructor(private readonly svc: LearnScheduleService) {}

  @Get()
  list(
    @CurrentUser('id') userId: string,
    @Query() query: ListScheduleQueryDto,
  ) {
    return this.svc.list(userId, query.from, query.to);
  }

  @Get('activity')
  activity(
    @CurrentUser('id') userId: string,
    @Query() query: ListScheduleQueryDto,
  ) {
    return this.svc.getActivity(userId, query.from, query.to);
  }

  @Post()
  create(@CurrentUser('id') userId: string, @Body() dto: CreateScheduleDto) {
    return this.svc.create(userId, dto);
  }

  @Post('bulk')
  bulkCreate(
    @CurrentUser('id') userId: string,
    @Body() dto: BulkCreateScheduleDto,
  ) {
    return this.svc.bulkCreate(userId, dto);
  }

  @Patch(':id')
  update(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateScheduleDto,
  ) {
    return this.svc.update(userId, id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.svc.remove(userId, id);
  }
}
