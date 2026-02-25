import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  Res,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
// Express types used via @Req()/@Res() decorators
import { SkipThrottle } from '@nestjs/throttler';
import { SubscriptionService } from './subscription.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('subscription')
export class SubscriptionController {
  constructor(private subscriptionService: SubscriptionService) {}

  @Get('plans')
  getPlans() {
    return this.subscriptionService.getPlans();
  }

  @Post('checkout')
  @UseGuards(JwtAuthGuard)
  async createCheckout(
    @CurrentUser('id') userId: string,
    @Body('planSlug') planSlug: string,
    @Body('billing') billing?: 'monthly' | 'annual',
  ) {
    if (!planSlug) {
      throw new BadRequestException('planSlug is required');
    }
    const url = await this.subscriptionService.createCheckoutUrl(userId, planSlug, billing || 'monthly');
    return { checkoutUrl: url };
  }

  @Post('topup')
  @UseGuards(JwtAuthGuard)
  async createTopUpCheckout(
    @CurrentUser('id') userId: string,
    @Body('topUpSlug') topUpSlug: string,
  ) {
    if (!topUpSlug) {
      throw new BadRequestException('topUpSlug is required');
    }
    const url = await this.subscriptionService.createTopUpCheckout(userId, topUpSlug);
    return { checkoutUrl: url };
  }

  @Post('upgrade')
  @UseGuards(JwtAuthGuard)
  async upgradeSubscription(
    @CurrentUser('id') userId: string,
    @Body('planSlug') planSlug: string,
  ) {
    if (!planSlug) {
      throw new BadRequestException('planSlug is required');
    }
    const result = await this.subscriptionService.upgradeSubscription(userId, planSlug);
    return { message: result };
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async getSubscription(@CurrentUser('id') userId: string) {
    const subscription = await this.subscriptionService.getSubscription(userId);
    return { subscription };
  }

  @Post('cancel')
  @UseGuards(JwtAuthGuard)
  async cancelSubscription(@CurrentUser('id') userId: string) {
    return this.subscriptionService.cancelSubscription(userId);
  }

  @SkipThrottle()
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(@Req() req: any, @Res() res: any) {
    const signature = req.headers['stripe-signature'] as string;

    if (!signature) {
      res.status(400).json({ error: 'Missing stripe-signature header' });
      return;
    }

    try {
      const rawBody = req.rawBody as Buffer;
      if (!rawBody) {
        res.status(400).json({ error: 'Raw body not available — ensure rawBody is enabled in NestFactory' });
        return;
      }

      const event = this.subscriptionService.constructWebhookEvent(rawBody, signature);
      await this.subscriptionService.handleWebhook(event);
      res.json({ received: true });
    } catch (error: any) {
      res.status(400).json({ error: `Webhook error: ${error.message}` });
    }
  }
}
