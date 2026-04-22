import { useState, useEffect, useRef } from 'react';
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
import { Loader2, Mail, ArrowLeft, RefreshCw } from 'lucide-react';
import { OjitectoLogo } from '@/components/OjitectoLogo';
import { SEO } from '@/components/SEO';

export function VerifyOtpPage() {
  const [otp, setOtp] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoverySending, setRecoverySending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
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

  useEffect(() => {
    if (verificationEmail) {
      inputRef.current?.focus();
    }
  }, [verificationEmail]);

  // Cooldown timer for resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;
    try {
      await verifyOtp(otp);
      navigate('/dashboard');
    } catch {
      setOtp('');
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setResendSuccess(false);
    await resendOtp();
    setResendCooldown(60);
    setResendSuccess(true);
    setTimeout(() => setResendSuccess(false), 3000);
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
          <div className="flex justify-center mb-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Mail className="h-6 w-6 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl">Verify Your Email</CardTitle>
          <CardDescription>
            We sent a 6-digit code to <strong>{maskedEmail}</strong>
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4 pt-0">
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            {resendSuccess && (
              <div className="rounded-md bg-green-500/10 border border-green-500/20 p-3 text-sm text-green-700 dark:text-green-400">
                A new code has been sent to your email.
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="otp">Verification Code</Label>
              <Input
                ref={inputRef}
                id="otp"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                placeholder="000000"
                value={otp}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  setOtp(val);
                  clearError();
                }}
                className="text-center text-2xl tracking-[0.5em] font-mono"
                autoComplete="one-time-code"
                required
              />
              <p className="text-xs text-muted-foreground text-center">
                Code expires in 10 minutes
              </p>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-4">
            <Button
              type="submit"
              className="w-full"
              disabled={isLoading || otp.length !== 6}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify & Continue'
              )}
            </Button>

            <div className="flex items-center justify-between w-full">
              <button
                type="button"
                onClick={handleBack}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-3 w-3" />
                Back
              </button>

              <button
                type="button"
                onClick={handleResend}
                disabled={resendCooldown > 0 || isLoading}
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
