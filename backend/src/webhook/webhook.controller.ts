import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { WebhookService } from './webhook.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreateWebhookDto } from './dto/create-webhook.dto';

@Controller('webhooks')
@UseGuards(JwtAuthGuard)
export class WebhookController {
  constructor(private webhookService: WebhookService) {}

  @Post()
  create(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateWebhookDto,
  ) {
    return this.webhookService.createEndpoint(userId, dto.url, dto.events);
  }

  @Get()
  list(@CurrentUser('id') userId: string) {
    return this.webhookService.listEndpoints(userId);
  }

  @Delete(':id')
  delete(
    @CurrentUser('id') userId: string,
    @Param('id') endpointId: string,
  ) {
    return this.webhookService.deleteEndpoint(userId, endpointId);
  }

  @Get(':id/deliveries')
  getDeliveries(
    @Param('id') endpointId: string,
    @Query('limit') limit?: string,
  ) {
    return this.webhookService.getDeliveries(
      endpointId,
      limit ? parseInt(limit, 10) : undefined,
    );
  }
}
