import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
  ForbiddenException,
  Headers,
  Logger,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { SkipThrottle } from '@nestjs/throttler';
import { SubscriptionService } from './subscription.service';
import { LemonSqueezyService } from './lemonsqueezy.service';
import { FeatureFlagService } from '../feature-flag/feature-flag.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('subscription')
export class SubscriptionController {
  private readonly logger = new Logger(SubscriptionController.name);

  constructor(
    private subscriptionService: SubscriptionService,
    private lemonSqueezyService: LemonSqueezyService,
    private featureFlags: FeatureFlagService,
  ) {}

  /**
   * Hard kill-switch for the payment path while we migrate off Lemon Squeezy.
   * Fail-closed and NO admin bypass: if the `subscription` flag isn't explicitly
   * enabled, nobody (including admins) can create a real checkout. Re-enable via
   * the admin Feature Flags UI once a trusted provider is wired up.
   */
  private assertPaymentsEnabled() {
    if (!this.featureFlags.isExplicitlyEnabled('subscription')) {
      throw new ForbiddenException('Payments are currently disabled');
    }
  }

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
    this.assertPaymentsEnabled();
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
    this.assertPaymentsEnabled();
    if (!topUpSlug) {
      throw new BadRequestException('topUpSlug is required');
    }
    const url = await this.subscriptionService.createTopUpCheckout(
      userId,
      topUpSlug,
    );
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
    this.logger.log(
      `Webhook received: hasBody=${!!body}, hasSignature=${!!signature}, hasRawBody=${!!req.rawBody}`,
    );

    if (!body || Object.keys(body).length === 0) {
      this.logger.error('Webhook rejected: empty body');
      throw new BadRequestException('Empty webhook body');
    }

    // Verify HMAC signature if a raw body is available
    const rawBody = req.rawBody;
    if (rawBody && signature) {
      const valid = this.lemonSqueezyService.verifyWebhookSignature(
        rawBody,
        signature,
      );
      if (!valid) {
        this.logger.error(
          `Webhook rejected: invalid signature (rawBody length=${rawBody.length}, signature=${signature.substring(0, 16)}...)`,
        );
        throw new BadRequestException('Invalid webhook signature');
      }
      this.logger.log('Webhook signature verified successfully');
    } else {
      this.logger.warn(
        `Webhook signature check skipped: rawBody=${!!rawBody}, signature=${!!signature}`,
      );
    }

    const event = this.lemonSqueezyService.parseWebhookEvent(body);
    this.logger.log(`Webhook event: ${event.eventName}`);
    await this.subscriptionService.handleLemonSqueezyWebhook(event);

    return { received: true };
  }
}
