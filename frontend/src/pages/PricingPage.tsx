import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { creditsService } from '@/services/credits.service';
import { contactService } from '@/services/contact.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Plan, TopUp, Subscription } from '@/types';
import { Check, X, Coins, Zap, Crown, Users, Loader2, Sparkles, Building2, Tag, CheckCircle2 } from 'lucide-react';

function formatPrice(cents: number): string {
  if (cents === 0) return 'Free';
  return `$${(cents / 100).toFixed(0)}`;
}

function formatCredits(credits: number): string {
  if (credits >= 1_000_000) {
    const val = credits / 1_000_000;
    return val % 1 === 0 ? `${val}M` : `${val.toFixed(1)}M`;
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
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('monthly');

  const [contactOpen, setContactOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    company: '',
    teamSize: '',
    message: '',
  });
  const [contactLoading, setContactLoading] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  function openContactDialog() {
    setContactForm({
      name: user?.name ?? '',
      email: user?.email ?? '',
      company: '',
      teamSize: '',
      message: '',
    });
    setContactSuccess(false);
    setContactError(null);
    setContactOpen(true);
  }

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    setContactLoading(true);
    setContactError(null);
    try {
      await contactService.submitInquiry({
        name: contactForm.name,
        email: contactForm.email,
        company: contactForm.company || undefined,
        teamSize: contactForm.teamSize || undefined,
        message: contactForm.message,
      });
      setContactSuccess(true);
    } catch {
      setContactError('Something went wrong. Please try again or email us directly at enterprise@archeticto.com.');
    } finally {
      setContactLoading(false);
    }
  }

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
        const { checkoutUrl } = await creditsService.createCheckout(planSlug, billingPeriod);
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

  const getDisplayPrice = (plan: Plan): { main: number; original?: number; savingsLabel?: string } => {
    if (billingPeriod === 'annual' && plan.annualPrice) {
      const monthlyEquivalent = Math.round(plan.annualPrice / 12);
      const savedPerYear = plan.price * 12 - plan.annualPrice;
      return {
        main: monthlyEquivalent,
        original: plan.price,
        savingsLabel: `Save ${formatPrice(savedPerYear)}/yr`,
      };
    }
    if (plan.offerPrice !== undefined) {
      return { main: plan.offerPrice, original: plan.price };
    }
    return { main: plan.price };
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
          Credits power every AI interaction — design, learn, analyze, interview, and score.
          Pick the plan that matches your workflow.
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

      {/* Billing Toggle */}
      <div className="flex items-center justify-center gap-3 mb-8">
        <button
          onClick={() => setBillingPeriod('monthly')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            billingPeriod === 'monthly'
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:text-foreground'
          }`}
        >
          Monthly
        </button>
        <button
          onClick={() => setBillingPeriod('annual')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 ${
            billingPeriod === 'annual'
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:text-foreground'
          }`}
        >
          Annual
          <Badge className="bg-emerald-500 text-white border-0 text-[10px] px-1.5 py-0">
            2 months free
          </Badge>
        </button>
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
          const pricing = getDisplayPrice(plan);
          const hasOffer = billingPeriod === 'monthly' && plan.offerPrice !== undefined;

          return (
            <Card
              key={plan.slug}
              className={`relative flex flex-col ${
                isPopular ? 'border-primary shadow-lg ring-1 ring-primary/20' : ''
              } ${isCurrentPlan ? 'border-green-500' : ''}`}
            >
              {/* Top badges */}
              {hasOffer && !isCurrentPlan && !isFreePlan && (
                <div className="absolute -top-3 right-3">
                  <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 gap-1">
                    <Tag className="h-3 w-3" />
                    Limited Offer
                  </Badge>
                </div>
              )}
              {billingPeriod === 'annual' && pricing.savingsLabel && !isCurrentPlan && !isFreePlan && (
                <div className="absolute -top-3 right-3">
                  <Badge className="bg-emerald-500 text-white border-0">
                    {pricing.savingsLabel}
                  </Badge>
                </div>
              )}
              {isPopular && !isCurrentPlan && (
                <div className="absolute -top-3 left-3">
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
                  {pricing.original && !isFreePlan ? (
                    <div>
                      <span className="text-lg text-muted-foreground line-through mr-2">
                        {formatPrice(pricing.original)}
                      </span>
                      <span className="text-3xl font-bold">{formatPrice(pricing.main)}</span>
                      <span className="text-muted-foreground text-sm">/mo</span>
                    </div>
                  ) : (
                    <div>
                      <span className="text-3xl font-bold">{formatPrice(pricing.main)}</span>
                      {pricing.main > 0 && <span className="text-muted-foreground text-sm">/mo</span>}
                    </div>
                  )}
                  {billingPeriod === 'annual' && plan.annualPrice && !isFreePlan && (
                    <p className="text-[11px] text-muted-foreground mt-1">
                      Billed {formatPrice(plan.annualPrice)}/year
                    </p>
                  )}
                  {/* Credit amount badge */}
                  {!isFreePlan && (
                    <Badge variant="secondary" className="mt-2 text-xs">
                      <Coins className="h-3 w-3 mr-1" />
                      {plan.creditsPerSeat
                        ? `${formatCredits(plan.creditsPerSeat)}/seat/mo`
                        : `${formatCredits(plan.credits)}/mo`}
                    </Badge>
                  )}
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
        <Button variant="outline" onClick={openContactDialog}>
          Contact Sales
        </Button>
      </div>

      {/* Enterprise Contact Dialog */}
      <Dialog open={contactOpen} onOpenChange={setContactOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              Contact Enterprise Sales
            </DialogTitle>
            <DialogDescription>
              Tell us about your team and we'll get back to you within 1 business day.
            </DialogDescription>
          </DialogHeader>

          {contactSuccess ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <CheckCircle2 className="h-12 w-12 text-green-500" />
              <h3 className="text-lg font-semibold">Message received!</h3>
              <p className="text-sm text-muted-foreground">
                Thanks for reaching out. We'll follow up at <strong>{contactForm.email}</strong> within 1 business day.
              </p>
              <Button variant="outline" className="mt-2" onClick={() => setContactOpen(false)}>
                Close
              </Button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="contact-name">Name *</Label>
                  <Input
                    id="contact-name"
                    placeholder="Your name"
                    value={contactForm.name}
                    onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-email">Work Email *</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="you@company.com"
                    value={contactForm.email}
                    onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="contact-company">Company</Label>
                  <Input
                    id="contact-company"
                    placeholder="Acme Inc."
                    value={contactForm.company}
                    onChange={(e) => setContactForm((f) => ({ ...f, company: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-team-size">Team Size</Label>
                  <select
                    id="contact-team-size"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    value={contactForm.teamSize}
                    onChange={(e) => setContactForm((f) => ({ ...f, teamSize: e.target.value }))}
                  >
                    <option value="">Select…</option>
                    <option value="5-10">5–10 people</option>
                    <option value="10-25">10–25 people</option>
                    <option value="25-50">25–50 people</option>
                    <option value="50+">50+ people</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contact-message">Message *</Label>
                <Textarea
                  id="contact-message"
                  placeholder="Tell us what you need — SSO, on-premise, custom integrations, seat count, timeline…"
                  className="min-h-[100px] resize-none"
                  value={contactForm.message}
                  onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))}
                  required
                />
              </div>

              {contactError && (
                <p className="text-sm text-destructive">{contactError}</p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="ghost" onClick={() => setContactOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={contactLoading}>
                  {contactLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Send Message
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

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
                ['Monthly Credits', '50K', '1.4M', '2.4M', '1.47M/seat'],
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
