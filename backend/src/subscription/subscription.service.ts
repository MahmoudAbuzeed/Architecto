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
  getPlanByPriceId,
} from './plans.config';
import Stripe from 'stripe';
import { MailService } from '../mail/mail.service';

function getSubPeriod(stripeSub: Stripe.Subscription): { start: number; end: number } {
  const item = stripeSub.items?.data?.[0];
  if (item) {
    return { start: item.current_period_start, end: item.current_period_end };
  }
  return { start: Math.floor(Date.now() / 1000), end: Math.floor(Date.now() / 1000) + 30 * 86400 };
}

function getInvoiceSubscriptionId(invoice: Stripe.Invoice): string | null {
  const parent = invoice.parent as any;
  if (parent?.subscription_details?.subscription) {
    const sub = parent.subscription_details.subscription;
    return typeof sub === 'string' ? sub : sub.id;
  }
  return null;
}

@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger(SubscriptionService.name);
  private stripe: Stripe;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private creditsService: CreditsService,
    private mailService: MailService,
  ) {
    const secretKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (secretKey) {
      this.stripe = new Stripe(secretKey);
    } else {
      this.logger.warn('STRIPE_SECRET_KEY not set — payment features disabled');
      this.stripe = null as any;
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

    const envKey = billing === 'annual' && plan.stripeAnnualPriceEnvKey
      ? plan.stripeAnnualPriceEnvKey
      : plan.stripePriceEnvKey;

    const priceId = this.configService.get<string>(envKey);
    if (!priceId) {
      throw new BadRequestException('Payment configuration is incomplete');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existingSub = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    let customerId: string | undefined;
    if (existingSub?.stripeCustomerId && !existingSub.stripeCustomerId.startsWith('admin-') && !existingSub.stripeCustomerId.startsWith('manual-')) {
      customerId = existingSub.stripeCustomerId;
    }

    if (!customerId) {
      const customer = await this.stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId },
      });
      customerId = customer.id;
    }

    const frontendUrl = this.configService.get('FRONTEND_URL', 'http://localhost:5173');

    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${frontendUrl}/dashboard?checkout=success`,
      cancel_url: `${frontendUrl}/pricing`,
      metadata: {
        user_id: userId,
        plan_slug: planSlug,
        billing,
      },
      subscription_data: {
        metadata: {
          user_id: userId,
          plan_slug: planSlug,
          billing,
        },
      },
    });

    if (!session.url) {
      throw new BadRequestException('Failed to create checkout session');
    }

    return session.url;
  }

  async createTopUpCheckout(userId: string, topUpSlug: string): Promise<string> {
    const topUp = TOP_UPS.find((t) => t.slug === topUpSlug);
    if (!topUp) {
      throw new BadRequestException(`Invalid top-up: ${topUpSlug}`);
    }

    const priceId = this.configService.get<string>(topUp.stripePriceEnvKey);
    if (!priceId) {
      throw new BadRequestException('Payment configuration is incomplete');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existingSub = await this.prisma.subscription.findUnique({
      where: { userId },
    });

    let customerId: string | undefined;
    if (existingSub?.stripeCustomerId && !existingSub.stripeCustomerId.startsWith('admin-') && !existingSub.stripeCustomerId.startsWith('manual-')) {
      customerId = existingSub.stripeCustomerId;
    }

    if (!customerId) {
      const customer = await this.stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId },
      });
      customerId = customer.id;
    }

    const frontendUrl = this.configService.get('FRONTEND_URL', 'http://localhost:5173');

    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'payment',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${frontendUrl}/dashboard?topup=success`,
      cancel_url: `${frontendUrl}/pricing`,
      metadata: {
        user_id: userId,
        topup_slug: topUpSlug,
      },
    });

    if (!session.url) {
      throw new BadRequestException('Failed to create checkout session');
    }

    return session.url;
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

    if (subscription.stripeSubscriptionId.startsWith('admin-') || subscription.stripeSubscriptionId.startsWith('manual-')) {
      throw new BadRequestException('Cannot upgrade a manually created subscription via API. Use admin panel or create a new checkout.');
    }

    const newPriceId = this.configService.get<string>(newPlan.stripePriceEnvKey);
    if (!newPriceId) {
      throw new BadRequestException('Payment configuration is incomplete');
    }

    const stripeSub = await this.stripe.subscriptions.retrieve(subscription.stripeSubscriptionId);
    const itemId = stripeSub.items.data[0]?.id;
    if (!itemId) {
      throw new BadRequestException('Could not find subscription item to upgrade');
    }

    await this.stripe.subscriptions.update(subscription.stripeSubscriptionId, {
      items: [{ id: itemId, price: newPriceId }],
      proration_behavior: 'always_invoice',
      metadata: {
        user_id: userId,
        plan_slug: newPlanSlug,
      },
    });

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

    if (subscription.stripeSubscriptionId.startsWith('admin-') || subscription.stripeSubscriptionId.startsWith('manual-')) {
      await this.prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          status: SubscriptionStatus.CANCELLED,
          cancelledAt: new Date(),
        },
      });
      return { message: 'Subscription cancelled.' };
    }

    await this.stripe.subscriptions.update(subscription.stripeSubscriptionId, {
      cancel_at_period_end: true,
    });

    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: SubscriptionStatus.CANCELLED,
        cancelledAt: new Date(),
      },
    });

    return { message: 'Subscription cancelled. You will retain access until the end of the current billing period.' };
  }

  // ─── Stripe Webhook Handling ─────────────────────────────────────

  constructWebhookEvent(rawBody: Buffer, signature: string): Stripe.Event {
    const secret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!secret) {
      throw new BadRequestException('Webhook secret not configured');
    }
    return this.stripe.webhooks.constructEvent(rawBody, signature, secret);
  }

  async handleWebhook(event: Stripe.Event) {
    this.logger.log(`Processing Stripe webhook: ${event.type}`);

    switch (event.type) {
      case 'checkout.session.completed':
        await this.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;
      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;
      case 'customer.subscription.deleted':
        await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;
      case 'invoice.paid':
        await this.handleInvoicePaid(event.data.object as Stripe.Invoice);
        break;
      case 'invoice.payment_failed':
        await this.handlePaymentFailed(event.data.object as Stripe.Invoice);
        break;
      default:
        this.logger.log(`Unhandled Stripe event: ${event.type}`);
    }
  }

  private async handleCheckoutCompleted(session: Stripe.Checkout.Session) {
    const userId = session.metadata?.user_id;
    const topUpSlug = session.metadata?.topup_slug;

    if (topUpSlug && userId) {
      await this.handleTopUpPayment(userId, topUpSlug);
      return;
    }

    if (session.mode !== 'subscription' || !userId) return;

    const planSlug = session.metadata?.plan_slug;
    const stripeSubscriptionId = session.subscription as string;
    const stripeCustomerId = session.customer as string;

    if (!planSlug || !stripeSubscriptionId) {
      this.logger.error('Missing plan_slug or subscription ID in checkout.session.completed');
      return;
    }

    const plan = getPlanBySlug(planSlug);
    if (!plan) {
      this.logger.error(`Unknown plan slug: ${planSlug}`);
      return;
    }

    const stripeSub = await this.stripe.subscriptions.retrieve(stripeSubscriptionId);
    const period = getSubPeriod(stripeSub);
    const userCredits = plan.creditsPerSeat ?? plan.credits;

    await this.prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        planSlug,
        status: SubscriptionStatus.ACTIVE,
        stripeSubscriptionId,
        stripeCustomerId,
        creditsPerPeriod: userCredits,
        currentPeriodStart: new Date(period.start * 1000),
        currentPeriodEnd: new Date(period.end * 1000),
      },
      update: {
        planSlug,
        status: SubscriptionStatus.ACTIVE,
        stripeSubscriptionId,
        stripeCustomerId,
        creditsPerPeriod: userCredits,
        currentPeriodStart: new Date(period.start * 1000),
        currentPeriodEnd: new Date(period.end * 1000),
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

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });
    if (user) {
      this.mailService.sendSubscriptionActivatedEmail(user.email, user.name, plan.name).catch(() => {});
    }
  }

  private async handleSubscriptionUpdated(stripeSub: Stripe.Subscription) {
    const stripeSubId = stripeSub.id;

    const subscription = await this.prisma.subscription.findUnique({
      where: { stripeSubscriptionId: stripeSubId },
    });

    if (!subscription) {
      this.logger.warn(`Subscription not found for Stripe ID: ${stripeSubId}`);
      return;
    }

    const priceId = stripeSub.items.data[0]?.price?.id;
    if (!priceId) return;

    const getEnv = (key: string) => this.configService.get<string>(key);
    const newPlan = getPlanByPriceId(priceId, getEnv);
    const period = getSubPeriod(stripeSub);

    if (newPlan && newPlan.slug !== subscription.planSlug) {
      const oldPlan = getPlanBySlug(subscription.planSlug);
      const creditDifference = newPlan.credits - (oldPlan?.credits ?? 0);

      await this.prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          planSlug: newPlan.slug,
          creditsPerPeriod: newPlan.credits,
          currentPeriodEnd: new Date(period.end * 1000),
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

      this.logger.log(`Subscription upgraded for user ${subscription.userId}: ${oldPlan?.name} → ${newPlan.name}`);
    } else {
      await this.prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          currentPeriodEnd: new Date(period.end * 1000),
        },
      });
    }
  }

  private async handleSubscriptionDeleted(stripeSub: Stripe.Subscription) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { stripeSubscriptionId: stripeSub.id },
    });

    if (!subscription) {
      this.logger.warn(`Subscription not found for deletion: ${stripeSub.id}`);
      return;
    }

    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: SubscriptionStatus.EXPIRED,
        cancelledAt: new Date(),
      },
    });

    this.logger.log(`Subscription deleted for user ${subscription.userId}`);

    const user = await this.prisma.user.findUnique({
      where: { id: subscription.userId },
      select: { email: true, name: true },
    });
    const plan = getPlanBySlug(subscription.planSlug);
    if (user && plan) {
      this.mailService.sendSubscriptionCancelledEmail(user.email, user.name, plan.name).catch(() => {});
    }
  }

  private async handleInvoicePaid(invoice: Stripe.Invoice) {
    const stripeSubId = getInvoiceSubscriptionId(invoice);
    if (!stripeSubId) return;

    const subscription = await this.prisma.subscription.findUnique({
      where: { stripeSubscriptionId: stripeSubId },
    });

    if (!subscription) {
      this.logger.warn(`Subscription not found for invoice: ${stripeSubId}`);
      return;
    }

    if (invoice.billing_reason === 'subscription_create') {
      return;
    }

    await this.creditsService.resetCredits(
      subscription.userId,
      subscription.creditsPerPeriod,
    );

    const stripeSub = await this.stripe.subscriptions.retrieve(stripeSubId);
    const period = getSubPeriod(stripeSub);
    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: SubscriptionStatus.ACTIVE,
        currentPeriodStart: new Date(period.start * 1000),
        currentPeriodEnd: new Date(period.end * 1000),
      },
    });

    this.logger.log(`Monthly credit reset for user ${subscription.userId}: ${subscription.creditsPerPeriod} credits`);

    const user = await this.prisma.user.findUnique({
      where: { id: subscription.userId },
      select: { email: true, name: true },
    });
    const plan = getPlanBySlug(subscription.planSlug);
    if (user && plan) {
      this.mailService.sendSubscriptionRenewedEmail(user.email, user.name, plan.name, subscription.creditsPerPeriod).catch(() => {});
    }
  }

  private async handlePaymentFailed(invoice: Stripe.Invoice) {
    const stripeSubId = getInvoiceSubscriptionId(invoice);
    if (!stripeSubId) return;

    const subscription = await this.prisma.subscription.findUnique({
      where: { stripeSubscriptionId: stripeSubId },
    });

    if (!subscription) return;

    await this.prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: SubscriptionStatus.PAST_DUE },
    });

    this.logger.warn(`Payment failed for user ${subscription.userId}, subscription marked PAST_DUE`);
  }

  private async handleTopUpPayment(userId: string, topUpSlug: string) {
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
