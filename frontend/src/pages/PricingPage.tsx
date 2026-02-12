import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { creditsService } from '@/services/credits.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Plan, TopUp, Subscription } from '@/types';
import { Check, Coins, Zap, Crown, Users, Loader2 } from 'lucide-react';

function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function formatCredits(credits: number): string {
  if (credits >= 1_000_000) {
    return `${(credits / 1_000_000).toFixed(0)}M`;
  }
  if (credits >= 1_000) {
    return `${(credits / 1_000).toFixed(0)}K`;
  }
  return String(credits);
}

const planIcons: Record<string, React.ReactNode> = {
  starter: <Zap className="h-6 w-6" />,
  pro: <Crown className="h-6 w-6" />,
  team: <Users className="h-6 w-6" />,
};

export function PricingPage() {
  const { user, isAuthenticated } = useAuthStore();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [topUps, setTopUps] = useState<TopUp[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { plans: p, topUps: t } = await creditsService.getPlans();
        setPlans(p);
        setTopUps(t);

        if (isAuthenticated) {
          const { subscription: sub } = await creditsService.getSubscription();
          setSubscription(sub);
        }
      } catch (err) {
        console.error('Failed to load plans:', err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [isAuthenticated]);

  const handleSubscribe = async (planSlug: string) => {
    if (!isAuthenticated) {
      window.location.href = '/register';
      return;
    }

    setCheckoutLoading(planSlug);
    try {
      if (subscription?.status === 'ACTIVE' && subscription.planSlug !== planSlug) {
        // Upgrade
        await creditsService.upgradeSubscription(planSlug);
        // Reload subscription
        const { subscription: sub } = await creditsService.getSubscription();
        setSubscription(sub);
      } else {
        // New subscription
        const { checkoutUrl } = await creditsService.createCheckout(planSlug);
        window.location.href = checkoutUrl;
      }
    } catch (err) {
      console.error('Checkout failed:', err);
    } finally {
      setCheckoutLoading(null);
    }
  };

  const handleTopUp = async (topUpSlug: string) => {
    if (!isAuthenticated) {
      window.location.href = '/register';
      return;
    }

    setCheckoutLoading(topUpSlug);
    try {
      const { checkoutUrl } = await creditsService.createTopUpCheckout(topUpSlug);
      window.location.href = checkoutUrl;
    } catch (err) {
      console.error('Top-up checkout failed:', err);
    } finally {
      setCheckoutLoading(null);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your subscription? You will keep access until the end of the billing period.')) {
      return;
    }
    try {
      await creditsService.cancelSubscription();
      const { subscription: sub } = await creditsService.getSubscription();
      setSubscription(sub);
    } catch (err) {
      console.error('Cancel failed:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl px-4 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-4">
          Simple, Transparent Pricing
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Start free with 50,000 credits. Subscribe for more credits to design
          production-ready architectures with AI.
        </p>

        {isAuthenticated && user && (
          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm">
            <Coins className="h-4 w-4 text-primary" />
            <span>
              Current balance:{' '}
              <strong className="text-primary">{user.credits.toLocaleString()}</strong>{' '}
              credits
            </span>
          </div>
        )}
      </div>

      {/* Active Subscription Banner */}
      {subscription?.status === 'ACTIVE' && (
        <div className="mb-8 rounded-lg border bg-primary/5 p-4 text-center">
          <p className="text-sm text-muted-foreground">
            You're on the{' '}
            <strong className="text-foreground">{subscription.plan?.name}</strong>{' '}
            plan. Credits reset on{' '}
            <strong className="text-foreground">
              {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
            </strong>
            .
          </p>
          <Button variant="ghost" size="sm" className="mt-2 text-destructive" onClick={handleCancel}>
            Cancel Subscription
          </Button>
        </div>
      )}

      {/* Plan Cards */}
      <div className="grid gap-6 md:grid-cols-3 mb-16">
        {plans.map((plan) => {
          const isCurrentPlan = subscription?.status === 'ACTIVE' && subscription.planSlug === plan.slug;
          const isHigherPlan =
            subscription?.status === 'ACTIVE' &&
            plans.findIndex((p) => p.slug === plan.slug) >
              plans.findIndex((p) => p.slug === subscription.planSlug);
          const isPopular = plan.slug === 'pro';

          return (
            <Card
              key={plan.slug}
              className={`relative flex flex-col ${
                isPopular ? 'border-primary shadow-lg scale-[1.02]' : ''
              } ${isCurrentPlan ? 'border-green-500' : ''}`}
            >
              {isPopular && !isCurrentPlan && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">
                    Most Popular
                  </Badge>
                </div>
              )}
              {isCurrentPlan && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-green-600 text-white">Current Plan</Badge>
                </div>
              )}
              <CardHeader className="text-center pb-2">
                <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  {planIcons[plan.slug] || <Zap className="h-6 w-6" />}
                </div>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="text-center mb-6">
                  <span className="text-4xl font-bold">{formatPrice(plan.price)}</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <div className="text-center mb-6">
                  <Badge variant="secondary" className="text-sm">
                    {formatCredits(plan.credits)} credits/month
                  </Badge>
                </div>
                <ul className="space-y-3">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  variant={isCurrentPlan ? 'secondary' : isPopular ? 'default' : 'outline'}
                  disabled={isCurrentPlan || checkoutLoading === plan.slug}
                  onClick={() => handleSubscribe(plan.slug)}
                >
                  {checkoutLoading === plan.slug ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  {isCurrentPlan
                    ? 'Current Plan'
                    : isHigherPlan
                      ? 'Upgrade'
                      : 'Subscribe'}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* Top-Up Section */}
      <div className="mb-12">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold mb-2">Need More Credits?</h2>
          <p className="text-muted-foreground">
            Buy a one-time credit top-up. Credits are added to your current
            balance instantly.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3 max-w-3xl mx-auto">
          {topUps.map((topUp) => (
            <Card key={topUp.slug} className="text-center">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{topUp.name}</CardTitle>
              </CardHeader>
              <CardContent className="pb-2">
                <div className="text-3xl font-bold mb-1">
                  {formatPrice(topUp.price)}
                </div>
                <Badge variant="secondary">
                  {formatCredits(topUp.credits)} credits
                </Badge>
              </CardContent>
              <CardFooter>
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={!isAuthenticated || checkoutLoading === topUp.slug}
                  onClick={() => handleTopUp(topUp.slug)}
                >
                  {checkoutLoading === topUp.slug ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  Buy Credits
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
        {!isAuthenticated && (
          <p className="text-center text-sm text-muted-foreground mt-4">
            <a href="/register" className="text-primary underline">
              Create an account
            </a>{' '}
            to purchase credits.
          </p>
        )}
      </div>

      {/* Free Tier Info */}
      <div className="text-center rounded-lg border bg-muted/50 p-8">
        <h3 className="text-xl font-semibold mb-2">Free to Start</h3>
        <p className="text-muted-foreground max-w-lg mx-auto">
          Every new account gets <strong>50,000 free credits</strong> -- enough
          for a full architecture session. No credit card required.
        </p>
      </div>
    </div>
  );
}
