import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/auth.store';
import { authService } from '@/services/auth.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Loader2,
  Check,
  X,
  Eye,
  EyeOff,
  Gift,
  User,
  Building2,
  ArrowLeft,
  ArrowRight,
  Component,
  Globe,
  Smartphone,
  BarChart3,
  Cloud,
  FlaskConical,
  RefreshCw,
  LayoutDashboard,
  Palette,
  BookOpen,
  ShieldCheck,
  Boxes,
  Cpu,
  Network,
} from 'lucide-react';
import { OjitectoLogo } from '@/components/OjitectoLogo';
import { SEO } from '@/components/SEO';
import { cn } from '@/lib/utils';
import type { AccountType, LearningTrack } from '@/types';
import { LEARNING_TRACKS } from '@/lib/learning-tracks';

const GOOGLE_AUTH_URL = '/api/auth/google';

const TRACK_ICONS: Record<string, React.ReactNode> = {
  Component: <Component className="h-5 w-5" />,
  Globe: <Globe className="h-5 w-5" />,
  Smartphone: <Smartphone className="h-5 w-5" />,
  BarChart3: <BarChart3 className="h-5 w-5" />,
  Cloud: <Cloud className="h-5 w-5" />,
  FlaskConical: <FlaskConical className="h-5 w-5" />,
  RefreshCw: <RefreshCw className="h-5 w-5" />,
  LayoutDashboard: <LayoutDashboard className="h-5 w-5" />,
  Palette: <Palette className="h-5 w-5" />,
  BookOpen: <BookOpen className="h-5 w-5" />,
};

const PASSWORD_RULES = [
  { key: 'length', label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { key: 'uppercase', label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { key: 'lowercase', label: 'One lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { key: 'number', label: 'One number', test: (p: string) => /\d/.test(p) },
  { key: 'special', label: 'One special character (!@#$...)', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
] as const;

function strengthLabel(score: number) {
  if (score <= 1) return { text: 'Weak', color: 'bg-red-500' };
  if (score <= 2) return { text: 'Fair', color: 'bg-orange-500' };
  if (score <= 3) return { text: 'Good', color: 'bg-yellow-500' };
  if (score <= 4) return { text: 'Strong', color: 'bg-emerald-500' };
  return { text: 'Very strong', color: 'bg-green-500' };
}

/* ─── Animated background grid ─────────────────────────────────────────────── */
function BlueprintPanel({ mode }: { mode: 'login' | 'register' }) {
  return (
    <div className="relative hidden lg:flex lg:w-[45%] xl:w-[50%] flex-col items-center justify-center overflow-hidden bg-[#0a0e1a]">
      {/* Grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(99,179,237,0.4) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99,179,237,0.4) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(56,120,200,0.15)_0%,transparent_70%)]" />

      {/* Floating architecture nodes */}
      <div className="relative z-10 flex flex-col items-center gap-8 px-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative"
        >
          {/* Central node cluster */}
          <div className="relative flex items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
              className="absolute h-48 w-48 rounded-full border border-blue-500/10"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 45, repeat: Infinity, ease: 'linear' }}
              className="absolute h-64 w-64 rounded-full border border-cyan-500/8"
            />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
              className="absolute h-80 w-80 rounded-full border border-blue-400/5"
            />

            {/* Orbiting nodes */}
            {[
              { Icon: Cpu, delay: 0, radius: 96, color: 'text-cyan-400' },
              { Icon: Network, delay: 1.5, radius: 96, color: 'text-blue-400' },
              { Icon: Boxes, delay: 3, radius: 96, color: 'text-indigo-400' },
              { Icon: Cloud, delay: 4.5, radius: 128, color: 'text-sky-400' },
              { Icon: Component, delay: 6, radius: 128, color: 'text-teal-400' },
              { Icon: Globe, delay: 7.5, radius: 128, color: 'text-blue-300' },
            ].map(({ Icon, delay, radius, color }, i) => (
              <motion.div
                key={i}
                className={cn('absolute flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] backdrop-blur-sm border border-white/[0.06]', color)}
                animate={{
                  x: [
                    Math.cos((delay / 9) * Math.PI * 2) * radius,
                    Math.cos(((delay + 3) / 9) * Math.PI * 2) * radius,
                    Math.cos(((delay + 6) / 9) * Math.PI * 2) * radius,
                    Math.cos((delay / 9) * Math.PI * 2) * radius,
                  ],
                  y: [
                    Math.sin((delay / 9) * Math.PI * 2) * radius,
                    Math.sin(((delay + 3) / 9) * Math.PI * 2) * radius,
                    Math.sin(((delay + 6) / 9) * Math.PI * 2) * radius,
                    Math.sin((delay / 9) * Math.PI * 2) * radius,
                  ],
                }}
                transition={{
                  duration: 20 + i * 2,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              >
                <Icon className="h-4 w-4" />
              </motion.div>
            ))}

            {/* Center logo */}
            <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border border-blue-400/20 backdrop-blur-md shadow-[0_0_60px_rgba(56,120,200,0.15)]">
              <OjitectoLogo size={48} />
            </div>
          </div>
        </motion.div>

        {/* Text */}
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="relative z-20 text-center max-w-sm"
          >
            <h2 className="text-2xl font-bold tracking-tight text-white/90 font-[system-ui]">
              {mode === 'login' ? 'Welcome back, architect' : 'Start building systems'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-blue-200/50">
              {mode === 'login'
                ? 'Your designs are waiting. Pick up where you left off and keep shipping world-class architecture.'
                : 'Join thousands of engineers mastering system design with AI-powered guidance and real-world challenges.'}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="relative z-20 flex gap-8 mt-4"
        >
          {[
            { label: 'Categories', value: '111' },
            { label: 'Interview Roles', value: '24' },
            { label: 'Branches', value: '10+' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-lg font-bold text-white/80 tabular-nums">{stat.value}</div>
              <div className="text-[11px] text-blue-300/40 uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0e1a] to-transparent" />
    </div>
  );
}

/* ─── Google OAuth Button ──────────────────────────────────────────────────── */
function GoogleButton({ onClick }: { onClick?: () => void }) {
  return (
    <a href={GOOGLE_AUTH_URL} className="block" onClick={onClick}>
      <Button variant="outline" className="w-full gap-2.5 h-11 text-sm font-medium border-border/60 hover:bg-accent/60" type="button">
        <svg className="h-4 w-4" viewBox="0 0 24 24">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
        Continue with Google
      </Button>
    </a>
  );
}

/* ─── Divider ──────────────────────────────────────────────────────────────── */
function OrDivider() {
  return (
    <div className="relative my-5">
      <div className="absolute inset-0 flex items-center">
        <span className="w-full border-t border-border/50" />
      </div>
      <div className="relative flex justify-center text-xs uppercase">
        <span className="bg-background px-3 text-muted-foreground/60 tracking-widest text-[10px] font-medium">or</span>
      </div>
    </div>
  );
}

/* ─── Mode Toggle ──────────────────────────────────────────────────────────── */
function ModeToggle({ mode, onToggle }: { mode: 'login' | 'register'; onToggle: () => void }) {
  return (
    <div className="relative flex items-center rounded-xl bg-muted/50 p-1 h-11">
      <motion.div
        className="absolute top-1 bottom-1 rounded-lg bg-background shadow-sm border border-border/40"
        layout
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        style={{ width: 'calc(50% - 4px)', left: mode === 'login' ? 4 : 'calc(50%)' }}
      />
      <button
        type="button"
        onClick={() => mode !== 'login' && onToggle()}
        className={cn(
          'relative z-10 flex-1 text-sm font-medium transition-colors duration-200 rounded-lg py-1.5',
          mode === 'login' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground/70',
        )}
      >
        Sign In
      </button>
      <button
        type="button"
        onClick={() => mode !== 'register' && onToggle()}
        className={cn(
          'relative z-10 flex-1 text-sm font-medium transition-colors duration-200 rounded-lg py-1.5',
          mode === 'register' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground/70',
        )}
      >
        Sign Up
      </button>
    </div>
  );
}

/* ─── Login Form ───────────────────────────────────────────────────────────── */
function LoginForm({ returnTo }: { returnTo: string }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const twoFactorRef = useRef<HTMLInputElement>(null);
  const { login, loginWithTwoFactor, isLoading, error, clearError, requiresTwoFactor, clearTwoFactor } = useAuthStore();
  const navigate = useNavigate();

  const [banMessage, setBanMessage] = useState('');
  const requiresVerification = useAuthStore((s) => s.requiresVerification);

  useEffect(() => {
    clearError();
    const msg = sessionStorage.getItem('banMessage');
    if (msg) {
      setBanMessage(msg);
      sessionStorage.removeItem('banMessage');
    }
    return () => clearTwoFactor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (requiresTwoFactor) twoFactorRef.current?.focus();
  }, [requiresTwoFactor]);

  useEffect(() => {
    if (requiresVerification) navigate('/verify-otp', { replace: true });
  }, [requiresVerification, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      const state = useAuthStore.getState();
      if (!state.requiresVerification && !state.requiresTwoFactor) navigate(returnTo);
    } catch {
      // error handled in store
    }
  };

  const handleTwoFactorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await loginWithTwoFactor(twoFactorCode);
      navigate(returnTo);
    } catch {
      setTwoFactorCode('');
    }
  };

  const errorText = typeof error === 'string' ? error : String(error ?? '');
  const isLockedOut = errorText.toLowerCase().includes('locked') || errorText.toLowerCase().includes('too many');

  // 2FA view
  if (requiresTwoFactor) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-6"
      >
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-xl font-semibold">Two-Factor Authentication</h2>
          <p className="text-sm text-muted-foreground mt-1">Enter the 6-digit code from your authenticator app</p>
        </div>

        <form onSubmit={handleTwoFactorSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
          )}
          <div className="space-y-2">
            <Label htmlFor="twoFactorCode">Authentication Code</Label>
            <Input
              ref={twoFactorRef}
              id="twoFactorCode"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="000000"
              value={twoFactorCode}
              onChange={(e) => { setTwoFactorCode(e.target.value.replace(/\D/g, '')); clearError(); }}
              className="text-center text-2xl tracking-[0.5em] font-mono h-14"
              autoComplete="one-time-code"
              required
            />
          </div>
          <Button type="submit" className="w-full h-11" disabled={isLoading || twoFactorCode.length !== 6}>
            {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying...</> : 'Verify & Sign In'}
          </Button>
          <button
            type="button"
            onClick={() => { clearTwoFactor(); setTwoFactorCode(''); }}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mx-auto"
          >
            <ArrowLeft className="h-3 w-3" /> Back to login
          </button>
        </form>
      </motion.div>
    );
  }

  return (
    <div className="space-y-5">
      <GoogleButton onClick={() => {
        if (returnTo !== '/dashboard') localStorage.setItem('authReturnTo', returnTo);
      }} />

      <OrDivider />

      <form onSubmit={handleSubmit} className="space-y-4">
        {banMessage && (
          <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">{banMessage}</div>
        )}
        {errorText && (
          <div className={cn(
            'rounded-lg p-3 text-sm',
            isLockedOut
              ? 'bg-orange-500/10 text-orange-700 dark:text-orange-400 border border-orange-500/20'
              : 'bg-destructive/10 text-destructive',
          )}>
            {errorText}
            {isLockedOut && (
              <p className="mt-1 text-xs opacity-80">Please wait a few minutes before trying again.</p>
            )}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="login-email" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</Label>
          <Input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); clearError(); }}
            required
            className="h-11"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Password</Label>
            <a href="/forgot-password" className="text-xs text-primary/80 hover:text-primary transition-colors">Forgot?</a>
          </div>
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); clearError(); }}
              required
              className="pr-10 h-11"
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <Button type="submit" className="w-full h-11 mt-2" disabled={isLoading}>
          {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing in...</> : 'Sign In'}
        </Button>
      </form>
    </div>
  );
}

/* ─── Register Form ────────────────────────────────────────────────────────── */
function RegisterForm() {
  const [step, setStep] = useState<'account-type' | 'track' | 'details'>('account-type');
  const [accountType, setAccountType] = useState<AccountType>('SOLO');
  const [primaryTrack, setPrimaryTrack] = useState<LearningTrack>('SYSTEM_DESIGN');
  const [companyName, setCompanyName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [gender, setGender] = useState<'male' | 'female' | 'unspecified'>('unspecified');
  const [referrerName, setReferrerName] = useState<string | null>(null);
  const { register, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const refCode = searchParams.get('ref');

  useEffect(() => {
    clearError();
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    if (refCode) {
      authService.validateReferralCode(refCode)
        .then((res) => setReferrerName(res.referrerName))
        .catch(() => setReferrerName(null));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checks = useMemo(
    () => PASSWORD_RULES.map((r) => ({ ...r, pass: r.test(password) })),
    [password],
  );
  const score = checks.filter((c) => c.pass).length;
  const strength = strengthLabel(score);
  const passwordsMatch = confirmPassword.length === 0 || password === confirmPassword;
  const canSubmit = name.trim().length >= 2 && email && score >= 3 && password === confirmPassword && confirmPassword.length > 0 && (accountType === 'SOLO' || companyName.trim().length >= 2);

  const requiresVerification = useAuthStore((s) => s.requiresVerification);

  useEffect(() => {
    if (requiresVerification) navigate('/verify-otp', { replace: true });
  }, [requiresVerification, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    try {
      const genderPayload = gender === 'unspecified' ? undefined : gender;
      await register(name, email, password, refCode || undefined, genderPayload, accountType, accountType === 'ENTERPRISE' ? companyName : undefined, primaryTrack);
    } catch {
      // error handled in store
    }
  };

  const slideVariants = {
    enter: (direction: number) => ({ x: direction > 0 ? 80 : -80, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (direction: number) => ({ x: direction > 0 ? -80 : 80, opacity: 0 }),
  };

  // Step 1: Account Type
  if (step === 'account-type') {
    return (
      <motion.div
        key="account-type"
        custom={1}
        variants={slideVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="space-y-5"
      >
        <GoogleButton onClick={() => {
          if (refCode) localStorage.setItem('pendingReferralCode', refCode);
        }} />

        <OrDivider />

        <div className="space-y-3">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">How will you use Architecto?</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => { setAccountType('SOLO'); setStep('track'); }}
              className="group relative flex flex-col items-center gap-2.5 rounded-xl border-2 border-border/60 p-5 text-center transition-all duration-200 hover:border-blue-500/50 hover:bg-blue-500/[0.03] hover:shadow-[0_0_20px_rgba(59,130,246,0.06)]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 transition-transform duration-200 group-hover:scale-110">
                <User className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Solo</h3>
                <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">Design, learn & interview prep</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => { setAccountType('ENTERPRISE'); setStep('track'); }}
              className="group relative flex flex-col items-center gap-2.5 rounded-xl border-2 border-border/60 p-5 text-center transition-all duration-200 hover:border-purple-500/50 hover:bg-purple-500/[0.03] hover:shadow-[0_0_20px_rgba(147,51,234,0.06)]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 transition-transform duration-200 group-hover:scale-110">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Enterprise</h3>
                <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">Teams, screening & career paths</p>
              </div>
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  // Step 2: Track Selection
  if (step === 'track') {
    const trackColorMap: Record<string, { border: string; bg: string; text: string }> = {
      blue: { border: 'border-blue-500', bg: 'bg-blue-500/15', text: 'text-blue-600 dark:text-blue-400' },
      pink: { border: 'border-pink-500', bg: 'bg-pink-500/15', text: 'text-pink-600 dark:text-pink-400' },
      purple: { border: 'border-purple-500', bg: 'bg-purple-500/15', text: 'text-purple-600 dark:text-purple-400' },
      amber: { border: 'border-amber-500', bg: 'bg-amber-500/15', text: 'text-amber-600 dark:text-amber-400' },
      indigo: { border: 'border-indigo-500', bg: 'bg-indigo-500/15', text: 'text-indigo-600 dark:text-indigo-400' },
      violet: { border: 'border-violet-500', bg: 'bg-violet-500/15', text: 'text-violet-600 dark:text-violet-400' },
      emerald: { border: 'border-emerald-500', bg: 'bg-emerald-500/15', text: 'text-emerald-600 dark:text-emerald-400' },
      fuchsia: { border: 'border-fuchsia-500', bg: 'bg-fuchsia-500/15', text: 'text-fuchsia-600 dark:text-fuchsia-400' },
      orange: { border: 'border-orange-500', bg: 'bg-orange-500/15', text: 'text-orange-600 dark:text-orange-400' },
    };

    return (
      <motion.div
        key="track"
        custom={1}
        variants={slideVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="space-y-4"
      >
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">What do you want to master?</p>
          <p className="text-[11px] text-muted-foreground/60">You can always change this later.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {LEARNING_TRACKS.map((track) => {
            const colors = trackColorMap[track.color] ?? trackColorMap.blue;
            const selected = primaryTrack === track.value;
            return (
              <button
                key={track.value}
                type="button"
                onClick={() => setPrimaryTrack(track.value)}
                className={cn(
                  'relative flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-center transition-all duration-200 hover:shadow-sm',
                  selected
                    ? `${colors.border} bg-${track.color}-500/5`
                    : 'border-border/50 hover:border-muted-foreground/30',
                )}
              >
                <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg', colors.bg, colors.text)}>
                  {TRACK_ICONS[track.icon]}
                </div>
                <span className="text-[10px] font-semibold leading-tight">{track.label}</span>
                {selected && (
                  <motion.div
                    layoutId="track-check"
                    className={cn('absolute top-1 right-1 h-4 w-4 rounded-full flex items-center justify-center', `bg-${track.color}-500`)}
                  >
                    <Check className="h-2.5 w-2.5 text-white" />
                  </motion.div>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2 pt-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setStep('account-type')}
            className="text-muted-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Back
          </Button>
          <Button className="flex-1 h-10" onClick={() => setStep('details')}>
            Continue <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>
      </motion.div>
    );
  }

  // Step 3: Details
  return (
    <motion.div
      key="details"
      custom={1}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="space-y-4"
    >
      {/* Track + type indicator */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <button type="button" onClick={() => setStep('account-type')} className="hover:text-foreground transition-colors">
          {accountType === 'ENTERPRISE' ? 'Enterprise' : 'Solo'}
        </button>
        <span className="text-muted-foreground/30">/</span>
        <button type="button" onClick={() => setStep('track')} className="hover:text-foreground transition-colors">
          {LEARNING_TRACKS.find((t) => t.value === primaryTrack)?.label ?? 'System Design'}
        </button>
        <span className="text-muted-foreground/30">/</span>
        <span className="text-foreground font-medium">Details</span>
      </div>

      {referrerName && (
        <div className="rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 p-2.5 flex items-center gap-2">
          <Gift className="h-4 w-4 text-purple-600 shrink-0" />
          <p className="text-xs text-purple-700 dark:text-purple-300">
            Referred by <strong>{referrerName}</strong> — <strong>100,000 bonus credits</strong>!
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {error && (
          <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
        )}

        {/* Name + Gender row */}
        <div className="grid grid-cols-[1fr_auto] gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="reg-name" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</Label>
            <Input
              id="reg-name"
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => { setName(e.target.value); clearError(); }}
              required
              minLength={2}
              className="h-10"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Gender <span className="text-muted-foreground/60 normal-case tracking-normal">(optional)</span></Label>
            <div className="flex gap-1 h-10">
              <button
                type="button"
                onClick={() => setGender('male')}
                aria-label="Male"
                aria-pressed={gender === 'male'}
                className={cn(
                  'px-3 rounded-lg border text-xs font-medium transition-all',
                  gender === 'male'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-background text-muted-foreground hover:border-primary/40',
                )}
              >
                &#9794;
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                aria-label="Female"
                aria-pressed={gender === 'female'}
                className={cn(
                  'px-3 rounded-lg border text-xs font-medium transition-all',
                  gender === 'female'
                    ? 'border-pink-500 bg-pink-500/10 text-pink-500'
                    : 'border-border bg-background text-muted-foreground hover:border-pink-500/40',
                )}
              >
                &#9792;
              </button>
              <button
                type="button"
                onClick={() => setGender('unspecified')}
                aria-label="Prefer not to say"
                aria-pressed={gender === 'unspecified'}
                className={cn(
                  'flex-1 px-3 rounded-lg border text-xs font-medium transition-all whitespace-nowrap',
                  gender === 'unspecified'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-background text-muted-foreground hover:border-primary/40',
                )}
              >
                Prefer not to say
              </button>
            </div>
          </div>
        </div>

        {/* Company Name (Enterprise only) */}
        {accountType === 'ENTERPRISE' && (
          <div className="space-y-1.5">
            <Label htmlFor="reg-company" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Company Name</Label>
            <Input
              id="reg-company"
              type="text"
              placeholder="Your company name"
              value={companyName}
              onChange={(e) => { setCompanyName(e.target.value); clearError(); }}
              required
              minLength={2}
              className="h-10"
            />
          </div>
        )}

        {/* Email */}
        <div className="space-y-1.5">
          <Label htmlFor="reg-email" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</Label>
          <Input
            id="reg-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); clearError(); }}
            required
            className="h-10"
          />
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <Label htmlFor="reg-password" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Password</Label>
          <div className="relative">
            <Input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); clearError(); }}
              required
              className="pr-10 h-10"
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {/* Strength meter */}
          {password.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-1.5 pt-1"
            >
              <div className="flex items-center gap-2">
                <div className="flex-1 flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className={cn(
                        'h-1 flex-1 rounded-full transition-colors duration-300',
                        i < score ? strength.color : 'bg-muted',
                      )}
                    />
                  ))}
                </div>
                <span className={cn('text-[10px] font-medium tabular-nums', score <= 2 ? 'text-red-500' : score <= 3 ? 'text-yellow-600' : 'text-green-600')}>
                  {strength.text}
                </span>
              </div>
              <ul className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                {checks.map((c) => (
                  <li key={c.key} className="flex items-center gap-1 text-[10px]">
                    {c.pass
                      ? <Check className="h-2.5 w-2.5 text-green-500 shrink-0" />
                      : <X className="h-2.5 w-2.5 text-muted-foreground/40 shrink-0" />
                    }
                    <span className={c.pass ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground/60'}>{c.label}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-1.5">
          <Label htmlFor="reg-confirm" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Confirm Password</Label>
          <div className="relative">
            <Input
              id="reg-confirm"
              type={showConfirm ? 'text' : 'password'}
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => { setConfirmPassword(e.target.value); clearError(); }}
              required
              className={cn('pr-10 h-10', confirmPassword && !passwordsMatch && 'border-red-500 focus-visible:ring-red-500')}
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground transition-colors"
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {confirmPassword && !passwordsMatch && (
            <p className="text-[10px] text-red-500 flex items-center gap-1"><X className="h-2.5 w-2.5" /> Passwords do not match</p>
          )}
          {confirmPassword && passwordsMatch && (
            <p className="text-[10px] text-green-600 dark:text-green-400 flex items-center gap-1"><Check className="h-2.5 w-2.5" /> Passwords match</p>
          )}
        </div>

        <div className="flex gap-2 pt-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setStep('track')}
            className="text-muted-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Back
          </Button>
          <Button type="submit" className="flex-1 h-10" disabled={isLoading || !canSubmit}>
            {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating...</> : 'Create Account'}
          </Button>
        </div>
      </form>
    </motion.div>
  );
}

/* ─── Main Auth Page ───────────────────────────────────────────────────────── */
export function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialMode = location.pathname === '/register' ? 'register' : 'login';
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const returnTo = (location.state as { from?: string })?.from || '/dashboard';

  // Sync URL with mode
  useEffect(() => {
    const target = mode === 'login' ? '/login' : '/register';
    if (location.pathname !== target) {
      navigate(target, { replace: true, state: location.state });
    }
  }, [mode, location.pathname, location.state, navigate]);

  const toggleMode = () => {
    setMode((m) => (m === 'login' ? 'register' : 'login'));
  };

  return (
    <div className="flex min-h-screen bg-background">
      <SEO
        title={mode === 'login' ? 'Sign in' : 'Create account'}
        description={
          mode === 'login'
            ? 'Sign in to Architecto — your AI-powered system design assistant.'
            : 'Create your Architecto account — learn system design and ace your interviews with AI.'
        }
        path={mode === 'login' ? '/login' : '/register'}
      />
      {/* Left panel — decorative blueprint */}
      <BlueprintPanel mode={mode} />

      {/* Right panel — forms */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-8 lg:px-12">
        <div className="w-full max-w-[420px]">
          {/* Mobile logo */}
          <div className="flex justify-center mb-6 lg:hidden">
            <OjitectoLogo size={56} />
          </div>

          {/* Header */}
          <div className="mb-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <h1 className="text-2xl font-bold tracking-tight">
                  {mode === 'login' ? 'Welcome back' : 'Create your account'}
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  {mode === 'login'
                    ? 'Sign in to continue designing systems'
                    : 'Start building world-class architecture'}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Mode toggle */}
          <div className="mb-6">
            <ModeToggle mode={mode} onToggle={toggleMode} />
          </div>

          {/* Form area */}
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, x: mode === 'login' ? -30 : 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: mode === 'login' ? 30 : -30 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              {mode === 'login' ? (
                <LoginForm returnTo={returnTo} />
              ) : (
                <RegisterForm />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Terms */}
          <p className="mt-6 text-center text-[11px] text-muted-foreground/50">
            By continuing, you agree to our{' '}
            <a href="/terms" className="underline hover:text-muted-foreground transition-colors">Terms</a>
            {' '}and{' '}
            <a href="/privacy" className="underline hover:text-muted-foreground transition-colors">Privacy Policy</a>
          </p>
        </div>
      </div>
    </div>
  );
}
