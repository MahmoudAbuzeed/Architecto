import { useState, useEffect } from 'react';
import { authService } from '@/services/auth.service';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Copy, Check, Users, Gift, Link2 } from 'lucide-react';
import { SEO } from '@/components/SEO';

interface ReferralStats {
  referralCode: string;
  referralLink: string;
  totalReferrals: number;
  totalProDaysEarned: number;
  bankedProDays: number;
  proAccessUntil: string | null;
  recentRewards: Array<{ id: string; referredId: string; referrerDays: number; status: string; createdAt: string }>;
}

export function ReferralPage() {
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authService.getReferralStats()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  const copyLink = () => {
    if (!stats) return;
    navigator.clipboard.writeText(stats.referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="container mx-auto max-w-3xl py-8 px-4">
      <SEO title="Referral Program" description="Invite friends and you both get 7 days of Pro free for every signup." path="/referrals" />
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Referral Program</h1>
        <p className="text-muted-foreground mt-1">
          Invite friends — you both get 7 days of Pro free for every signup
        </p>
      </div>

      {/* Share Link */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Link2 className="h-5 w-5 text-purple-600" />
            Your Referral Link
          </CardTitle>
          <CardDescription>Share this link with friends to earn free Pro time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="flex-1 rounded-md border bg-muted/50 px-3 py-2 text-sm font-mono truncate">
              {stats.referralLink}
            </div>
            <Button onClick={copyLink} variant="outline" className="shrink-0 gap-2">
              {copied ? (
                <><Check className="h-4 w-4 text-green-500" /> Copied</>
              ) : (
                <><Copy className="h-4 w-4" /> Copy</>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-purple-100 dark:bg-purple-950 flex items-center justify-center">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalReferrals}</p>
                <p className="text-sm text-muted-foreground">Total Referrals</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center">
                <Gift className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalProDaysEarned.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Pro Days Earned</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current grant status */}
      {(stats.proAccessUntil || stats.bankedProDays > 0) && (
        <Card className="mb-6 border-purple-200 dark:border-purple-900 bg-purple-50/50 dark:bg-purple-950/20">
          <CardContent className="pt-6 text-sm">
            {stats.proAccessUntil && (
              <p className="text-foreground">
                🎉 Your free Pro access is active until{' '}
                <strong>
                  {new Date(stats.proAccessUntil).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </strong>
                .
              </p>
            )}
            {stats.bankedProDays > 0 && (
              <p className="text-muted-foreground mt-1">
                You have <strong>{stats.bankedProDays}</strong> Pro day
                {stats.bankedProDays === 1 ? '' : 's'} saved — they’ll activate
                automatically when your current plan ends.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* How it works */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">How It Works</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3 text-sm text-muted-foreground">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-950 text-xs font-bold text-purple-600">1</span>
              <span>Share your referral link with friends or colleagues</span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-950 text-xs font-bold text-purple-600">2</span>
              <span>They sign up using your link and get 7 days of Pro free</span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-950 text-xs font-bold text-purple-600">3</span>
              <span>You also get 7 days of Pro free — and it stacks with every referral. Already on a paid plan? We save your days for when it ends.</span>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
