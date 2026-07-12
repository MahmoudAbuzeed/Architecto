import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { authService } from '@/services/auth.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loader2, Check, X, Eye, EyeOff, Gift, User, Building2, ArrowLeft, Component, Globe, Smartphone, BarChart3, Cloud, FlaskConical, RefreshCw, LayoutDashboard, Palette, BookOpen } from 'lucide-react';
import { OjitectoLogo } from '@/components/OjitectoLogo';
import { Turnstile, CAPTCHA_ENABLED } from '@/components/Turnstile';
import { SignupChallenge } from '@/components/SignupChallenge';
import { cn } from '@/lib/utils';
import type { AccountType, LearningTrack } from '@/types';
import { LEARNING_TRACKS } from '@/lib/learning-tracks';
import { tokenStorage } from '@/lib/tokenStorage';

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

const GOOGLE_AUTH_URL = '/api/auth/google';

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

export function RegisterPage() {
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
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [captchaToken, setCaptchaToken] = useState('');
  const [powSolution, setPowSolution] = useState('');
  const [powActive, setPowActive] = useState(false);
  const [referrerName, setReferrerName] = useState<string | null>(null);
  const { register, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const refCode = searchParams.get('ref');

  useEffect(() => {
    clearError();
    // Clear any stale tokens when landing on the register page
    tokenStorage.clear();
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

  // Reactively navigate to OTP page when verification is needed
  useEffect(() => {
    if (requiresVerification) {
      navigate('/verify-otp', { replace: true });
    }
  }, [requiresVerification, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    try {
      await register(name, email, password, refCode || undefined, gender, accountType, accountType === 'ENTERPRISE' ? companyName : undefined, primaryTrack, captchaToken || undefined, powSolution || undefined);
    } catch {
      // error is already set in store
    }
  };

  if (step === 'account-type') {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-8">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-3">
              <OjitectoLogo size={64} />
            </div>
            <CardTitle className="text-2xl">How will you use Architecto?</CardTitle>
            <CardDescription>Choose your track to get started</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => { setAccountType('SOLO'); setStep('track'); }}
              className="group relative flex flex-col items-center gap-3 rounded-xl border-2 border-border p-6 text-center transition-all hover:border-primary hover:bg-primary/5"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400">
                <User className="h-7 w-7" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Solo</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Design systems, learn system design, and prep for interviews
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => { setAccountType('ENTERPRISE'); setStep('track'); }}
              className="group relative flex flex-col items-center gap-3 rounded-xl border-2 border-border p-6 text-center transition-all hover:border-purple-500 hover:bg-purple-500/5"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400">
                <Building2 className="h-7 w-7" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Enterprise</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Career paths, AI candidate screening, and team collaboration
                </p>
              </div>
            </button>
          </CardContent>
          <CardFooter className="justify-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link to="/login" className="text-primary hover:underline font-medium">
                Sign in
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    );
  }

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
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-8">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-3">
              <OjitectoLogo size={64} />
            </div>
            <CardTitle className="text-2xl">What do you want to master?</CardTitle>
            <CardDescription>Pick your primary learning track. You can always change this later or explore other tracks.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {LEARNING_TRACKS.map((track) => {
              const colors = trackColorMap[track.color] ?? trackColorMap.blue;
              const selected = primaryTrack === track.value;
              return (
                <button
                  key={track.value}
                  type="button"
                  onClick={() => setPrimaryTrack(track.value)}
                  className={cn(
                    'relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-center transition-all hover:shadow-md',
                    selected
                      ? `${colors.border} bg-${track.color}-500/5`
                      : 'border-border hover:border-muted-foreground/30',
                  )}
                >
                  <div className={cn('flex h-10 w-10 items-center justify-center rounded-full', colors.bg, colors.text)}>
                    {TRACK_ICONS[track.icon]}
                  </div>
                  <span className="text-xs font-semibold leading-tight">{track.label}</span>
                  {selected && (
                    <div className={cn('absolute top-1.5 right-1.5 h-4 w-4 rounded-full flex items-center justify-center', `bg-${track.color}-500`)}>
                      <Check className="h-2.5 w-2.5 text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button className="w-full" onClick={() => setStep('details')}>
              Continue
            </Button>
            <button type="button" onClick={() => setStep('account-type')} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
              <ArrowLeft className="h-3 w-3" /> Back
            </button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-3">
            <OjitectoLogo size={64} />
          </div>
          <CardTitle className="text-2xl">Create Your {accountType === 'ENTERPRISE' ? 'Enterprise' : ''} Account</CardTitle>
          <CardDescription>
            <button type="button" onClick={() => setStep('track')} className="text-primary hover:underline text-xs">
              Change track
            </button>
            {' '}&middot; {LEARNING_TRACKS.find((t) => t.value === primaryTrack)?.label ?? 'System Design'} track
          </CardDescription>
        </CardHeader>

        {referrerName && (
          <div className="mx-6 mb-2 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 p-3 flex items-center gap-2">
            <Gift className="h-4 w-4 text-purple-600 shrink-0" />
            <p className="text-sm text-purple-700 dark:text-purple-300">
              Referred by <strong>{referrerName}</strong> — you'll get <strong>100,000 bonus credits</strong>!
            </p>
          </div>
        )}

        {/* Google OAuth */}
        <div className="px-6">
          <a href={GOOGLE_AUTH_URL} className="block" onClick={() => {
            if (refCode) localStorage.setItem('pendingReferralCode', refCode);
          }}>
            <Button variant="outline" className="w-full gap-2" type="button">
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Continue with Google
            </Button>
          </a>
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">or</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4 pt-0">
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => { setName(e.target.value); clearError(); }}
                required
                minLength={2}
              />
            </div>

            {/* Gender */}
            <div className="space-y-2">
              <Label>Gender</Label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={cn(
                    'flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all',
                    gender === 'male'
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-background text-muted-foreground hover:border-primary/40',
                  )}
                >
                  ♂ Male
                </button>
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={cn(
                    'flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all',
                    gender === 'female'
                      ? 'border-pink-500 bg-pink-500/10 text-pink-500'
                      : 'border-border bg-background text-muted-foreground hover:border-pink-500/40',
                  )}
                >
                  ♀ Female
                </button>
              </div>
            </div>

            {/* Company Name (Enterprise only) */}
            {accountType === 'ENTERPRISE' && (
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name</Label>
                <Input
                  id="companyName"
                  type="text"
                  placeholder="Your company name"
                  value={companyName}
                  onChange={(e) => { setCompanyName(e.target.value); clearError(); }}
                  required
                  minLength={2}
                />
              </div>
            )}

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); clearError(); }}
                required
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); clearError(); }}
                  required
                  className="pr-9"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {/* Strength meter */}
              {password.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 flex gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className={cn(
                            'h-1.5 flex-1 rounded-full transition-colors',
                            i < score ? strength.color : 'bg-muted',
                          )}
                        />
                      ))}
                    </div>
                    <span className={cn('text-[11px] font-medium', score <= 2 ? 'text-red-500' : score <= 3 ? 'text-yellow-600' : 'text-green-600')}>
                      {strength.text}
                    </span>
                  </div>
                  <ul className="space-y-0.5">
                    {checks.map((c) => (
                      <li key={c.key} className="flex items-center gap-1.5 text-[11px]">
                        {c.pass ? (
                          <Check className="h-3 w-3 text-green-500" />
                        ) : (
                          <X className="h-3 w-3 text-muted-foreground/50" />
                        )}
                        <span className={c.pass ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}>
                          {c.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); clearError(); }}
                  required
                  className={cn('pr-9', confirmPassword && !passwordsMatch && 'border-red-500 focus-visible:ring-red-500')}
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {confirmPassword && !passwordsMatch && (
                <p className="text-[11px] text-red-500 flex items-center gap-1">
                  <X className="h-3 w-3" /> Passwords do not match
                </p>
              )}
              {confirmPassword && passwordsMatch && (
                <p className="text-[11px] text-green-600 dark:text-green-400 flex items-center gap-1">
                  <Check className="h-3 w-3" /> Passwords match
                </p>
              )}
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-4">
            <Turnstile onToken={setCaptchaToken} />
            <SignupChallenge
              onSolved={setPowSolution}
              onActiveChange={setPowActive}
            />
            <Button
              type="submit"
              className="w-full mt-2"
              disabled={
                isLoading ||
                !canSubmit ||
                (CAPTCHA_ENABLED && !captchaToken) ||
                (powActive && !powSolution)
              }
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </Button>
            <p className="text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link to="/login" className="text-primary hover:underline font-medium">
                Sign in
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
