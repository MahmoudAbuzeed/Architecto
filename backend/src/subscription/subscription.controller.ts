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
import type { Request, Response } from 'express';
import { SkipThrottle } from '@nestjs/throttler';
import { SubscriptionService } from './subscription.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('subscription')
export class SubscriptionController {
  constructor(private subscriptionService: SubscriptionService) {}

  /** Public — list available plans and top-ups */
  @Get('plans')
  getPlans() {
    return this.subscriptionService.getPlans();
  }

  /** Create a subscription checkout URL */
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

  /** Create a top-up one-time purchase checkout URL */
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

  /** Upgrade to a higher plan */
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

  /** Get current subscription */
  @Get()
  @UseGuards(JwtAuthGuard)
  async getSubscription(@CurrentUser('id') userId: string) {
    const subscription = await this.subscriptionService.getSubscription(userId);
    return { subscription };
  }

  /** Cancel subscription */
  @Post('cancel')
  @UseGuards(JwtAuthGuard)
  async cancelSubscription(@CurrentUser('id') userId: string) {
    return this.subscriptionService.cancelSubscription(userId);
  }

  /** Lemon Squeezy webhook — no auth, uses signature verification */
  @SkipThrottle()
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(@Req() req: Request, @Res() res: Response) {
    const signature = req.headers['x-signature'] as string;
    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

    if (!signature || !this.subscriptionService.verifyWebhookSignature(rawBody, signature)) {
      res.status(401).json({ error: 'Invalid signature' });
      return;
    }

    try {
      const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const eventName = payload.meta?.event_name;

      if (!eventName) {
        res.status(400).json({ error: 'Missing event name' });
        return;
      }

      await this.subscriptionService.handleWebhook(eventName, payload);
      res.json({ received: true });
    } catch (error) {
      res.status(500).json({ error: 'Webhook processing failed' });
    }
  }
}
