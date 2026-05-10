import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { CareerPathService, CareerPathTopicInput } from './career-path.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CareerLevel, LearnCategory } from '@prisma/client';

@Controller('career-paths')
@UseGuards(JwtAuthGuard)
export class CareerPathController {
  constructor(private careerPathService: CareerPathService) {}

  @Post()
  createCareerPath(
    @CurrentUser('id') userId: string,
    @Body()
    body: {
      name: string;
      description?: string;
      teamId?: string;
      topics?: CareerPathTopicInput[];
    },
  ) {
    return this.careerPathService.createCareerPath(userId, body);
  }

  @Get()
  getMyCareerPaths(@CurrentUser('id') userId: string) {
    return this.careerPathService.getMyCareerPaths(userId);
  }

  @Post('generate')
  generatePath(
    @CurrentUser('id') userId: string,
    @Body()
    body: {
      track: LearnCategory;
      currentLevel: CareerLevel;
      targetLevel: CareerLevel;
      goal?: string;
    },
  ) {
    return this.careerPathService.generatePath(
      userId,
      body.track,
      body.currentLevel,
      body.targetLevel,
      body.goal,
    );
  }

  @Post('generate/save')
  saveGeneratedPath(
    @CurrentUser('id') userId: string,
    @Body()
    pathData: Parameters<CareerPathService['saveGeneratedPath']>[1],
  ) {
    return this.careerPathService.saveGeneratedPath(userId, pathData);
  }

  @Get('team/:teamId')
  getTeamCareerPaths(
    @CurrentUser('id') userId: string,
    @Param('teamId') teamId: string,
  ) {
    return this.careerPathService.getTeamCareerPaths(teamId, userId);
  }

  @Get(':id')
  getCareerPathById(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.careerPathService.getCareerPathById(id, userId);
  }

  @Patch(':id')
  updateCareerPath(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() body: { name?: string; description?: string },
  ) {
    return this.careerPathService.updateCareerPath(id, userId, body);
  }

  @Put(':id/topics')
  updateTopics(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() body: { topics: CareerPathTopicInput[] },
  ) {
    return this.careerPathService.updateTopics(id, userId, body.topics);
  }

  @Post(':id/assign')
  assignUsers(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() body: { userIds: string[] },
  ) {
    return this.careerPathService.assignUsers(id, userId, body.userIds);
  }

  @Delete(':id/assign/:targetUserId')
  unassignUser(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Param('targetUserId') targetUserId: string,
  ) {
    return this.careerPathService.unassignUser(id, userId, targetUserId);
  }

  @Get(':id/progress')
  getProgress(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.careerPathService.getCareerPathProgress(id, userId);
  }

  @Post(':id/progress')
  updateProgress(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() body: { completedTopicSlug: string },
  ) {
    return this.careerPathService.updateProgress(
      id,
      userId,
      body.completedTopicSlug,
    );
  }

  @Delete(':id')
  deleteCareerPath(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.careerPathService.deleteCareerPath(id, userId);
  }
}
