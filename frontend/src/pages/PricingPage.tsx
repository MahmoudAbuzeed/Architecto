import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { creditsService } from '@/services/credits.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Plan, TopUp, Subscription } from '@/types';
import { Check, X, Coins, Zap, Crown, Users, Loader2, Sparkles, Building2 } from 'lucide-react';

function formatPrice(cents: number): string {
  if (cents === 0) return 'Free';
  return `$${(cents / 100).toFixed(0)}`;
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
  free: <Zap className="h-6 w-6" />,
  pro: <Crown className="h-6 w-6" />,
  'pro-plus': <Sparkles className="h-6 w-6" />,
  team: <Users className="h-6 w-6" />,
};

const planHighlight: Record<string, boolean> = {
  free: false,
  pro: true,
  'pro-plus': false,
  team: false,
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
    if (planSlug === 'free') return;
    if (!isAuthenticated) {
      window.location.href = '/register';
      return;
    }

    setCheckoutLoading(planSlug);
    try {
      if (subscription?.status === 'ACTIVE' && subscription.planSlug !== planSlug) {
        await creditsService.upgradeSubscription(planSlug);
        const { subscription: sub } = await creditsService.getSubscription();
        setSubscription(sub);
      } else {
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
    <div className="container mx-auto max-w-7xl px-4 py-8 sm:py-12">
      {/* Header */}
      <div className="text-center mb-8 sm:mb-12">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-3 sm:mb-4">
          Choose Your Plan
        </h1>
        <p className="text-sm sm:text-lg text-muted-foreground max-w-2xl mx-auto">
          Unlimited features, not tokens. Pick the plan that matches your workflow —
          from solo engineers to entire teams.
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
            <strong className="text-foreground">{subscription.plan?.name || subscription.planSlug}</strong>{' '}
            plan. Renews on{' '}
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
      <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 mb-10 sm:mb-16">
        {plans.map((plan) => {
          const isCurrentPlan = subscription?.status === 'ACTIVE' && subscription.planSlug === plan.slug;
          const isFreePlan = plan.slug === 'free';
          const isPopular = planHighlight[plan.slug];
          const isUserOnFree = !subscription || subscription.status !== 'ACTIVE';

          return (
            <Card
              key={plan.slug}
              className={`relative flex flex-col ${
                isPopular ? 'border-primary shadow-lg ring-1 ring-primary/20' : ''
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
                <CardDescription className="text-xs">{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="text-center mb-4">
                  <span className="text-3xl font-bold">{formatPrice(plan.price)}</span>
                  {plan.price > 0 && <span className="text-muted-foreground text-sm">/month</span>}
                </div>
                <ul className="space-y-2.5">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs">
                      <Check className="h-3.5 w-3.5 text-green-500 mt-0.5 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                {isFreePlan ? (
                  <Button
                    className="w-full"
                    variant="outline"
                    disabled={isUserOnFree}
                    asChild={!isUserOnFree}
                  >
                    {isUserOnFree ? (
                      <span>Current Plan</span>
                    ) : (
                      <a href="/register">Get Started Free</a>
                    )}
                  </Button>
                ) : (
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
                      : subscription?.status === 'ACTIVE'
                        ? 'Switch Plan'
                        : 'Subscribe'}
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* Enterprise CTA */}
      <div className="mb-16 text-center rounded-lg border bg-muted/30 p-8">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Building2 className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-semibold">Enterprise</h3>
        </div>
        <p className="text-muted-foreground max-w-lg mx-auto mb-4">
          Need SSO, dedicated support, on-premise analysis, custom prompts, or more than 5 seats?
          Contact us for a custom plan.
        </p>
        <Button variant="outline" asChild>
          <a href="mailto:enterprise@architecto.dev">Contact Sales</a>
        </Button>
      </div>

      {/* Top-Up Section */}
      <div className="mb-12">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold mb-2">Need More Credits?</h2>
          <p className="text-muted-foreground">
            Buy a one-time credit top-up. Credits are added to your balance instantly.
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
                  ${(topUp.price / 100).toFixed(2)}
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

      {/* Comparison Table */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-center mb-6">Feature Comparison</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Feature</th>
                <th className="text-center py-3 px-4 font-medium">Free</th>
                <th className="text-center py-3 px-4 font-medium text-primary">Pro</th>
                <th className="text-center py-3 px-4 font-medium">Pro+</th>
                <th className="text-center py-3 px-4 font-medium">Team</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Design Sessions', '3', 'Unlimited', 'Unlimited', 'Unlimited'],
                ['Architecture Analysis', '1', 'Unlimited', 'Unlimited', 'Unlimited'],
                ['Learning Curriculum', 'Assessment only', 'Full access', 'Full access', 'Full access'],
                ['Interview Prep', '--', '5/month', 'Unlimited', 'Unlimited'],
                ['IaC Export', '--', true, true, true],
                ['CI/CD Integration', '--', '--', '1 repo', 'Unlimited'],
                ['Team Workspace', '--', '--', '--', '5 seats'],
                ['Comments & ADRs', '--', '--', '--', true],
                ['Priority AI (Opus)', '--', '--', true, true],
                ['Architecture Benchmarks', '--', '--', true, true],
              ].map(([feature, ...values], i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 px-4 text-muted-foreground">{feature}</td>
                  {values.map((v, j) => (
                    <td key={j} className="text-center py-3 px-4">
                      {v === true ? (
                        <Check className="h-4 w-4 text-green-500 mx-auto" />
                      ) : v === '--' ? (
                        <X className="h-4 w-4 text-muted-foreground/30 mx-auto" />
                      ) : (
                        <span className={j === 1 ? 'text-primary font-medium' : ''}>{v}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
