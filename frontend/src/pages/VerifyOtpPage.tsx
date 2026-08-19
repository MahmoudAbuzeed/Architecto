import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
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
import { Loader2, Mail, ArrowLeft, RefreshCw, Check, Timer } from 'lucide-react';
import { OjitectoLogo } from '@/components/OjitectoLogo';
import { OtpInput, type OtpStatus } from '@/components/auth/OtpInput';
import { SEO } from '@/components/SEO';
import { cn } from '@/lib/utils';

const OTP_TTL_SECONDS = 10 * 60;

function formatCountdown(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function VerifyOtpPage() {
  const [otp, setOtp] = useState('');
  const [status, setStatus] = useState<OtpStatus | 'verifying'>('idle');
  const [secondsLeft, setSecondsLeft] = useState(OTP_TTL_SECONDS);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoverySending, setRecoverySending] = useState(false);
  const {
    verifyOtp,
    resendOtp,
    isLoading,
    error,
    clearError,
    verificationEmail,
    clearVerification,
  } = useAuthStore();
  const navigate = useNavigate();

  // Cooldown timer for resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  // Live expiry countdown for the current code
  useEffect(() => {
    if (secondsLeft <= 0 || status === 'success') return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft, status]);

  const handleVerify = useCallback(
    async (code: string) => {
      if (code.length !== 6 || status === 'verifying' || status === 'success') return;
      setStatus('verifying');
      try {
        await verifyOtp(code);
        setStatus('success');
        setTimeout(() => navigate('/dashboard'), 900);
      } catch {
        setStatus('error');
        setOtp('');
      }
    },
    [status, verifyOtp, navigate],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleVerify(otp);
  };

  const handleOtpChange = (value: string) => {
    setOtp(value);
    if (status === 'error') {
      setStatus('idle');
      clearError();
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setResendSuccess(false);
    setOtp('');
    setStatus('idle');
    clearError();
    await resendOtp();
    setResendCooldown(60);
    setSecondsLeft(OTP_TTL_SECONDS);
    setResendSuccess(true);
    setTimeout(() => setResendSuccess(false), 5000);
  };

  const handleBack = () => {
    clearVerification();
    navigate('/register');
  };

  const maskedEmail = verificationEmail
    ? verificationEmail.replace(/^(.{2})(.*)(@.*)$/, (_, a, b, c) => a + '*'.repeat(b.length) + c)
    : '';

  // Recovery mode: no verificationEmail in state (e.g. user refreshed the page).
  // Show a small form that lets them request a fresh OTP by entering their email.
  if (!verificationEmail) {
    const handleRecover = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!recoveryEmail) return;
      setRecoverySending(true);
      try {
        await resendOtp(recoveryEmail);
        setSecondsLeft(OTP_TTL_SECONDS);
        setResendCooldown(60);
      } finally {
        setRecoverySending(false);
      }
    };

    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
        <SEO
          title="Verify Your Email"
          description="Request a fresh verification code to finish signing in."
          path="/verify-otp"
        />
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-3">
              <OjitectoLogo size={64} />
            </div>
            <CardTitle className="text-2xl">Resume verification</CardTitle>
            <CardDescription>
              Enter your email and we'll send a fresh 6-digit code.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleRecover}>
            <CardContent className="space-y-4 pt-0">
              {error && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="recovery-email">Email</Label>
                <Input
                  id="recovery-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={recoveryEmail}
                  onChange={(e) => {
                    setRecoveryEmail(e.target.value);
                    clearError();
                  }}
                  required
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button
                type="submit"
                className="w-full"
                disabled={recoverySending || !recoveryEmail}
              >
                {recoverySending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  'Send me a new code'
                )}
              </Button>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Back to sign in
              </button>
            </CardFooter>
          </form>
        </Card>
      </div>
    );
  }

  const expired = secondsLeft <= 0;
  const verifying = status === 'verifying' || isLoading;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
      <SEO
        title="Verify Your Email"
        description="Enter the 6-digit code we sent to your email to complete sign-up."
        path="/verify-otp"
      />
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-3">
            <OjitectoLogo size={64} />
          </div>
          <CardTitle className="text-2xl">Check your email</CardTitle>
          <CardDescription>We sent a 6-digit code to</CardDescription>
          <div className="flex justify-center pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-sm font-medium text-foreground">
              <Mail className="h-3.5 w-3.5 text-muted-foreground" />
              {maskedEmail}
            </span>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4 pt-0">
            {error && status === 'error' && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive text-center">
                {error}
              </div>
            )}

            {resendSuccess && (
              <div className="rounded-md bg-emerald-500/10 border border-emerald-500/20 p-3 text-sm text-emerald-700 dark:text-emerald-400 text-center">
                New code sent — check your inbox and spam folder.
              </div>
            )}

            <OtpInput
              value={otp}
              onChange={handleOtpChange}
              onComplete={handleVerify}
              status={status === 'verifying' ? 'idle' : status}
              disabled={status === 'success'}
              autoFocus
            />

            {expired ? (
              <p className="text-xs text-destructive text-center">
                That code has expired — send yourself a new one below.
              </p>
            ) : (
              <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <Timer className="h-3 w-3" />
                Code expires in{' '}
                <span
                  className={cn(
                    'font-mono font-medium tabular-nums',
                    secondsLeft < 60 ? 'text-destructive' : 'text-foreground',
                  )}
                >
                  {formatCountdown(secondsLeft)}
                </span>
              </p>
            )}
          </CardContent>

          <CardFooter className="flex flex-col gap-4">
            <Button
              type="submit"
              className={cn(
                'w-full',
                status === 'success' && 'bg-emerald-600 hover:bg-emerald-600 text-white',
              )}
              disabled={(verifying || otp.length !== 6) && status !== 'success'}
            >
              {status === 'success' ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Verified
                </>
              ) : verifying ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify & continue'
              )}
            </Button>

            <div className="flex items-center justify-between w-full">
              <button
                type="button"
                onClick={handleBack}
                disabled={status === 'success'}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
              >
                <ArrowLeft className="h-3 w-3" />
                Use a different email
              </button>

              <button
                type="button"
                onClick={handleResend}
                disabled={resendCooldown > 0 || verifying || status === 'success'}
                className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors disabled:text-muted-foreground disabled:cursor-not-allowed"
              >
                <RefreshCw className="h-3 w-3" />
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
              </button>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
