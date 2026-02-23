import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { CreditsService } from '../credits/credits.service';
import { CreditTransactionType, SubscriptionStatus } from '@prisma/client';
import {
  PLANS,
  TOP_UPS,
  getPlanBySlug,
  getPlanByVariantId,
  getTopUpByVariantId,
} from './plans.config';
import {
  lemonSqueezySetup,
  createCheckout,
  cancelSubscription as lsCancelSubscription,
  updateSubscription,
} from '@lemonsqueezy/lemonsqueezy.js';
import * as crypto from 'crypto';
import { MailService } from '../mail/mail.service';

@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger(SubscriptionService.name);

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private creditsService: CreditsService,
    private mailService: MailService,
  ) {
    // Initialize Lemon Squeezy SDK
    const apiKey = this.configService.get<string>('LEMONSQUEEZY_API_KEY');
    if (apiKey) {
      lemonSqueezySetup({ apiKey });
    }
  }

  getPlans() {
    return {
      plans: PLANS.map((p) => ({
        slug: p.slug,
        name: p.name,
        description: p.description,
        price: p.price,
        offerPrice: p.offerPrice,
        annualPrice: p.annualPrice,
        credits: p.credits,
        creditsPerSeat: p.creditsPerSeat,
        features: p.features,
        limits: p.limits,
      })),
      topUps: TOP_UPS.map((t) => ({
        slug: t.slug,
        name: t.name,
        price: t.price,
        credits: t.credits,
      })),
    };
  }

  async createCheckoutUrl(userId: string, planSlug: string, billing: 'monthly' | 'annual' = 'monthly'): Promise<string> {
    const plan = getPlanBySlug(planSlug);
    if (!plan) {
      throw new BadRequestException(`Invalid plan: ${planSlug}`);
    }

    const envKey = billing === 'annual' && plan.annualVariantEnvKey
      ? plan.annualVariantEnvKey
      : plan.variantEnvKey;

    const variantId = this.configService.get<string>(envKey);
    const storeId = this.configService.get<string>('LEMONSQUEEZY_STORE_ID');

    if (!variantId || !storeId) {
      throw new BadRequestException('Payment configuration is incomplete');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { data, error } = await createCheckout(storeId, variantId, {
      checkoutData: {
        email: user.email,
        name: user.name,
        custom: {
          user_id: userId,
          plan_slug: planSlug,
          billing,
        },
      },
      productOptions: {
        redirectUrl: `${this.configService.get('FRONTEND_URL', 'http://localhost:5173')}/dashboard?checkout=success`,
      },
    });

    if (error) {
      this.logger.error('Failed to create checkout', error);
      throw new BadRequestException('Failed to create checkout session');
    }

    return data.data.attributes.url;
  }

  async createTopUpCheckout(userId: string, topUpSlug: string): Promise<string> {
    const topUp = TOP_UPS.find((t) => t.slug === topUpSlug);
    if (!topUp) {
      throw new BadRequestException(`Invalid top-up: ${topUpSlug}`);
    }

    const variantId = this.configService.get<string>(topUp.variantEnvKey);
    const storeId = this.configService.get<string>('LEMONSQUEEZY_STORE_ID');

    if (!variantId || !storeId) {
      throw new BadRequestException('Payment configuration is incomplete');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { data, error } = await createCheckout(storeId, variantId, {
      checkoutData: {
        email: user.email,
        name: user.name,
        custom: {
          user_id: userId,
          topup_slug: topUpSlug,
        },
      },
      productOptions: {
        redirectUrl: `${this.configService.get('FRONTEND_URL', 'http://localhost:5173')}/dashboard?topup=success`,
      },
    });

    if (error) {
      this.logger.error('Failed to create top-up checkout', error);
      throw new BadRequestException('Failed to create top-up checkout session');
    }

    return data.data.attributes.url;
  }

  async upgradeSubscription(userId: string, newPlanSlug: string): Promise<string> {
    const newPlan = getPlanBySlug(newPlanSlug);
    if (!newPlan) {
      throw new BadRequestException(`Invalid plan: ${newPlanSlug}`);
    }

    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription || subscription.status !== SubscriptionStatus.ACTIVE) {
      throw new BadRequestException('No active subscription to upgrade');
    }

    const currentPlan = getPlanBySlug(subscription.planSlug);
    if (!currentPlan || newPlan.price <= currentPlan.price) {
      throw new BadRequestException('Can only upgrade to a higher plan');
    }

    const newVariantId = this.configService.get<string>(newPlan.variantEnvKey);
    if (!newVariantId) {
      throw new BadRequestException('Payment configuration is incomplete');
    }

    // Update via Lemon Squeezy API
    const { error } = await updateSubscription(
      subscription.lemonSqueezySubscriptionId,
      {
        variantId: parseInt(newVariantId, 10),
        invoiceImmediately: true,
      },
    );

    if (error) {
      this.logger.error('Failed to upgrade subscription', error);
      throw new BadRequestException('Failed to upgrade subscription');
    }

    // Credit difference will be applied when the subscription_updated webhook fires
    return 'Subscription upgrade initiated. Credits will be updated shortly.';
  }

  async getSubscription(userId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription) {
      return null;
    }

    const plan = getPlanBySlug(subscription.planSlug);
    return {
      ...subscription,
      plan: plan
        ? {
            slug: plan.slug,
            name: plan.name,
            price: plan.price,
            credits: plan.credits,
            features: plan.features,
          }
        : null,
    };
  }

  async cancelSubscription(userId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription) {
      throw new NotFoundException('No subscription found');
    }

    if (subscription.status !== SubscriptionStatus.ACTIVE) {
      throw new ForbiddenException('Subscription is not active');
    }

    const { error } = await lsCancelSubscription(
      subscription.lemonSqueezySubscriptionId,
    );

    if (error) {
      this.logger.error('Failed to cancel subscription', error);
      throw new BadRequestException('Failed to cancel subscription');
    }

    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: SubscriptionStatus.CANCELLED,
        cancelledAt: new Date(),
      },
    });

    return { message: 'Subscription cancelled. You will retain access until the end of the current billing period.' };
  }

  // ─── Webhook Handling ─────────────────────────────────────────

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    const secret = this.configService.get<string>('LEMONSQUEEZY_WEBHOOK_SECRET');
    if (!secret) return false;

    const hmac = crypto.createHmac('sha256', secret);
    const digest = hmac.update(rawBody).digest('hex');
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(digest),
    );
  }

  async handleWebhook(eventName: string, payload: any) {
    this.logger.log(`Processing webhook event: ${eventName}`);

    switch (eventName) {
      case 'subscription_created':
        await this.handleSubscriptionCreated(payload);
        break;
      case 'subscription_updated':
        await this.handleSubscriptionUpdated(payload);
        break;
      case 'subscription_payment_success':
        await this.handleSubscriptionPaymentSuccess(payload);
        break;
      case 'subscription_cancelled':
      case 'subscription_expired':
        await this.handleSubscriptionEnded(payload, eventName);
        break;
      case 'order_created':
        await this.handleOrderCreated(payload);
        break;
      default:
        this.logger.warn(`Unhandled webhook event: ${eventName}`);
    }
  }

  private async handleSubscriptionCreated(payload: any) {
    const attrs = payload.data.attributes;
    const customData = attrs.first_subscription_item?.custom_data ?? payload.meta?.custom_data ?? {};
    const userId = customData.user_id;
    const planSlug = customData.plan_slug;

    if (!userId || !planSlug) {
      this.logger.error('Missing user_id or plan_slug in subscription_created webhook');
      return;
    }

    const plan = getPlanBySlug(planSlug);
    if (!plan) {
      this.logger.error(`Unknown plan slug in webhook: ${planSlug}`);
      return;
    }

    const lsSubscriptionId = String(payload.data.id);
    const lsCustomerId = String(attrs.customer_id);

    // Team plan: each user gets per-seat credits, not the full pool
    const userCredits = plan.creditsPerSeat ?? plan.credits;

    await this.prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        planSlug,
        status: SubscriptionStatus.ACTIVE,
        lemonSqueezySubscriptionId: lsSubscriptionId,
        lemonSqueezyCustomerId: lsCustomerId,
        creditsPerPeriod: userCredits,
        currentPeriodStart: new Date(attrs.created_at),
        currentPeriodEnd: new Date(attrs.renews_at),
      },
      update: {
        planSlug,
        status: SubscriptionStatus.ACTIVE,
        lemonSqueezySubscriptionId: lsSubscriptionId,
        lemonSqueezyCustomerId: lsCustomerId,
        creditsPerPeriod: userCredits,
        currentPeriodStart: new Date(attrs.created_at),
        currentPeriodEnd: new Date(attrs.renews_at),
        cancelledAt: null,
      },
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: { credits: userCredits },
    });

    await this.creditsService.addCredits(
      userId,
      userCredits,
      CreditTransactionType.SUBSCRIPTION_GRANT,
      `Subscribed to ${plan.name} plan`,
    );

    this.logger.log(`Subscription created for user ${userId}: ${plan.name} (${userCredits} credits)`);

    // Send subscription activated email
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });
    if (user) {
      this.mailService.sendSubscriptionActivatedEmail(user.email, user.name, plan.name).catch(() => {});
    }
  }

  private async handleSubscriptionUpdated(payload: any) {
    const lsSubscriptionId = String(payload.data.id);
    const attrs = payload.data.attributes;

    const subscription = await this.prisma.subscription.findUnique({
      where: { lemonSqueezySubscriptionId: lsSubscriptionId },
    });

    if (!subscription) {
      this.logger.warn(`Subscription not found for LS ID: ${lsSubscriptionId}`);
      return;
    }

    // Determine new plan from variant ID
    const variantId = String(attrs.variant_id);
    const getEnv = (key: string) => this.configService.get<string>(key);
    const newPlan = getPlanByVariantId(variantId, getEnv);

    if (newPlan && newPlan.slug !== subscription.planSlug) {
      // Plan upgrade: add the credit difference
      const oldPlan = getPlanBySlug(subscription.planSlug);
      const creditDifference = newPlan.credits - (oldPlan?.credits ?? 0);

      await this.prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          planSlug: newPlan.slug,
          creditsPerPeriod: newPlan.credits,
          currentPeriodEnd: new Date(attrs.renews_at),
        },
      });

      if (creditDifference > 0) {
        await this.creditsService.addCredits(
          subscription.userId,
          creditDifference,
          CreditTransactionType.SUBSCRIPTION_GRANT,
          `Upgraded to ${newPlan.name} plan (+${creditDifference} credits)`,
        );
      }

      this.logger.log(
        `Subscription upgraded for user ${subscription.userId}: ${oldPlan?.name} → ${newPlan.name}`,
      );
    } else {
      // General update (e.g., payment info change)
      await this.prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          currentPeriodEnd: new Date(attrs.renews_at),
        },
      });
    }
  }

  private async handleSubscriptionPaymentSuccess(payload: any) {
    const lsSubscriptionId = String(payload.data.attributes.subscription_id);

    const subscription = await this.prisma.subscription.findFirst({
      where: { lemonSqueezySubscriptionId: lsSubscriptionId },
    });

    if (!subscription) {
      this.logger.warn(`Subscription not found for payment: ${lsSubscriptionId}`);
      return;
    }

    // Monthly reset: SET credits to plan amount (not additive)
    await this.creditsService.resetCredits(
      subscription.userId,
      subscription.creditsPerPeriod,
    );

    // Update period dates
    const attrs = payload.data.attributes;
    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: SubscriptionStatus.ACTIVE,
        currentPeriodStart: new Date(attrs.created_at),
        currentPeriodEnd: new Date(attrs.renews_at ?? attrs.created_at),
      },
    });

    this.logger.log(`Monthly credit reset for user ${subscription.userId}: ${subscription.creditsPerPeriod} credits`);

    // Send renewal email
    const user = await this.prisma.user.findUnique({
      where: { id: subscription.userId },
      select: { email: true, name: true },
    });
    const plan = getPlanBySlug(subscription.planSlug);
    if (user && plan) {
      this.mailService.sendSubscriptionRenewedEmail(user.email, user.name, plan.name, subscription.creditsPerPeriod).catch(() => {});
    }
  }

  private async handleSubscriptionEnded(payload: any, eventName: string) {
    const lsSubscriptionId = String(payload.data.id);

    const subscription = await this.prisma.subscription.findUnique({
      where: { lemonSqueezySubscriptionId: lsSubscriptionId },
    });

    if (!subscription) {
      this.logger.warn(`Subscription not found: ${lsSubscriptionId}`);
      return;
    }

    const newStatus =
      eventName === 'subscription_cancelled'
        ? SubscriptionStatus.CANCELLED
        : SubscriptionStatus.EXPIRED;

    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: newStatus,
        cancelledAt: newStatus === SubscriptionStatus.CANCELLED ? new Date() : undefined,
      },
    });

    this.logger.log(`Subscription ${eventName} for user ${subscription.userId}`);

    // Send cancellation email
    const user = await this.prisma.user.findUnique({
      where: { id: subscription.userId },
      select: { email: true, name: true },
    });
    const plan = getPlanBySlug(subscription.planSlug);
    if (user && plan) {
      this.mailService.sendSubscriptionCancelledEmail(user.email, user.name, plan.name).catch(() => {});
    }
  }

  private async handleOrderCreated(payload: any) {
    const customData = payload.meta?.custom_data ?? {};
    const userId = customData.user_id;
    const topUpSlug = customData.topup_slug;

    if (!userId || !topUpSlug) {
      // Not a top-up order, might be a subscription initial order
      return;
    }

    const topUp = TOP_UPS.find((t) => t.slug === topUpSlug);
    if (!topUp) {
      this.logger.error(`Unknown top-up slug: ${topUpSlug}`);
      return;
    }

    await this.creditsService.addCredits(
      userId,
      topUp.credits,
      CreditTransactionType.TOP_UP,
      `${topUp.name}: +${topUp.credits.toLocaleString()} credits`,
    );

    this.logger.log(`Top-up applied for user ${userId}: ${topUp.name} (+${topUp.credits} credits)`);
  }
}
