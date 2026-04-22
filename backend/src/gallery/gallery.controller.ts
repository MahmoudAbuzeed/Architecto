import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  Body,
  Res,
  Header,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { GalleryService } from './gallery.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PublishDesignDto } from './dto/publish-design.dto';

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

@ApiTags('gallery')
@Controller('gallery')
export class GalleryController {
  constructor(
    private galleryService: GalleryService,
    private configService: ConfigService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Browse public gallery of published system designs' })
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

  @Get(':slug/og')
  @Header('Content-Type', 'text/html')
  async getOgMeta(@Param('slug') slug: string, @Res() res: Response) {
    const design = await this.galleryService.getBySlug(slug);
    const frontendUrl = this.configService.get('FRONTEND_URL', 'http://localhost:5173');
    const title = escapeHtml(design.title);
    const description = escapeHtml((design.description || '').slice(0, 200));
    const url = `${frontendUrl}/gallery/${design.slug}`;

    res.send(`<!DOCTYPE html>
<html><head>
<meta charset="utf-8"/>
<title>${title} | Architecto Gallery</title>
<meta name="description" content="${description}"/>
<meta property="og:type" content="article"/>
<meta property="og:title" content="${title} | Architecto Gallery"/>
<meta property="og:description" content="${description}"/>
<meta property="og:url" content="${url}"/>
<meta property="og:image" content="${frontendUrl}/og-image.png"/>
<meta property="og:site_name" content="Architecto"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:title" content="${title} | Architecto Gallery"/>
<meta name="twitter:description" content="${description}"/>
<meta name="twitter:image" content="${frontendUrl}/og-image.png"/>
<meta http-equiv="refresh" content="0;url=${url}"/>
</head><body>Redirecting to <a href="${url}">${title}</a>...</body></html>`);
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
