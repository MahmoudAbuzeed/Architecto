import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import api from '@/services/api';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Terminal,
  CheckCircle,
  XCircle,
  Loader2,
  Shield,
  LogIn,
} from 'lucide-react';
import { SEO } from '@/components/SEO';

const cliAuthSeo = (
  <SEO
    title="CLI Authorization"
    description="Authorize the Architecto CLI to access your account."
    path="/cli-auth"
  />
);

export function CliAuthPage() {
  const [searchParams] = useSearchParams();
  const code = searchParams.get('code');
  const { isAuthenticated, user } = useAuthStore();

  const [status, setStatus] = useState<'verifying' | 'ready' | 'approving' | 'approved' | 'error'>(
    'verifying',
  );
  const [errorMsg, setErrorMsg] = useState('');

  const verifyCode = async (authCode: string) => {
    try {
      const { data } = await api.get(`/auth/cli/verify/${authCode}`);
      if (data.valid) {
        setStatus('ready');
      } else if (data.expired) {
        setStatus('error');
        setErrorMsg('This authorization code has expired. Please run `architecto login` again.');
      } else {
        setStatus('error');
        setErrorMsg('This code has already been used.');
      }
    } catch {
      setStatus('error');
      setErrorMsg('Failed to verify the authorization code.');
    }
  };

  // Verify the code is valid on mount
  useEffect(() => {
    if (!code) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatus('error');
       
      setErrorMsg('No authorization code provided.');
      return;
    }

    if (!isAuthenticated) {
      // Don't verify yet — user needs to log in first
      setStatus('ready');
      return;
    }

    verifyCode(code);
  }, [code, isAuthenticated]);

  const handleApprove = async () => {
    if (!code) return;
    setStatus('approving');
    try {
      await api.post('/auth/cli/approve', { code });
      setStatus('approved');
    } catch (err: unknown) {
      setStatus('error');
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setErrorMsg(
        axiosErr?.response?.data?.message ||
          'Failed to authorize. The code may have expired.',
      );
    }
  };

  // No code in URL — show a clear error instead of bouncing through login with ?code=null
  if (!code) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
        {cliAuthSeo}
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-3">
              <div className="p-3 rounded-full bg-red-500/10">
                <XCircle className="h-8 w-8 text-red-500" />
              </div>
            </div>
            <CardTitle className="text-xl">No authorization code</CardTitle>
            <CardDescription>
              This page is opened automatically by the Architecto CLI. Run{' '}
              <code className="font-mono text-xs">architecto login</code> in your terminal to start.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-3">
            <Button asChild variant="outline">
              <Link to={isAuthenticated ? '/dashboard' : '/'}>
                {isAuthenticated ? 'Go to Dashboard' : 'Back to Home'}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Not logged in — tell the user to log in first
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
        {cliAuthSeo}
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <Terminal className="h-8 w-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-xl">CLI Authorization</CardTitle>
            <CardDescription>
              You need to be logged in to authorize the Architecto CLI
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <Button asChild className="w-full">
              <Link to={`/login?redirect=${encodeURIComponent(`/cli-auth?code=${code}`)}`}>
                <LogIn className="h-4 w-4 mr-2" />
                Log In to Continue
              </Link>
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              Don't have an account?{' '}
              <Link
                to={`/register?redirect=${encodeURIComponent(`/cli-auth?code=${code}`)}`}
                className="text-primary hover:underline"
              >
                Sign up
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
      {cliAuthSeo}
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-3">
            <div className="p-3 rounded-xl bg-primary/10">
              <Terminal className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-xl">Authorize Architecto CLI</CardTitle>
          <CardDescription>
            The CLI is requesting access to your account
          </CardDescription>
        </CardHeader>

        <CardContent>
          {status === 'verifying' && (
            <div className="flex flex-col items-center gap-3 py-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Verifying code...</p>
            </div>
          )}

          {status === 'ready' && (
            <div className="space-y-5">
              {/* User info */}
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary text-primary-foreground font-bold">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div>
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
              </div>

              {/* Code display */}
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-1">Authorization code</p>
                <div className="font-mono text-2xl font-bold tracking-[0.3em] text-primary">
                  {code}
                </div>
              </div>

              {/* Permissions */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  The CLI will be able to:
                </p>
                <div className="space-y-1.5">
                  {[
                    'Submit codebase analysis reports',
                    'View your account information',
                    'Use your credits for AI analysis',
                  ].map((perm) => (
                    <div key={perm} className="flex items-center gap-2 text-sm">
                      <Shield className="h-3.5 w-3.5 text-primary shrink-0" />
                      {perm}
                    </div>
                  ))}
                </div>
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={handleApprove}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Authorize CLI
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Make sure this code matches what you see in your terminal.
              </p>
            </div>
          )}

          {status === 'approving' && (
            <div className="flex flex-col items-center gap-3 py-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Authorizing...</p>
            </div>
          )}

          {status === 'approved' && (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="p-3 rounded-full bg-emerald-500/10">
                <CheckCircle className="h-10 w-10 text-emerald-500" />
              </div>
              <div className="text-center space-y-1">
                <p className="text-lg font-semibold">CLI Authorized!</p>
                <p className="text-sm text-muted-foreground">
                  You can close this tab and return to your terminal.
                </p>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="p-3 rounded-full bg-red-500/10">
                <XCircle className="h-10 w-10 text-red-500" />
              </div>
              <div className="text-center space-y-1">
                <p className="text-lg font-semibold">Authorization Failed</p>
                <p className="text-sm text-muted-foreground">{errorMsg}</p>
              </div>
              <Button variant="outline" asChild className="mt-2">
                <Link to="/dashboard">Go to Dashboard</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
