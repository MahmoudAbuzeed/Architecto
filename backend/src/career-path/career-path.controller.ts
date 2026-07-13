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
  Res,
  Logger,
} from '@nestjs/common';
import { SkipThrottle, Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { CareerPathService, CareerPathTopicInput } from './career-path.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { startSse, writeSseError } from '../common/sse.util';
import { CareerLevel, LearnCategory } from '@prisma/client';

@Controller('career-paths')
@UseGuards(JwtAuthGuard)
export class CareerPathController {
  private readonly logger = new Logger(CareerPathController.name);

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

  // Idempotent list read loaded on the Career Paths page (and prefetched
  // elsewhere) alongside other parallel reads; relax `short` so normal fan-out
  // doesn't trip the global 3/1s throttle.
  @Throttle({ short: { limit: 30, ttl: 1000 } })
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

  // Streaming twin of POST generate. Generating a full curriculum can outlast
  // CloudFront's 60s origin idle timeout, which kills the non-streaming call
  // with a 504. SSE + the startSse heartbeat keeps bytes flowing so the
  // connection never idles; the parsed path arrives in the terminal frame.
  @SkipThrottle()
  @Post('generate/stream')
  async generatePathStream(
    @CurrentUser('id') userId: string,
    @Body()
    body: {
      track: LearnCategory;
      currentLevel: CareerLevel;
      targetLevel: CareerLevel;
      goal?: string;
    },
    @Res() res: Response,
  ) {
    const heartbeat = startSse(res);
    try {
      for await (const event of this.careerPathService.streamGeneratePath(
        userId,
        body.track,
        body.currentLevel,
        body.targetLevel,
        body.goal,
      )) {
        if (event.type === 'done') {
          res.write(
            `data: ${JSON.stringify({ done: true, path: event.path })}\n\n`,
          );
        }
      }
    } catch (err: unknown) {
      writeSseError(res, err, this.logger);
    } finally {
      clearInterval(heartbeat);
      res.end();
    }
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
