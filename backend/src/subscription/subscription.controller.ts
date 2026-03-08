import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
  Headers,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { SkipThrottle } from '@nestjs/throttler';
import { SubscriptionService } from './subscription.service';
import { LemonSqueezyService } from './lemonsqueezy.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('subscription')
export class SubscriptionController {
  constructor(
    private subscriptionService: SubscriptionService,
    private lemonSqueezyService: LemonSqueezyService,
  ) {}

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
    const url = await this.subscriptionService.createCheckoutUrl(
      userId,
      planSlug,
      billing || 'monthly',
    );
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

  @Get()
  @UseGuards(JwtAuthGuard)
  async getSubscription(@CurrentUser('id') userId: string) {
    const subscription = await this.subscriptionService.getSubscription(userId);
    return { subscription };
  }

  @Get('invoices')
  @UseGuards(JwtAuthGuard)
  async getInvoices(@CurrentUser('id') userId: string) {
    return this.subscriptionService.getInvoicePortalUrl(userId);
  }

  @Post('cancel')
  @UseGuards(JwtAuthGuard)
  async cancelSubscription(@CurrentUser('id') userId: string) {
    return this.subscriptionService.cancelSubscription(userId);
  }

  /**
   * Lemon Squeezy webhook endpoint.
   * LS sends a POST with JSON body and HMAC-SHA256 signature in the X-Signature header.
   * We verify the signature against the raw request body, then process the event.
   */
  @SkipThrottle()
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Req() req: Request & { rawBody?: Buffer },
    @Headers('x-signature') signature: string,
    @Body() body: Record<string, unknown>,
  ) {
    if (!body || Object.keys(body).length === 0) {
      throw new BadRequestException('Empty webhook body');
    }

    // Verify HMAC signature if a raw body is available
    const rawBody = req.rawBody;
    if (rawBody && signature) {
      const valid = this.lemonSqueezyService.verifyWebhookSignature(rawBody, signature);
      if (!valid) {
        throw new BadRequestException('Invalid webhook signature');
      }
    }

    const event = this.lemonSqueezyService.parseWebhookEvent(body);
    await this.subscriptionService.handleLemonSqueezyWebhook(event);

    return { received: true };
  }
}
