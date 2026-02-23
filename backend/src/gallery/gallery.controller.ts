import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import { GalleryService } from './gallery.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PublishDesignDto } from './dto/publish-design.dto';

@Controller('gallery')
export class GalleryController {
  constructor(private galleryService: GalleryService) {}

  @Get()
  browse(
    @Query('category') category?: string,
    @Query('sort') sort?: 'popular' | 'recent' | 'most-forked',
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.galleryService.browse({
      category,
      sort,
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      search,
    });
  }

  @Get(':slug')
  getBySlug(@Param('slug') slug: string) {
    return this.galleryService.getBySlug(slug);
  }

  @Post('publish')
  @UseGuards(JwtAuthGuard)
  publish(
    @Body() dto: PublishDesignDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.galleryService.publish(dto, userId);
  }

  @Post(':slug/fork')
  @UseGuards(JwtAuthGuard)
  fork(
    @Param('slug') slug: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.galleryService.fork(slug, userId);
  }

  @Post(':slug/like')
  @UseGuards(JwtAuthGuard)
  like(
    @Param('slug') slug: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.galleryService.like(slug, userId);
  }

  @Delete(':slug/like')
  @UseGuards(JwtAuthGuard)
  unlike(
    @Param('slug') slug: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.galleryService.unlike(slug, userId);
  }

  @Get(':slug/liked')
  @UseGuards(JwtAuthGuard)
  isLiked(
    @Param('slug') slug: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.galleryService.isLiked(slug, userId);
  }

  // ─── Gallery Comments ──────────────────────────────────────────────

  @Get(':slug/comments')
  getComments(@Param('slug') slug: string) {
    return this.galleryService.getComments(slug);
  }

  @Get(':slug/comments/count')
  getCommentCount(@Param('slug') slug: string) {
    return this.galleryService.getCommentCount(slug);
  }

  @Post(':slug/comments')
  @UseGuards(JwtAuthGuard)
  addComment(
    @Param('slug') slug: string,
    @CurrentUser('id') userId: string,
    @Body('content') content: string,
    @Body('parentId') parentId?: string,
  ) {
    return this.galleryService.addComment(slug, userId, content, parentId);
  }

  @Delete('comments/:commentId')
  @UseGuards(JwtAuthGuard)
  deleteComment(
    @Param('commentId') commentId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.galleryService.deleteComment(commentId, userId);
  }
}
