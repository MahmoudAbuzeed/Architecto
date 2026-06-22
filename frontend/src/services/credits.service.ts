import api from './api';
import type {
  Plan,
  TopUp,
  Subscription,
  CreditTransaction,
  ProviderInfo,
  PaymentProviderId,
} from '../types';

export const creditsService = {
  async getBalance(): Promise<{ credits: number; totalCreditsUsed: number }> {
    const { data } = await api.get('/credits/balance');
    return data;
  },

  async getTransactions(
    page = 1,
    limit = 20,
  ): Promise<{
    transactions: CreditTransaction[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const { data } = await api.get('/credits/transactions', {
      params: { page, limit },
    });
    return data;
  },

  async getPlans(): Promise<{ plans: Plan[]; topUps: TopUp[] }> {
    const { data } = await api.get('/subscription/plans');
    return data;
  },

  async getProviders(): Promise<{ providers: ProviderInfo[] }> {
    const { data } = await api.get('/subscription/providers');
    return data;
  },

  async createCheckout(
    planSlug: string,
    billing: 'monthly' | 'annual' = 'monthly',
    provider: PaymentProviderId,
  ): Promise<{ checkoutUrl: string }> {
    const { data } = await api.post('/subscription/checkout', { planSlug, billing, provider });
    return data;
  },

  async createTopUpCheckout(
    topUpSlug: string,
    provider: PaymentProviderId,
  ): Promise<{ checkoutUrl: string }> {
    const { data } = await api.post('/subscription/topup', { topUpSlug, provider });
    return data;
  },

  async upgradeSubscription(planSlug: string): Promise<{ message: string }> {
    const { data } = await api.post('/subscription/upgrade', { planSlug });
    return data;
  },

  async getSubscription(): Promise<{ subscription: Subscription | null }> {
    const { data } = await api.get('/subscription');
    return data;
  },

  async cancelSubscription(): Promise<{ message: string }> {
    const { data } = await api.post('/subscription/cancel');
    return data;
  },

  async getInvoicePortalUrl(): Promise<{ url: string }> {
    const { data } = await api.get('/subscription/invoices');
    return data;
  },
};
