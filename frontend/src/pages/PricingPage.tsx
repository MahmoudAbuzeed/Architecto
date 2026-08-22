import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import { creditsService } from '@/services/credits.service';
import { trackConversion } from '@/services/analytics';
import { trackInteraction } from '@/lib/activity-tracker';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Plan, TopUp, Subscription, ProviderInfo, PaymentProviderId } from '@/types';
import { log } from '@/lib/log';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Check, X, Zap, Crown, Users, Loader2, Sparkles, Tag, Receipt, ArrowLeft, Building2, Mail, Globe, Wallet } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import {
  SHOW_USD_PRICING,
  formatEgp,
  detectPreferredCurrency,
  PAY_CURRENCY_STORAGE_KEY,
} from '@/lib/pricing-display';

function formatPrice(cents: number): string {
  if (cents === 0) return 'Free';
  return `$${(cents / 100).toFixed(0)}`;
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

const providerLabels: Record<PaymentProviderId, string> = {
  LEMON_SQUEEZY: 'Lemon Squeezy',
  STRIPE: 'Card (Stripe)',
  PADDLE: 'Paddle',
  PAYMOB: 'Paymob (EGP)',
};

type PayCurrency = 'USD' | 'EGP';

// Paymob is the only EGP provider; everything else charges USD. Keeps the
// page-level currency toggle mapped to a concrete provider without a modal.
function providerCurrency(id: PaymentProviderId): PayCurrency {
  return id === 'PAYMOB' ? 'EGP' : 'USD';
}

function formatProviderAmount(amount: number, currency: string): string {
  if (currency === 'USD') return `$${(amount / 100).toFixed(0)}`;
  // Minor-unit currencies (EGP piastres etc.) — show whole units with code.
  return `${(amount / 100).toLocaleString()} ${currency}`;
}

// EGP-primary card display, used whenever EGP is the active pay currency
// (user toggle, or forced while SHOW_USD_PRICING is off for Paymob review):
// the EGP amount takes the place of the USD price. Mirrors getDisplayPrice —
// monthly honors the launch offer (struck-through regular), annual shows the
// monthly equivalent plus a "Billed EGP …/year" line. Null when the plan has
// no Paymob pricing (caller falls back to USD).
function getEgpDisplay(
  plan: Plan,
  billingPeriod: 'monthly' | 'annual',
): { main: string; original?: string; billed?: string; savingsLabel?: string } | null {
  const egp = plan.providerPricing?.PAYMOB;
  if (!egp) return null;
  if (billingPeriod === 'annual' && egp.annualAmount != null) {
    const savedPerYear =
      egp.monthlyAmount != null ? egp.monthlyAmount * 12 - egp.annualAmount : 0;
    return {
      // Monthly equivalent rounded to whole pounds (mirrors USD's toFixed(0)).
      main: formatEgp(Math.round(egp.annualAmount / 1200) * 100)!,
      original: formatEgp(egp.monthlyAmount) ?? undefined,
      billed: formatEgp(egp.annualAmount)!,
      savingsLabel: savedPerYear > 0 ? `Save ${formatEgp(savedPerYear)}/yr` : undefined,
    };
  }
  const main = formatEgp(egp.offerMonthlyAmount ?? egp.monthlyAmount);
  if (!main) return null;
  return {
    main,
    original:
      egp.offerMonthlyAmount != null ? (formatEgp(egp.monthlyAmount) ?? undefined) : undefined,
  };
}

// Single source of truth for the feature-comparison grid — the desktop table and
// the mobile cards both render from this array (keeping two copies is what let it
// drift out of date). Cell values: `true` → included (✓), '--' → not included (✗),
// any other string → shown verbatim. This mirrors the live feature flags (learn,
// interview = prep + mock, career_paths, gallery, certificates, voice_listen,
// walkthroughs all ON; company_prep / teams OFF) and the "one free taste" gating
// in the backend PlanLimitService (Free gets one of each, paid tiers unlimited).
type ComparisonValue = string | boolean;
const comparisonRows: [string, ComparisonValue, ComparisonValue, ComparisonValue][] = [
  ['Learning tracks & AI tutor', 'All · fast', 'All · advanced', 'All · advanced'],
  ['Interactive lessons, quizzes & challenges', true, true, true],
  ['Custom AI-generated topics', '1 free', 'Unlimited', 'Unlimited'],
  ['Guided walkthroughs ("Watch")', 'Daily limit', 'Unlimited', 'Unlimited'],
  ['Completion certificates', true, true, true],
  ['System designs', '1 free', 'Unlimited', 'Unlimited'],
  ['Top-tier AI for design', '--', '--', '50 / mo'],
  ['Interview prep', '1 free', 'Unlimited', 'Unlimited'],
  ['Mock interviews', '1 free', 'Unlimited', 'Unlimited'],
  ['Career Paths — guided roadmaps', '1 free', 'Unlimited', 'Unlimited'],
  ['Voice — AI reads aloud', '--', true, true],
  ['Voice input (speak to the tutor)', true, true, true],
  ['Community gallery', true, true, true],
  ['Priority support', '--', 'Email', true],
];

export function PricingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuthStore();
  const teamsEnabled = useFeatureFlagStore((s) => s.isEnabled('teams'));
  const [plans, setPlans] = useState<Plan[]>([]);
  const [topUps, setTopUps] = useState<TopUp[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('monthly');
  const [invoiceLoading, setInvoiceLoading] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [providers, setProviders] = useState<ProviderInfo[]>([]);
  // Default: saved toggle choice, then EGP for devices that look Egyptian
  // (timezone/locale), then USD. See detectPreferredCurrency.
  const [payCurrency, setPayCurrency] = useState<PayCurrency>(detectPreferredCurrency);
  const [pendingPurchase, setPendingPurchase] = useState<
    { type: 'plan' | 'topup'; slug: string } | null
  >(null);

  const selectCurrency = (currency: PayCurrency) => {
    setPayCurrency(currency);
    localStorage.setItem(PAY_CURRENCY_STORAGE_KEY, currency);
  };

  // The currency the page prices and charges in. The toggle only exists when
  // both a USD and an EGP provider are live; otherwise the available side wins,
  // and Paymob-review mode (SHOW_USD_PRICING off) forces EGP.
  const egpAvailable = providers.some((p) => providerCurrency(p.id) === 'EGP');
  const usdAvailable = providers.some((p) => providerCurrency(p.id) === 'USD');
  const showCurrencyToggle = SHOW_USD_PRICING && egpAvailable && usdAvailable;
  const activeCurrency: PayCurrency = !SHOW_USD_PRICING
    ? 'EGP'
    : !egpAvailable
      ? 'USD'
      : !usdAvailable
        ? 'EGP'
        : payCurrency;

  // Providers eligible for checkout under the active currency. Normally one
  // (toggle → straight to checkout); more than one falls back to the picker
  // dialog; empty (misconfig) falls back to every enabled provider.
  const currencyProviders = providers.filter((p) => providerCurrency(p.id) === activeCurrency);
  const providerPool = currencyProviders.length > 0 ? currencyProviders : providers;

  // Compact USD/EGP segmented switch shown under the price on every purchasable
  // card. Currency is page-global state, so flipping it on one card updates all
  // prices and the checkout provider everywhere.
  const renderCurrencySwitch = () => (
    <div className="inline-flex items-center gap-0.5 rounded-full border p-0.5">
      {(
        [
          { currency: 'USD' as const, icon: <Globe className="h-3 w-3" /> },
          { currency: 'EGP' as const, icon: <Wallet className="h-3 w-3" /> },
        ]
      ).map(({ currency, icon }) => (
        <button
          key={currency}
          onClick={() => selectCurrency(currency)}
          aria-pressed={activeCurrency === currency}
          aria-label={`Pay in ${currency}`}
          className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
            activeCurrency === currency
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {icon}
          {currency}
        </button>
      ))}
    </div>
  );

  // Conversion funnel: pricing page viewed (authenticated users only — the
  // track endpoint is auth-gated and anon hits would just 401).
  useEffect(() => {
    if (isAuthenticated) {
      trackConversion('pricing_viewed');
    }
  }, [isAuthenticated]);

  // Remember when checkout was opened from the mobile app (?from=mobile). Stored
  // in sessionStorage so it survives the redirect out to the payment provider
  // and back, but dies with the tab — the subscription callback reads it to show
  // a "Return to app" affordance instead of routing web-ward.
  useEffect(() => {
    if (searchParams.get('from') === 'mobile') {
      sessionStorage.setItem('checkoutOrigin', 'mobile');
    }
  }, [searchParams]);

  useEffect(() => {
    const load = async () => {
      try {
        const [{ plans: p, topUps: t }, { providers: prov }] = await Promise.all([
          creditsService.getPlans(),
          creditsService.getProviders(),
        ]);
        setPlans(p);
        setTopUps(t);
        setProviders(prov);

        if (isAuthenticated) {
          const { subscription: sub } = await creditsService.getSubscription();
          setSubscription(sub);
        }
      } catch (err) {
        log.error('Failed to load plans', err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [isAuthenticated]);

  // Kick off checkout once a provider is resolved (either the only enabled one
  // or the one the user picked in the dialog).
  const startCheckout = async (
    purchase: { type: 'plan' | 'topup'; slug: string },
    provider: PaymentProviderId,
  ) => {
    setPendingPurchase(null);
    setCheckoutLoading(purchase.slug);
    try {
      const { checkoutUrl } =
        purchase.type === 'plan'
          ? await creditsService.createCheckout(purchase.slug, billingPeriod, provider)
          : await creditsService.createTopUpCheckout(purchase.slug, provider);
      window.location.href = checkoutUrl;
    } catch (err) {
      log.error('Checkout failed', err);
    } finally {
      setCheckoutLoading(null);
    }
  };

  const beginPurchase = (purchase: { type: 'plan' | 'topup'; slug: string }) => {
    if (!isAuthenticated) {
      window.location.href = '/register';
      return;
    }
    if (providers.length === 0) return;
    if (providerPool.length === 1) {
      void startCheckout(purchase, providerPool[0].id);
      return;
    }
    // Multiple providers for this currency — let the user choose.
    setPendingPurchase(purchase);
  };

  const handleSubscribe = (planSlug: string) => {
    if (planSlug === 'free') return;
    if (!isAuthenticated) {
      window.location.href = '/register';
      return;
    }
    trackInteraction('checkout_clicked', { plan: planSlug });
    beginPurchase({ type: 'plan', slug: planSlug });
  };

  const handleTopUp = (topUpSlug: string) => {
    beginPurchase({ type: 'topup', slug: topUpSlug });
  };

  // Price label for a given provider, honoring its currency (e.g. Paymob EGP).
  const providerPriceLabel = (
    purchase: { type: 'plan' | 'topup'; slug: string },
    providerId: PaymentProviderId,
  ): string | null => {
    if (purchase.type === 'plan') {
      const plan = plans.find((p) => p.slug === purchase.slug);
      const pricing = plan?.providerPricing?.[providerId];
      if (pricing && pricing.currency !== 'USD') {
        // Monthly honors the launch offer (matches what Paymob charges).
        const amt =
          billingPeriod === 'annual'
            ? pricing.annualAmount
            : (pricing.offerMonthlyAmount ?? pricing.monthlyAmount);
        if (amt != null) return formatProviderAmount(amt, pricing.currency);
      }
      if (!plan || !SHOW_USD_PRICING) return null;
      const usd = billingPeriod === 'annual' && plan.annualPrice ? plan.annualPrice : plan.price;
      return formatProviderAmount(usd, 'USD') + (billingPeriod === 'annual' ? '/yr' : '/mo');
    }
    const topUp = topUps.find((t) => t.slug === purchase.slug);
    const pricing = topUp?.providerPricing?.[providerId];
    if (pricing && pricing.currency !== 'USD' && pricing.amount != null) {
      return formatProviderAmount(pricing.amount, pricing.currency);
    }
    return topUp && SHOW_USD_PRICING ? formatProviderAmount(topUp.price, 'USD') : null;
  };

  const handleCancel = async () => {
    try {
      setIsCancelling(true);
      await creditsService.cancelSubscription();
      const { subscription: sub } = await creditsService.getSubscription();
      setSubscription(sub);
      setShowCancelDialog(false);
    } catch (err) {
      log.error('Cancel failed', err);
    } finally {
      setIsCancelling(false);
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

  // Team plan is only offered when team collaboration is enabled (the `teams`
  // feature flag); otherwise it's hidden from the pricing grid.
  const visiblePlans = plans.filter(
    (plan) => plan.slug !== 'team' || teamsEnabled,
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 sm:py-12">
      <SEO
        title="Pricing"
        description="Learn system design free with an AI tutor. Upgrade to Pro to build unlimited system designs, and Pro+ for guided Career Paths."
        path="/pricing"
      />
      {isAuthenticated && (
        <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')} className="mb-2 gap-1.5 -ml-2">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Button>
      )}
      {/* Header */}
      <div className="text-center mb-8 sm:mb-12">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-3 sm:mb-4">
          Choose Your Plan
        </h1>
        <p className="text-sm sm:text-lg text-muted-foreground max-w-2xl mx-auto">
          Learning is free. Upgrade to build unlimited system designs with the
          most advanced AI — and unlock guided Career Paths.
        </p>

        {/* Credits are internal-only under the "unlimited (fair use)" model — no
            balance is surfaced. A time-boxed grant (day pass / referral) shows via
            the Active Subscription banner below. */}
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
          <div className="flex items-center justify-center gap-2 mt-2">
            {subscription.supportsPortal !== false && (
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                disabled={invoiceLoading}
                onClick={async () => {
                  setInvoiceLoading(true);
                  try {
                    const { url } = await creditsService.getInvoicePortalUrl();
                    window.open(url, '_blank');
                  } catch (err) {
                    log.error('Invoice portal failed', err);
                  } finally {
                    setInvoiceLoading(false);
                  }
                }}
              >
                {invoiceLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Receipt className="h-3.5 w-3.5" />}
                View Invoices
              </Button>
            )}
            <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setShowCancelDialog(true)}>
              Cancel Subscription
            </Button>
          </div>
        </div>
      )}

      {/* Plan Cards — Team shows only when the `teams` feature flag is enabled */}
      <div
        className={`grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 mb-10 sm:mb-16 ${
          visiblePlans.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
        }`}
      >
        {visiblePlans.map((plan) => {
          const isCurrentPlan = subscription?.status === 'ACTIVE' && subscription.planSlug === plan.slug;
          const isFreePlan = plan.slug === 'free';
          const isPopular = planHighlight[plan.slug];
          // Only treat Free as the user's "Current Plan" if they're actually signed in
          // without an active paid subscription. Unauthenticated visitors should see a
          // "Get Started Free" CTA instead.
          const isUserOnFree = isAuthenticated && (!subscription || subscription.status !== 'ACTIVE');
          const pricing = getDisplayPrice(plan);
          // One price per card, in the active pay currency. Null (no Paymob
          // pricing on the plan) → USD display as a fallback.
          const egpDisplay =
            activeCurrency === 'EGP' && !isFreePlan ? getEgpDisplay(plan, billingPeriod) : null;
          const hasOffer =
            billingPeriod === 'monthly' &&
            (egpDisplay ? egpDisplay.original != null : plan.offerPrice !== undefined);
          const savingsLabel = egpDisplay ? egpDisplay.savingsLabel : pricing.savingsLabel;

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
              {billingPeriod === 'annual' && savingsLabel && !isCurrentPlan && !isFreePlan && (
                <div className="absolute -top-3 right-3">
                  <Badge className="bg-emerald-500 text-white border-0">
                    {savingsLabel}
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
                  {egpDisplay ? (
                    <div>
                      {egpDisplay.original && (
                        <span className="text-base text-muted-foreground line-through mr-2">
                          {egpDisplay.original}
                        </span>
                      )}
                      <span className="text-3xl font-bold">{egpDisplay.main}</span>
                      <span className="text-muted-foreground text-sm">/mo</span>
                    </div>
                  ) : pricing.original && !isFreePlan ? (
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
                  {billingPeriod === 'annual' && !isFreePlan && (
                    egpDisplay?.billed ? (
                      <p className="text-[11px] text-muted-foreground mt-1">
                        Billed {egpDisplay.billed}/year
                      </p>
                    ) : plan.annualPrice && SHOW_USD_PRICING ? (
                      <p className="text-[11px] text-muted-foreground mt-1">
                        Billed {formatPrice(plan.annualPrice)}/year
                      </p>
                    ) : null
                  )}
                  {!isFreePlan && showCurrencyToggle && (
                    <div className="mt-2 flex flex-col items-center gap-1">
                      {renderCurrencySwitch()}
                      <span className="text-[11px] text-muted-foreground">
                        {activeCurrency === 'EGP'
                          ? 'One-time payment · renew manually'
                          : 'Auto-renews · cancel anytime'}
                      </span>
                    </div>
                  )}
                  {/* Model-tier badge (replaces the old monthly-credits badge) */}
                  {!isFreePlan && (
                    <Badge variant="secondary" className="mt-2 text-xs">
                      <Sparkles className="h-3 w-3 mr-1" />
                      {plan.slug === 'pro-plus'
                        ? 'Top-tier AI · 50 premium designs/mo'
                        : plan.slug === 'team'
                          ? 'Top-tier AI · unlimited'
                          : 'Advanced AI · unlimited'}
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
                    disabled={isCurrentPlan || checkoutLoading === plan.slug || (isAuthenticated && providers.length === 0)}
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

      {/* Day-Pass Section — one-time, non-renewing full-Pro access */}
      <div className="mb-12">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold mb-2">Not ready to commit?</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Day passes unlock full Pro access for a fixed window — no subscription,
            no recurring bill. Perfect for a single project or an interview crunch.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3 max-w-3xl mx-auto">
          {topUps.map((topUp) => (
            <Card key={topUp.slug} className="text-center">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{topUp.name}</CardTitle>
              </CardHeader>
              <CardContent className="pb-2">
                {(() => {
                  // One price, in the active pay currency (USD fallback when
                  // the pass has no Paymob pricing).
                  const egpLabel = formatEgp(topUp.providerPricing?.PAYMOB?.amount);
                  if (activeCurrency === 'EGP' && egpLabel) {
                    return <div className="text-3xl font-bold mb-1">{egpLabel}</div>;
                  }
                  return (
                    <div className="text-3xl font-bold mb-1">
                      ${(topUp.price / 100).toFixed(2)}
                    </div>
                  );
                })()}
                {showCurrencyToggle && (
                  <div className="mb-2 flex justify-center">{renderCurrencySwitch()}</div>
                )}
                <Badge variant="secondary" className="gap-1">
                  <Sparkles className="h-3 w-3" />
                  Full Pro access · {topUp.days} {topUp.days === 1 ? 'day' : 'days'}
                </Badge>
              </CardContent>
              <CardFooter>
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={!isAuthenticated || checkoutLoading === topUp.slug || providers.length === 0}
                  onClick={() => handleTopUp(topUp.slug)}
                >
                  {checkoutLoading === topUp.slug ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  Get {topUp.days}-Day Pass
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
            to get a day pass.
          </p>
        )}
      </div>

      {/* Contact Sales — Enterprise */}
      <div className="mb-12">
        <Card className="max-w-3xl mx-auto border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
          <CardContent className="py-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <Building2 className="h-7 w-7 text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Need an Enterprise Plan?</h2>
            <p className="text-muted-foreground max-w-lg mx-auto mb-6">
              Custom seat counts, dedicated support, SSO, SLA guarantees, and volume discounts.
              Let's build a plan that fits your organization.
            </p>
            <Button size="lg" className="gap-2" asChild>
              <Link to="/contact">
                <Mail className="h-4 w-4" />
                Contact Sales
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Comparison Table — Desktop */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-center mb-6">Feature Comparison</h2>

        {/* Desktop table (hidden on mobile) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Feature</th>
                <th className="text-center py-3 px-4 font-medium">Free</th>
                <th className="text-center py-3 px-4 font-medium text-primary">Pro</th>
                <th className="text-center py-3 px-4 font-medium">Pro+</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map(([feature, ...values], i) => (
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

        {/* Mobile cards (shown only on small screens) */}
        <div className="sm:hidden space-y-4">
          {(['Free', 'Pro', 'Pro+'] as const).map((planName, planIdx) => (
            <div key={planName} className={`rounded-lg border p-4 ${planIdx === 1 ? 'border-primary/40 bg-primary/5' : ''}`}>
              <h3 className={`font-semibold text-sm mb-3 ${planIdx === 1 ? 'text-primary' : ''}`}>{planName}</h3>
              <div className="space-y-2">
                {comparisonRows.map(([feature, ...values], i) => {
                  const v = values[planIdx];
                  if (v === '--') return null;
                  return (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{feature}</span>
                      <span className="font-medium">
                        {v === true ? (
                          <Check className="h-3.5 w-3.5 text-green-500" />
                        ) : (
                          <span>{v}</span>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6 max-w-2xl mx-auto">
          &ldquo;1 free&rdquo; means one free taste on the Free plan, then upgrade for more.
          &ldquo;Unlimited&rdquo; plans are subject to fair use.
        </p>
      </div>

      {/* Payment Provider Picker — fallback only, when more than one provider
          serves the active currency (normally the toggle resolves it and
          Subscribe goes straight to checkout). */}
      <Dialog open={!!pendingPurchase} onOpenChange={(open) => !open && setPendingPurchase(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Choose a payment method</DialogTitle>
            <DialogDescription>
              Select how you'd like to pay. You'll be redirected to the provider's secure checkout.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {providerPool.map((p) => {
              const priceLabel = pendingPurchase
                ? providerPriceLabel(pendingPurchase, p.id)
                : null;
              return (
                <Button
                  key={p.id}
                  variant="outline"
                  className="w-full justify-between h-auto py-3"
                  disabled={checkoutLoading !== null}
                  onClick={() => pendingPurchase && startCheckout(pendingPurchase, p.id)}
                >
                  <span className="flex flex-col items-start">
                    <span className="font-medium">{providerLabels[p.id]}</span>
                    {!p.supportsAutoRenew && (
                      <span className="text-[11px] text-muted-foreground">
                        One-time payment · renew manually
                      </span>
                    )}
                  </span>
                  {priceLabel && (
                    <span className="text-sm text-muted-foreground">{priceLabel}</span>
                  )}
                </Button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel Subscription Dialog */}
      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Subscription?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel your subscription? You will keep access until the end of the billing period.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isCancelling}>Keep Subscription</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={isCancelling}
              onClick={handleCancel}
            >
              {isCancelling && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Cancel Subscription
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
