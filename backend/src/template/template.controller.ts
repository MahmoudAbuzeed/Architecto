import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { TemplateService } from './template.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('templates')
export class TemplateController {
  constructor(private templateService: TemplateService) {}

  @Get()
  @SkipThrottle()
  findAll(
    @Query('category') category?: string,
    @Query('tag') tag?: string,
  ) {
    return this.templateService.findAll(category, tag);
  }

  @Get('featured')
  @SkipThrottle()
  findFeatured() {
    return this.templateService.findFeatured();
  }

  @Get(':id')
  @SkipThrottle()
  findById(@Param('id') id: string) {
    return this.templateService.findById(id);
  }

  @Post(':id/use')
  @UseGuards(JwtAuthGuard)
  useTemplate(@Param('id') id: string) {
    return this.templateService.useTemplate(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Body() dto: CreateTemplateDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.templateService.create(dto, userId);
  }
}
