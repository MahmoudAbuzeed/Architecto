import { create } from 'zustand';
import type { User } from '../types';
import { authService } from '../services/auth.service';
import { tokenStorage } from '../lib/tokenStorage';
import { phCapture, phIdentify, phReset } from '../lib/posthog';
import type { WelcomeKind } from '../lib/welcome-messages';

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
  /** Which welcome modal to show after a successful auth (null = none). */
  welcomeKind: WelcomeKind | null;
  showWelcome: (kind: WelcomeKind) => void;
  dismissWelcome: () => void;
  login: (email: string, password: string) => Promise<void>;
  loginWithTwoFactor: (token: string) => Promise<void>;
  register: (name: string, email: string, password: string, referralCode?: string, gender?: string, accountType?: string, companyName?: string, primaryTrack?: string, turnstileToken?: string, powSolution?: string) => Promise<void>;
  verifyOtp: (otp: string) => Promise<void>;
  resendOtp: (emailOverride?: string) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
  clearError: () => void;
  clearTwoFactor: () => void;
  clearVerification: () => void;
  updateCredits: (credits: number) => void;
  /** Mark the free user's one design as spent so the UI locks Design immediately (server confirms on next loadUser). */
  lockFreeDesign: () => void;
  /** Mark the free user's one AI career path as spent so the UI locks the generator immediately (server confirms on next loadUser). */
  lockFreeCareerPath: () => void;
  /** Mark the free user's one interview-prep session as spent so the UI locks Interview Prep immediately (server confirms on next loadUser). */
  lockFreeInterviewPrep: () => void;
  /** Mark the free user's one mock interview as spent so the UI locks Mock Interview immediately (server confirms on next loadUser). */
  lockFreeMockInterview: () => void;
  /** Mark the free user's one AI-generated topic as spent so the UI locks topic generation immediately (server confirms on next loadUser). */
  lockFreeTopic: () => void;
  updateProfile: (payload: { name?: string; avatarUrl?: string | null; gender?: 'male' | 'female' | null; arabicVoiceStyle?: 'dialect' | 'multilingual' | null; primaryTrack?: string; additionalTracks?: string[] }) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: !!tokenStorage.getAccessToken(),
  isLoading: !!tokenStorage.getAccessToken(),
  error: null,
  requiresTwoFactor: false,
  twoFactorUserId: null,
  requiresVerification: false,
  verificationEmail: null,
  welcomeKind: null,

  showWelcome: (kind) => set({ welcomeKind: kind }),
  dismissWelcome: () => set({ welcomeKind: null }),

  login: async (email, password) => {
    set({ isLoading: true, error: null, requiresTwoFactor: false, twoFactorUserId: null, requiresVerification: false, verificationEmail: null });
    try {
      const data = await authService.login(email, password);
      if (data.requiresVerification) {
        tokenStorage.clear();
        set({ requiresVerification: true, verificationEmail: data.email || email, isLoading: false, isAuthenticated: false, user: null });
        return;
      }
      if (data.requiresTwoFactor && data.userId) {
        set({ requiresTwoFactor: true, twoFactorUserId: data.userId, isLoading: false });
        return;
      }
      tokenStorage.setTokens(data.accessToken, data.refreshToken);
      if (data.user?.id) phIdentify(data.user.id);
      set({ user: data.user, isAuthenticated: true, isLoading: false, welcomeKind: 'login' });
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
      tokenStorage.setTokens(data.accessToken, data.refreshToken);
      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
        requiresTwoFactor: false,
        twoFactorUserId: null,
        welcomeKind: 'login',
      });
    } catch (err: unknown) {
      set({ error: extractErrorMessage(err, 'Invalid code'), isLoading: false });
      throw err;
    }
  },

  register: async (name, email, password, referralCode?, gender?, accountType?, companyName?, primaryTrack?, turnstileToken?, powSolution?) => {
    set({ isLoading: true, error: null, requiresVerification: false, verificationEmail: null });
    try {
      const data = await authService.register(name, email, password, referralCode, gender, accountType, companyName, primaryTrack, turnstileToken, powSolution);
      phCapture('signup');
      // OTP verification flow — backend returns requiresVerification without tokens
      if (data.requiresVerification) {
        // Clear any stale tokens so ProtectedRoute won't let them through
        tokenStorage.clear();
        set({ requiresVerification: true, verificationEmail: data.email || email, isLoading: false, isAuthenticated: false, user: null });
        return;
      }
      // Fallback: if backend somehow returns tokens (shouldn't happen for manual register)
      if (data.accessToken) {
        tokenStorage.setTokens(data.accessToken, data.refreshToken);
        set({ user: data.user, isAuthenticated: true, isLoading: false, welcomeKind: 'signup' });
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
      tokenStorage.setTokens(data.accessToken, data.refreshToken);
      if (data.user?.id) phIdentify(data.user.id);
      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
        requiresVerification: false,
        verificationEmail: null,
        welcomeKind: 'signup',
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
    tokenStorage.clear();
    phReset();
    set({ user: null, isAuthenticated: false, requiresTwoFactor: false, twoFactorUserId: null, welcomeKind: null });
  },

  loadUser: async () => {
    if (!tokenStorage.getAccessToken()) {
      set({ isAuthenticated: false });
      return;
    }
    set({ isLoading: true });
    try {
      const user = await authService.getProfile();
      if (user && user.isEmailVerified === false) {
        // Unverified user — clear tokens and don't let them in
        tokenStorage.clear();
        set({ user: null, isAuthenticated: false, isLoading: false });
        return;
      }
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      tokenStorage.clear();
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

  lockFreeDesign: () => {
    set((state) => ({
      user: state.user ? { ...state.user, freeDesignLocked: true } : null,
    }));
  },

  lockFreeCareerPath: () => {
    set((state) => ({
      user: state.user ? { ...state.user, freeCareerPathLocked: true } : null,
    }));
  },

  lockFreeInterviewPrep: () => {
    set((state) => ({
      user: state.user
        ? { ...state.user, freeInterviewPrepLocked: true }
        : null,
    }));
  },

  lockFreeMockInterview: () => {
    set((state) => ({
      user: state.user
        ? { ...state.user, freeMockInterviewLocked: true }
        : null,
    }));
  },

  lockFreeTopic: () => {
    set((state) => ({
      user: state.user ? { ...state.user, freeTopicLocked: true } : null,
    }));
  },

  updateProfile: async (payload) => {
    const user = await authService.updateProfile(payload);
    set({ user });
  },
}));
