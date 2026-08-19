import api from './api';
import { getStoredAttribution } from '../lib/attribution';
import type { AuthResponse, User, TwoFactorSetup, ApiKey, ApiKeyCreated, WebhookEndpoint, WebhookDelivery } from '../types';

export const authService = {
  async register(name: string, email: string, password: string, referralCode?: string, gender?: string, accountType?: string, companyName?: string, primaryTrack?: string, turnstileToken?: string, powSolution?: string): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/register', {
      name,
      email,
      password,
      ...(referralCode && { referralCode }),
      ...(gender && { gender }),
      ...(accountType && { accountType }),
      ...(companyName && { companyName }),
      ...(primaryTrack && { primaryTrack }),
      ...(turnstileToken && { turnstileToken }),
      ...(powSolution && { powSolution }),
      ...getStoredAttribution(),
    });
    return data;
  },

  async validateReferralCode(code: string): Promise<{ valid: boolean; referrerName: string }> {
    const { data } = await api.get<{ valid: boolean; referrerName: string }>(`/auth/referral/${code}`);
    return data;
  },

  async getReferralStats(): Promise<{
    referralCode: string;
    referralLink: string;
    totalReferrals: number;
    totalProDaysEarned: number;
    bankedProDays: number;
    proAccessUntil: string | null;
    recentRewards: Array<{ id: string; referredId: string; referrerDays: number; status: string; createdAt: string }>;
  }> {
    const { data } = await api.get('/auth/referral/stats');
    return data;
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/login', {
      email,
      password,
    });
    return data;
  },

  async getProfile(): Promise<User> {
    const { data } = await api.get<User>('/auth/profile');
    return data;
  },

  async updateProfile(payload: { name?: string; avatarUrl?: string | null; gender?: 'male' | 'female' | null; arabicVoiceStyle?: 'dialect' | 'multilingual' | null; primaryTrack?: string; additionalTracks?: string[] }): Promise<User> {
    const { data } = await api.patch<User>('/auth/profile', payload);
    return data;
  },

  async verifyOtp(email: string, otp: string): Promise<AuthResponse> {
    // The OTP page renders its own inline error (shake + red cells) — skip the global toast.
    const { data } = await api.post<AuthResponse>(
      '/auth/verify-otp',
      { email, otp },
      { suppressErrorToast: true },
    );
    return data;
  },

  async resendOtp(email: string): Promise<{ message: string }> {
    const { data } = await api.post<{ message: string }>('/auth/resend-otp', { email });
    return data;
  },

  async verifyEmail(token: string): Promise<{ message: string }> {
    const { data } = await api.post<{ message: string }>('/auth/verify-email', { token });
    return data;
  },

  async resendVerification(): Promise<{ message: string }> {
    const { data } = await api.post<{ message: string }>('/auth/resend-verification');
    return data;
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const { data } = await api.post<{ message: string }>('/auth/forgot-password', { email });
    return data;
  },

  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    const { data } = await api.post<{ message: string }>('/auth/reset-password', { token, password });
    return data;
  },

  // ─── Two-Factor Authentication ──────────────────────────────────
  async enableTwoFactor(): Promise<TwoFactorSetup> {
    const { data } = await api.post<TwoFactorSetup>('/auth/2fa/enable');
    return data;
  },

  async verifyTwoFactor(token: string): Promise<{ message: string }> {
    const { data } = await api.post<{ message: string }>('/auth/2fa/verify', { token });
    return data;
  },

  async loginWithTwoFactor(userId: string, token: string): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/2fa/login', { userId, token });
    return data;
  },

  // ─── API Keys ───────────────────────────────────────────────────
  async getApiKeys(): Promise<ApiKey[]> {
    const { data } = await api.get<ApiKey[]>('/api-keys');
    return data;
  },

  async createApiKey(name: string, scopes: string[] = ['read', 'write']): Promise<ApiKeyCreated> {
    const { data } = await api.post<ApiKeyCreated>('/api-keys', { name, scopes });
    return data;
  },

  async revokeApiKey(id: string): Promise<{ message: string }> {
    const { data } = await api.delete<{ message: string }>(`/api-keys/${id}`);
    return data;
  },

  // ─── Webhooks ──────────────────────────────────────────────────
  async getWebhooks(): Promise<WebhookEndpoint[]> {
    const { data } = await api.get<WebhookEndpoint[]>('/webhooks');
    return data;
  },

  async createWebhook(url: string, events: string[]): Promise<WebhookEndpoint & { secret: string }> {
    const { data } = await api.post<WebhookEndpoint & { secret: string }>('/webhooks', { url, events });
    return data;
  },

  async deleteWebhook(id: string): Promise<{ message: string }> {
    const { data } = await api.delete<{ message: string }>(`/webhooks/${id}`);
    return data;
  },

  async getWebhookDeliveries(id: string): Promise<WebhookDelivery[]> {
    const { data } = await api.get<WebhookDelivery[]>(`/webhooks/${id}/deliveries`);
    return data;
  },

  // ─── Account Deletion ────────────────────────────────────────
  async deleteAccount(): Promise<{ message: string }> {
    const { data } = await api.delete<{ message: string }>('/auth/account', { data: { confirmation: 'DELETE MY ACCOUNT' } });
    return data;
  },

};
