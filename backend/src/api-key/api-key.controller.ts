import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiKeyService } from './api-key.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreateApiKeyDto } from './dto/create-api-key.dto';

@Controller('api-keys')
@UseGuards(JwtAuthGuard)
export class ApiKeyController {
  constructor(private apiKeyService: ApiKeyService) {}

  @Post()
  create(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateApiKeyDto,
  ) {
    return this.apiKeyService.createKey(userId, dto.name, dto.scopes);
  }

  @Get()
  list(@CurrentUser('id') userId: string) {
    return this.apiKeyService.listKeys(userId);
  }

  @Delete(':id')
  revoke(
    @CurrentUser('id') userId: string,
    @Param('id') keyId: string,
  ) {
    return this.apiKeyService.revokeKey(userId, keyId);
  }
}
