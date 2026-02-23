import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { RepositoryService } from './repository.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('repositories')
@UseGuards(JwtAuthGuard)
export class RepositoryController {
  constructor(private repositoryService: RepositoryService) {}

  @Get()
  getMyRepositories(@CurrentUser('id') userId: string) {
    return this.repositoryService.getMyRepositories(userId);
  }

  @Post()
  createRepository(
    @CurrentUser('id') userId: string,
    @Body('name') name: string,
    @Body('provider') provider?: string,
    @Body('fullName') fullName?: string,
  ) {
    if (!name?.trim()) {
      throw new BadRequestException('Repository name is required');
    }
    return this.repositoryService.createRepository(
      userId,
      name.trim(),
      provider || 'github',
      fullName,
    );
  }

  @Get(':id')
  getRepository(
    @Param('id') repoId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.repositoryService.getRepository(repoId, userId);
  }

  @Get(':id/analyses')
  getRepositoryAnalyses(
    @Param('id') repoId: string,
    @CurrentUser('id') userId: string,
    @Query('limit') limit?: string,
  ) {
    return this.repositoryService.getRepositoryAnalyses(
      repoId,
      userId,
      limit ? parseInt(limit, 10) : 30,
    );
  }

  @Delete(':id')
  deleteRepository(
    @Param('id') repoId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.repositoryService.deleteRepository(repoId, userId);
  }
}
