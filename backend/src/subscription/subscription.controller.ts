import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
  ForbiddenException,
  Logger,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { SkipThrottle } from '@nestjs/throttler';
import { SubscriptionService } from './subscription.service';
import { PaymentProviderRegistry } from './providers/payment-provider.registry';
import {
  PAYMENT_PROVIDER_IDS,
  PaymentProviderId,
} from './providers/payment-provider.interface';
import { FeatureFlagService } from '../feature-flag/feature-flag.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('subscription')
export class SubscriptionController {
  private readonly logger = new Logger(SubscriptionController.name);

  constructor(
    private subscriptionService: SubscriptionService,
    private registry: PaymentProviderRegistry,
    private featureFlags: FeatureFlagService,
  ) {}

  /**
   * Resolve + validate a requested provider, and assert payments are enabled.
   * Fail-closed: requires BOTH the master `subscription` flag and the chosen
   * provider's own flag to be explicitly enabled. No admin bypass.
   */
  private assertEnabledProvider(provider: string): PaymentProviderId {
    if (!this.featureFlags.isExplicitlyEnabled('subscription')) {
      throw new ForbiddenException('Payments are currently disabled');
    }
    if (!PAYMENT_PROVIDER_IDS.includes(provider as PaymentProviderId)) {
      throw new BadRequestException(`Unknown payment provider: ${provider}`);
    }
    const id = provider as PaymentProviderId;
    if (!this.registry.isProviderEnabled(id)) {
      throw new ForbiddenException(`Provider ${id} is not available`);
    }
    return id;
  }

  @Get('plans')
  getPlans() {
    return this.subscriptionService.getPlans();
  }

  /** Public — the frontend uses this to render the provider picker. */
  @Get('providers')
  getProviders() {
    return { providers: this.registry.getEnabledProviders() };
  }

  @Post('checkout')
  @UseGuards(JwtAuthGuard)
  async createCheckout(
    @CurrentUser('id') userId: string,
    @Body('planSlug') planSlug: string,
    @Body('provider') provider: string,
    @Body('billing') billing?: 'monthly' | 'annual',
  ) {
    const providerId = this.assertEnabledProvider(provider);
    if (!planSlug) {
      throw new BadRequestException('planSlug is required');
    }
    const url = await this.subscriptionService.createCheckoutUrl(
      userId,
      planSlug,
      billing || 'monthly',
      providerId,
    );
    return { checkoutUrl: url };
  }

  @Post('topup')
  @UseGuards(JwtAuthGuard)
  async createTopUpCheckout(
    @CurrentUser('id') userId: string,
    @Body('topUpSlug') topUpSlug: string,
    @Body('provider') provider: string,
  ) {
    const providerId = this.assertEnabledProvider(provider);
    if (!topUpSlug) {
      throw new BadRequestException('topUpSlug is required');
    }
    const url = await this.subscriptionService.createTopUpCheckout(
      userId,
      topUpSlug,
      providerId,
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

  // ─── Webhooks ──────────────────────────────────────────────────────────────
  // Webhooks are intentionally NOT feature-flag-gated: a provider can be toggled
  // off in the admin UI while in-flight transactions still fire callbacks that
  // must settle credits, otherwise paid users would silently lose them.

  @SkipThrottle()
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleLemonSqueezyWebhookLegacy(
    @Req() req: Request & { rawBody?: Buffer },
    @Body() body: Record<string, unknown>,
  ) {
    return this.processWebhook('LEMON_SQUEEZY', req, body);
  }

  @SkipThrottle()
  @Post('webhook/:provider')
  @HttpCode(HttpStatus.OK)
  async handleProviderWebhook(
    @Param('provider') providerParam: string,
    @Req() req: Request & { rawBody?: Buffer },
    @Body() body: Record<string, unknown>,
  ) {
    const map: Record<string, PaymentProviderId> = {
      lemonsqueezy: 'LEMON_SQUEEZY',
      stripe: 'STRIPE',
      paddle: 'PADDLE',
      paymob: 'PAYMOB',
      revenuecat: 'APPLE',
      apple: 'APPLE',
    };
    const providerId = map[providerParam.toLowerCase()];
    if (!providerId) {
      throw new BadRequestException(
        `Unknown webhook provider: ${providerParam}`,
      );
    }
    return this.processWebhook(providerId, req, body);
  }

  private async processWebhook(
    providerId: PaymentProviderId,
    req: Request & { rawBody?: Buffer },
    body: Record<string, unknown>,
  ) {
    if (!body || Object.keys(body).length === 0) {
      this.logger.error(`${providerId} webhook rejected: empty body`);
      throw new BadRequestException('Empty webhook body');
    }

    const provider = this.registry.get(providerId);
    const headers = req.headers as Record<string, string | undefined>;
    // Paymob delivers its HMAC as a query param; forward it as a header.
    if (providerId === 'PAYMOB' && typeof req.query?.hmac === 'string') {
      headers['x-paymob-hmac'] = req.query.hmac;
    }

    const rawBody = req.rawBody;
    if (rawBody) {
      const valid = provider.verifyWebhookSignature(rawBody, headers, body);
      if (!valid) {
        this.logger.error(`${providerId} webhook rejected: invalid signature`);
        throw new BadRequestException('Invalid webhook signature');
      }
    } else {
      this.logger.warn(
        `${providerId} webhook signature check skipped: no rawBody`,
      );
    }

    const event = provider.parseWebhookEvent(body, headers);
    this.logger.log(`${providerId} webhook event: ${event.type}`);
    await this.subscriptionService.handleProviderWebhook(event);
    return { received: true };
  }
}
