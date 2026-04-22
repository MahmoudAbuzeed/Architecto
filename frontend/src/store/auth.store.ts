import { create } from 'zustand';
import type { User } from '../types';
import { authService } from '../services/auth.service';

// NestJS ValidationPipe returns `message` as `string | string[]`. Flatten so the
// UI can safely call `.toLowerCase()` and show something readable.
function extractErrorMessage(err: unknown, fallback: string): string {
  const raw = (err as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  if (Array.isArray(raw)) return raw.filter(Boolean).map(String).join(', ') || fallback;
  if (typeof raw === 'string') return raw;
  if (raw == null) return fallback;
  return String(raw);
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  requiresTwoFactor: boolean;
  twoFactorUserId: string | null;
  requiresVerification: boolean;
  verificationEmail: string | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithTwoFactor: (token: string) => Promise<void>;
  register: (name: string, email: string, password: string, referralCode?: string, gender?: string, accountType?: string, companyName?: string, primaryTrack?: string) => Promise<void>;
  verifyOtp: (otp: string) => Promise<void>;
  resendOtp: (emailOverride?: string) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
  clearError: () => void;
  clearTwoFactor: () => void;
  clearVerification: () => void;
  updateCredits: (credits: number) => void;
  updateProfile: (payload: { name?: string; avatarUrl?: string | null; gender?: 'male' | 'female' | null; primaryTrack?: string; additionalTracks?: string[] }) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: !!localStorage.getItem('accessToken'),
  isLoading: !!localStorage.getItem('accessToken'),
  error: null,
  requiresTwoFactor: false,
  twoFactorUserId: null,
  requiresVerification: false,
  verificationEmail: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null, requiresTwoFactor: false, twoFactorUserId: null, requiresVerification: false, verificationEmail: null });
    try {
      const data = await authService.login(email, password);
      if (data.requiresVerification) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        set({ requiresVerification: true, verificationEmail: data.email || email, isLoading: false, isAuthenticated: false, user: null });
        return;
      }
      if (data.requiresTwoFactor && data.userId) {
        set({ requiresTwoFactor: true, twoFactorUserId: data.userId, isLoading: false });
        return;
      }
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      set({ user: data.user, isAuthenticated: true, isLoading: false });
    } catch (err: unknown) {
      set({ error: extractErrorMessage(err, 'Login failed'), isLoading: false });
      throw err;
    }
  },

  loginWithTwoFactor: async (token: string) => {
    const userId = get().twoFactorUserId;
    if (!userId) return;
    set({ isLoading: true, error: null });
    try {
      const data = await authService.loginWithTwoFactor(userId, token);
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
        requiresTwoFactor: false,
        twoFactorUserId: null,
      });
    } catch (err: unknown) {
      set({ error: extractErrorMessage(err, 'Invalid code'), isLoading: false });
      throw err;
    }
  },

  register: async (name, email, password, referralCode?, gender?, accountType?, companyName?, primaryTrack?) => {
    set({ isLoading: true, error: null, requiresVerification: false, verificationEmail: null });
    try {
      const data = await authService.register(name, email, password, referralCode, gender, accountType, companyName, primaryTrack);
      // OTP verification flow — backend returns requiresVerification without tokens
      if (data.requiresVerification) {
        // Clear any stale tokens so ProtectedRoute won't let them through
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        set({ requiresVerification: true, verificationEmail: data.email || email, isLoading: false, isAuthenticated: false, user: null });
        return;
      }
      // Fallback: if backend somehow returns tokens (shouldn't happen for manual register)
      if (data.accessToken) {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        set({ user: data.user, isAuthenticated: true, isLoading: false });
      }
    } catch (err: unknown) {
      set({ error: extractErrorMessage(err, 'Registration failed'), isLoading: false });
      throw err;
    }
  },

  verifyOtp: async (otp: string) => {
    const email = get().verificationEmail;
    if (!email) return;
    set({ isLoading: true, error: null });
    try {
      const data = await authService.verifyOtp(email, otp);
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
        requiresVerification: false,
        verificationEmail: null,
      });
    } catch (err: unknown) {
      set({ error: extractErrorMessage(err, 'Invalid OTP'), isLoading: false });
      throw err;
    }
  },

  resendOtp: async (emailOverride?: string) => {
    const email = emailOverride ?? get().verificationEmail;
    if (!email) return;
    set({ isLoading: true, error: null });
    try {
      await authService.resendOtp(email);
      set({
        isLoading: false,
        verificationEmail: email,
        requiresVerification: true,
      });
    } catch (err: unknown) {
      set({ error: extractErrorMessage(err, 'Failed to resend OTP'), isLoading: false });
    }
  },

  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    set({ user: null, isAuthenticated: false, requiresTwoFactor: false, twoFactorUserId: null });
  },

  loadUser: async () => {
    if (!localStorage.getItem('accessToken')) {
      set({ isAuthenticated: false });
      return;
    }
    set({ isLoading: true });
    try {
      const user = await authService.getProfile();
      if (user && user.isEmailVerified === false) {
        // Unverified user — clear tokens and don't let them in
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        set({ user: null, isAuthenticated: false, isLoading: false });
        return;
      }
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),

  clearTwoFactor: () => set({ requiresTwoFactor: false, twoFactorUserId: null, error: null }),

  clearVerification: () => set({ requiresVerification: false, verificationEmail: null, error: null }),

  updateCredits: (credits: number) => {
    const clamped = Math.max(0, credits);
    set((state) => ({
      user: state.user ? { ...state.user, credits: clamped } : null,
    }));
  },

  updateProfile: async (payload) => {
    const user = await authService.updateProfile(payload);
    set({ user });
  },
}));
