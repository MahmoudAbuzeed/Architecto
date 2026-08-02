import { BadRequestException, Injectable } from '@nestjs/common';
import { FeatureFlagService } from '../../feature-flag/feature-flag.service';
import {
  PaymentProvider,
  PaymentProviderId,
  PAYMENT_PROVIDER_IDS,
} from './payment-provider.interface';
import { LemonSqueezyService } from '../lemonsqueezy.service';
import { StripeProvider } from './stripe.provider';
import { PaddleProvider } from './paddle.provider';
import { PaymobProvider } from './paymob.provider';
import { RevenueCatProvider } from './revenuecat.provider';

/** Master kill-switch flag — payments are fully off unless this is enabled. */
const MASTER_FLAG = 'subscription';

export interface EnabledProviderInfo {
  id: PaymentProviderId;
  supportsAutoRenew: boolean;
  supportsPortal: boolean;
}

@Injectable()
export class PaymentProviderRegistry {
  private readonly byId: Record<PaymentProviderId, PaymentProvider>;

  constructor(
    private flags: FeatureFlagService,
    lemonSqueezy: LemonSqueezyService,
    stripe: StripeProvider,
    paddle: PaddleProvider,
    paymob: PaymobProvider,
    revenueCat: RevenueCatProvider,
  ) {
    this.byId = {
      LEMON_SQUEEZY: lemonSqueezy,
      STRIPE: stripe,
      PADDLE: paddle,
      PAYMOB: paymob,
      APPLE: revenueCat,
    };
  }

  get(id: PaymentProviderId): PaymentProvider {
    const provider = this.byId[id];
    if (!provider) {
      throw new BadRequestException(`Unknown payment provider: ${id}`);
    }
    return provider;
  }

  /** A provider is usable only when BOTH the master flag and its own flag are on. */
  isProviderEnabled(id: PaymentProviderId): boolean {
    if (!this.flags.isExplicitlyEnabled(MASTER_FLAG)) return false;
    const provider = this.byId[id];
    if (!provider) return false;
    return this.flags.isExplicitlyEnabled(provider.featureFlagKey);
  }

  getEnabledProviders(): EnabledProviderInfo[] {
    if (!this.flags.isExplicitlyEnabled(MASTER_FLAG)) return [];
    return PAYMENT_PROVIDER_IDS.filter((id) => this.isProviderEnabled(id)).map(
      (id) => {
        const p = this.byId[id];
        return {
          id,
          supportsAutoRenew: p.supportsAutoRenew,
          supportsPortal: p.supportsPortal,
        };
      },
    );
  }
}
