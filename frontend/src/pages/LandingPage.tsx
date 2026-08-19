import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { motion, useInView } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth.store';
import { useFeatureFlagStore } from '@/store/feature-flags.store';
import {
  ArrowRight,
  GraduationCap,
  PenTool,
  Sparkles,
  CheckCircle2,
  Globe,
  Trophy,
  Terminal,
  Route,
  Brain,
  MessageSquare,
  Layers,
  Database,
  FileCode2,
  Smartphone,
  Cloud,
  FlaskConical,
  RefreshCw,
  LayoutDashboard,
  Palette,
  BookOpen,
  BarChart3,
  Component,
  ClipboardCheck,
  XCircle,
  GitCompare,
} from 'lucide-react';
import { LottieDogLogo } from '@/components/animations/LottieDogLogo';
import {
  fadeUp,
  fadeIn,
  scaleIn,
  staggerContainer,
} from '@/lib/motion';
import { SHOW_USD_PRICING, formatEgp, detectPreferredCurrency } from '@/lib/pricing-display';

/* ------------------------------------------------------------------ */
/*  Animated counter                                                    */
/* ------------------------------------------------------------------ */
function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  // Initialize at the real value so crawlers and pre-scroll readers never
  // see "0"; the count-up animation kicks in once scrolled into view.
  const [count, setCount] = useState(target);

  useEffect(() => {
    if (!inView) return;
    let frame: number;
    const duration = 1400;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {count}
      {suffix}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Data                                                                */
/* ------------------------------------------------------------------ */
const modes = [
  {
    icon: GraduationCap,
    label: 'Learn',
    description: 'Master system design and 111 categories across Web, Mobile, DevOps, Data & AI and more — with AI tutors that meet you at your level, hands-on challenges, and XP that tracks real progress.',
    color: 'text-green-500 bg-green-500/10 border-green-500/20',
    href: '/learn',
  },
  {
    icon: PenTool,
    label: 'Design',
    description: 'Then prove it. Describe a system and design it end to end — diagrams, DB schemas, API contracts, scaling strategy, and a score telling you how a senior would rate it.',
    color: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    href: '/dashboard',
  },
];

const highlights = [
  {
    icon: GraduationCap,
    title: 'Everything in one place — not five open tabs',
    tag: 'New',
    description: 'System Design, Web Dev, DevOps, Data & AI, Mobile, and more — 111 categories, each with an AI tutor that meets you at your level and challenges that make you apply it. Stop scattering your growth across platforms you forget to cancel.',
    features: ['111 categories across 10+ branches', 'AI tutor adapts to your level', 'Coding challenges & quizzes', 'XP, streaks & achievements'],
    color: 'from-green-500 to-emerald-500',
  },
  {
    icon: Route,
    title: 'A roadmap to your next title',
    description: 'Tell the AI where you are and the role you\'re aiming for. It builds a personalized, phased path from your current level to the next — curriculum plus AI-generated topics to fill every gap.',
    features: ['Personalized to your level', 'Phased learning roadmap', 'Mix of curriculum + AI topics', 'Progress tracking'],
    color: 'from-violet-500 to-purple-500',
  },
  {
    icon: Brain,
    title: 'Practice the exact skill that gets you promoted',
    description: 'Describe any system in plain English and design it with AI: architecture diagrams, database designs, API contracts, scaling notes, and infra code — scored and versioned so you can watch yourself level up.',
    features: ['Mermaid & React Flow diagrams', 'Export to Terraform, K8s, Docker', 'Design scoring & versioning', 'Public design gallery'],
    color: 'from-blue-500 to-cyan-500',
  },
];

// EGP amounts are Paymob's charged prices in piastres — keep in sync with
// backend/src/subscription/plans.config.ts (providerKeys.PAYMOB). Shown as the
// primary price for Egyptian visitors (detectPreferredCurrency) and while
// SHOW_USD_PRICING is off (Paymob review mode).
const pricingPlans = [
  {
    name: 'Free',
    price: 0,
    originalPrice: undefined as number | undefined,
    egpPrice: undefined as number | undefined,
    egpOriginalPrice: undefined as number | undefined,
    offer: false,
    popular: false,
    description: 'Learn system design, free forever',
    highlights: ['All learning tracks · fast AI tutor', '1 free system design', 'Community gallery'],
    cta: 'Get Started Free',
  },
  {
    name: 'Pro',
    price: 19,
    originalPrice: 29,
    egpPrice: 95000,
    egpOriginalPrice: 145000,
    offer: true,
    popular: false,
    description: 'For serious engineers leveling up',
    highlights: ['Unlimited system designs', 'Full-power AI tutor (advanced model)', 'Career Paths — role roadmaps', 'Voice mode — AI reads aloud'],
    cta: 'Get Pro',
  },
  {
    name: 'Pro+',
    price: 29,
    originalPrice: 39,
    egpPrice: 145000,
    egpOriginalPrice: 195000,
    offer: true,
    popular: true,
    description: 'Maximum individual power',
    highlights: ['Everything in Pro', 'Top-tier AI — 50 premium designs/mo', 'Unlimited designs & interviews', 'Priority support'],
    cta: 'Get Pro+',
  },
];

const stats = [
  { value: 111, suffix: '', label: 'Categories' },
  { value: 100, suffix: '%', label: 'Free to Learn' },
  { value: 6, suffix: '', label: 'Languages' },
  { value: 10, suffix: '+', label: 'Learning Branches' },
];

/* ------------------------------------------------------------------ */
/*  Landing Page                                                        */
/* ------------------------------------------------------------------ */
export function LandingPage() {
  const { isAuthenticated } = useAuthStore();
  // Match /pricing: Egyptian visitors (or a saved EGP toggle choice) see EGP
  // as the primary price so landing and /pricing never disagree.
  const showEgpPricing = !SHOW_USD_PRICING || detectPreferredCurrency() === 'EGP';
  const isFeatureEnabled = useFeatureFlagStore((s) => s.isEnabled);
  // Hide pricing while payments are gated (migrating payout providers). Fail-closed for all.
  const paymentsEnabled = isFeatureEnabled('subscription');
  const ctaLink = isAuthenticated ? '/dashboard' : '/register';

  return (
    <div className="flex flex-col overflow-x-clip">
      <SEO
        title="Architecto — Learn System Design. Then Actually Build It."
        description="The platform for engineers leveling up. Learn system design and 111 engineering categories with AI tutors, then design real architectures with an AI partner that diagrams, scores, and critiques your work — the skill that gets you to senior, staff, and architect."
        path="/"
      />

      {/* =================== HERO =================== */}
      <section className="relative overflow-hidden pt-6 pb-14 sm:pt-10 sm:pb-20 md:pt-14 md:pb-28">
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div
            className="absolute -top-32 -left-32 h-[420px] w-[420px] bg-primary/20 opacity-40"
            style={{ animation: 'blob 8s ease-in-out infinite, float 6s ease-in-out infinite' }}
          />
          <div
            className="absolute -bottom-24 -right-24 h-[360px] w-[360px] bg-amber-400/20 opacity-30"
            style={{ animation: 'blob 10s ease-in-out infinite 2s, float 7s ease-in-out infinite 1s' }}
          />
          <div
            className="absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 bg-sky-400/15 opacity-25"
            style={{ animation: 'blob 12s ease-in-out infinite 4s, pulse-soft 5s ease-in-out infinite' }}
          />
        </div>

        <motion.div
          className="container relative mx-auto max-w-5xl px-4 text-center"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={scaleIn} className="mb-6 flex justify-center">
            <LottieDogLogo size={96} />
          </motion.div>

          <motion.div variants={fadeUp} className="mb-5 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs sm:text-sm font-medium bg-amber-500/10 border-amber-500/20">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Built for engineers leveling up to senior, staff & architect
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
          >
            The skill that gets you promoted
            <br />
            <span className="bg-gradient-to-r from-primary via-violet-500 to-amber-500 bg-clip-text text-transparent">
              isn't memorized. It's designed.
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mx-auto mt-5 max-w-2xl text-lg sm:text-xl text-muted-foreground"
          >
            Courses and quizzes fade by Monday. Architecto closes the loop: learn a concept with an
            AI tutor, then immediately design a real architecture with an AI partner that diagrams,
            scores, and critiques it — the exact skill that moves you to senior, staff, and architect.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Button
              size="lg"
              asChild
              className="text-base transition-all duration-200 hover:scale-105 hover:shadow-xl"
            >
              <Link to={ctaLink}>
                Design your first system free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="text-base transition-all duration-200 hover:scale-105"
            >
              <Link to="/features">
                See how it works
              </Link>
            </Button>
          </motion.div>

          <motion.p variants={fadeUp} className="mt-4 text-xs text-muted-foreground">
            No credit card required. Learn every track free with an AI tutor.
          </motion.p>
        </motion.div>
      </section>

      {/* =================== DEMO PREVIEW =================== */}
      <section className="py-10 sm:py-14 border-t bg-muted/20">
        <div className="container mx-auto max-w-5xl px-4">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <div className="rounded-2xl border bg-card shadow-lg overflow-hidden">
              <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x">
                {/* Input side */}
                <div className="p-6 sm:p-8">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <MessageSquare className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">You describe</span>
                  </div>
                  <div className="rounded-xl bg-muted/50 border p-4 sm:p-5">
                    <p className="text-sm sm:text-base leading-relaxed italic text-foreground/80">
                      "Design a ride-sharing app like Uber. It needs real-time driver matching, surge pricing, payment processing, and trip tracking for 10M daily active users."
                    </p>
                  </div>
                </div>

                {/* Output side */}
                <div className="p-6 sm:p-8">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                      <Layers className="w-4 h-4 text-green-600" />
                    </div>
                    <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">AI generates</span>
                  </div>
                  <div className="space-y-2.5">
                    {[
                      { icon: Layers, label: 'Architecture diagram', detail: 'Microservices with event-driven design' },
                      { icon: Database, label: 'Database schema', detail: 'PostgreSQL + Redis + time-series DB' },
                      { icon: FileCode2, label: 'API contracts', detail: 'REST & WebSocket endpoints' },
                      { icon: Globe, label: 'Scaling strategy', detail: 'Auto-scaling, CDN, geo-partitioning' },
                    ].map(({ icon: Icon, label, detail }) => (
                      <div key={label} className="flex items-start gap-3 rounded-lg bg-muted/50 border p-3">
                        <Icon className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                        <div>
                          <p className="text-sm font-medium">{label}</p>
                          <p className="text-xs text-muted-foreground">{detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =================== 4 MODES =================== */}
      <section className="py-14 sm:py-20 border-t bg-muted/30">
        <div className="container mx-auto max-w-6xl px-4">
          <motion.div
            className="mb-10 text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Knowing it isn't building it. Here you do both.</h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Passive learning fades. The learn-then-build loop is what makes system design stick — and what separates senior engineers from everyone who just finished the course.
            </p>
          </motion.div>

          <motion.div
            className="grid gap-4 sm:grid-cols-2 max-w-3xl mx-auto"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {modes.map((mode) => {
              const colorParts = mode.color.split(' ');
              return (
                <motion.div key={mode.label} variants={fadeUp}>
                  <Link
                    to={isAuthenticated ? mode.href : '/register'}
                    className="group block rounded-2xl border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${colorParts[1]} ${colorParts[2]} border mb-4`}>
                      <mode.icon className={`w-6 h-6 ${colorParts[0]}`} />
                    </div>
                    <h3 className="text-lg font-bold mb-2">{mode.label}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {mode.description}
                    </p>
                    <span className="inline-flex items-center gap-1 mt-4 text-sm font-medium text-primary group-hover:gap-2 transition-all">
                      Try it <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* =================== LEARNING TRACKS SHOWCASE =================== */}
      <section className="py-14 sm:py-20 border-t">
        <div className="container mx-auto max-w-6xl px-4">
          <motion.div
            className="mb-10 text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Every skill the next level demands — in one place.
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">
              No more stitching together five subscriptions and a YouTube playlist. Every track you need to grow into a senior, staff, or architect role lives here.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {[
              { icon: Component, label: 'System Design', desc: 'Distributed systems & architecture', color: 'border-blue-500/20 bg-blue-500/5', iconColor: 'text-blue-500' },
              { icon: Globe, label: 'Web Dev', desc: 'React, TypeScript & fullstack', color: 'border-pink-500/20 bg-pink-500/5', iconColor: 'text-pink-500' },
              { icon: Smartphone, label: 'Mobile Dev', desc: 'iOS, Android & cross-platform', color: 'border-purple-500/20 bg-purple-500/5', iconColor: 'text-purple-500' },
              { icon: BarChart3, label: 'Data & AI', desc: 'ML, NLP & data engineering', color: 'border-amber-500/20 bg-amber-500/5', iconColor: 'text-amber-500' },
              { icon: Cloud, label: 'DevOps', desc: 'K8s, Docker & CI/CD', color: 'border-indigo-500/20 bg-indigo-500/5', iconColor: 'text-indigo-500' },
              { icon: FlaskConical, label: 'QA & Testing', desc: 'TDD, automation & performance', color: 'border-violet-500/20 bg-violet-500/5', iconColor: 'text-violet-500' },
              { icon: RefreshCw, label: 'Agile & Scrum', desc: 'Scrum mastery & coaching', color: 'border-emerald-500/20 bg-emerald-500/5', iconColor: 'text-emerald-500' },
              { icon: LayoutDashboard, label: 'Product Mgmt', desc: 'Strategy, analytics & growth', color: 'border-violet-500/20 bg-violet-500/5', iconColor: 'text-violet-500' },
              { icon: Palette, label: 'UX & Design', desc: 'Research, UI & design systems', color: 'border-fuchsia-500/20 bg-fuchsia-500/5', iconColor: 'text-fuchsia-500' },
              { icon: BookOpen, label: 'Fundamentals', desc: 'Algorithms, DS & clean code', color: 'border-orange-500/20 bg-orange-500/5', iconColor: 'text-orange-500' },
            ].map((track) => (
              <motion.div key={track.label} variants={fadeUp}>
                <Link
                  to={isAuthenticated ? '/learn' : '/register'}
                  className={`block rounded-2xl border ${track.color} p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}
                >
                  <div className={`mx-auto w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${track.color}`}>
                    <track.icon className={`w-5 h-5 ${track.iconColor}`} />
                  </div>
                  <h3 className="text-sm font-bold mb-1">{track.label}</h3>
                  <p className="text-[11px] text-muted-foreground leading-snug">{track.desc}</p>
                </Link>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            className="mt-8 text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <p className="text-sm text-muted-foreground">
              Every track is free with an AI tutor. Upgrade to Pro to build unlimited system designs with the most advanced AI.
            </p>
          </motion.div>
        </div>
      </section>

      {/* =================== HIGHLIGHTS (3 features) =================== */}
      <section className="py-14 sm:py-20">
        <div className="container mx-auto max-w-6xl px-4">
          <motion.div
            className="mb-12 text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              One platform — learn it, then build it
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Master your track through AI tutoring and a personalized path, then design real systems to prove you've got it.
            </p>
          </motion.div>

          <div className="space-y-16">
            {highlights.map((item, idx) => {
              const Icon = item.icon;
              const isReversed = idx % 2 === 1;
              return (
                <motion.div
                  key={item.title}
                  className={`flex flex-col gap-8 items-center ${isReversed ? 'md:flex-row-reverse' : 'md:flex-row'}`}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-60px' }}
                >
                  {/* Visual */}
                  <div className="flex-1 w-full">
                    <div className={`relative rounded-2xl bg-gradient-to-br ${item.color} p-[2px]`}>
                      <div className="rounded-2xl bg-card p-8 sm:p-10">
                        <div className="flex items-center gap-3 mb-6">
                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center`}>
                            <Icon className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-xl font-bold">{item.title}</h3>
                              {item.tag && (
                                <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                                  {item.tag}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <ul className="space-y-3">
                          {item.features.map((f) => (
                            <li key={f} className="flex items-center gap-2.5 text-sm">
                              <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                              {f}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Text */}
                  <div className="flex-1 w-full">
                    <p className="text-lg text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                    <Button asChild variant="outline" className="mt-6">
                      <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                        Get Started <ArrowRight className="w-4 h-4 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================== HOW IT WORKS — THE LOOP =================== */}
      <section id="how-it-works" className="py-14 sm:py-20 bg-muted/30 border-t">
        <div className="container mx-auto max-w-6xl px-4">
          <motion.div
            className="mb-12 text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Learn it. Build it. Get graded.{' '}
              <span className="bg-gradient-to-r from-primary via-violet-500 to-amber-500 bg-clip-text text-transparent">Prove it.</span>
            </h2>
            <p className="mt-3 text-lg text-muted-foreground max-w-2xl mx-auto">
              No other platform closes this loop. Courses teach. Mock interviews judge. Architecto
              does both — every concept ends in a graded, real architecture you designed.
            </p>
          </motion.div>

          <motion.div
            className="grid gap-6 md:grid-cols-2 xl:grid-cols-4"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {/* Step 1 — Learn */}
            <motion.div variants={fadeUp} className="relative rounded-2xl border bg-card p-5 sm:p-6 flex flex-col">
              <div className="absolute -top-3 left-5 w-7 h-7 rounded-full bg-green-500 flex items-center justify-center">
                <span className="text-xs font-bold text-white">1</span>
              </div>
              <div className="flex items-center gap-2.5 mb-3 mt-1">
                <div className="w-9 h-9 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                  <GraduationCap className="w-4.5 h-4.5 text-green-500" />
                </div>
                <h3 className="font-bold">Learn</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                An AI tutor teaches the concept at your level — Socratic questions, not videos.
              </p>
              <div className="mt-auto rounded-lg bg-muted/50 border p-3 text-xs leading-relaxed">
                <p className="italic text-foreground/80">
                  "Your redirects are 10:1 reads to writes — what does that tell you about where the cache goes?"
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {['Caching', 'Load Balancing', 'Sharding'].map((t) => (
                    <span key={t} className="rounded-full border border-green-500/20 bg-green-500/5 px-2 py-0.5 text-[10px] font-medium text-green-600 dark:text-green-400">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Step 2 — Build */}
            <motion.div variants={fadeUp} className="relative rounded-2xl border bg-card p-5 sm:p-6 flex flex-col">
              <div className="absolute -top-3 left-5 w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center">
                <span className="text-xs font-bold text-white">2</span>
              </div>
              <div className="flex items-center gap-2.5 mb-3 mt-1">
                <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <PenTool className="w-4.5 h-4.5 text-blue-500" />
                </div>
                <h3 className="font-bold">Build</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Finish the topic and a matched challenge unlocks — real constraints, real stakes.
              </p>
              <div className="mt-auto rounded-lg bg-muted/50 border p-3 text-xs leading-relaxed">
                <p className="font-semibold text-foreground/90">Design a scalable URL shortener</p>
                <p className="mt-1 text-muted-foreground">500M links/mo · &lt;50ms p99 redirects · $2k/mo budget</p>
                <p className="mt-2 flex items-center gap-1.5 text-[10px] font-medium text-blue-600 dark:text-blue-400">
                  <ClipboardCheck className="h-3 w-3" />
                  You'll be graded on 5 requirements
                </p>
              </div>
            </motion.div>

            {/* Step 3 — Get graded */}
            <motion.div variants={fadeUp} className="relative rounded-2xl border bg-card p-5 sm:p-6 flex flex-col">
              <div className="absolute -top-3 left-5 w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center">
                <span className="text-xs font-bold text-white">3</span>
              </div>
              <div className="flex items-center gap-2.5 mb-3 mt-1">
                <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                  <BarChart3 className="w-4.5 h-4.5 text-amber-500" />
                </div>
                <h3 className="font-bold">Get graded</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Scored like a senior would: 6 dimensions plus a per-requirement rubric.
              </p>
              <div className="mt-auto rounded-lg bg-muted/50 border p-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground/90">Overall</span>
                  <span className="font-bold text-emerald-500">8.2 / 10</span>
                </div>
                <p className="flex items-center gap-1.5 text-muted-foreground">
                  <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" /> Collision-free short codes
                </p>
                <p className="flex items-center gap-1.5 text-muted-foreground">
                  <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" /> Caching + CDN read path
                </p>
                <p className="flex items-center gap-1.5 text-muted-foreground">
                  <XCircle className="h-3 w-3 text-red-500 shrink-0" /> Cost check vs the $2k budget
                </p>
              </div>
            </motion.div>

            {/* Step 4 — Compare */}
            <motion.div variants={fadeUp} className="relative rounded-2xl border bg-card p-5 sm:p-6 flex flex-col">
              <div className="absolute -top-3 left-5 w-7 h-7 rounded-full bg-violet-500 flex items-center justify-center">
                <span className="text-xs font-bold text-white">4</span>
              </div>
              <div className="flex items-center gap-2.5 mb-3 mt-1">
                <div className="w-9 h-9 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                  <GitCompare className="w-4.5 h-4.5 text-violet-500" />
                </div>
                <h3 className="font-bold">Compare</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                See the reference architecture — the decisions the best make, and the pitfalls you dodged.
              </p>
              <div className="mt-auto rounded-lg bg-muted/50 border p-3 text-xs space-y-1.5">
                <p className="font-semibold text-foreground/90">How the best do it</p>
                <p className="text-muted-foreground">Base62 counter — no collision checks needed</p>
                <p className="flex items-center gap-1.5 text-violet-600 dark:text-violet-400 font-medium text-[10px]">
                  <CheckCircle2 className="h-3 w-3 shrink-0" /> Pitfall you avoided: hash + retry loop on writes
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Loop-back + CTA */}
          <motion.div
            className="mt-10 flex flex-col items-center gap-4 text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <RefreshCw className="h-4 w-4 text-primary" />
              Then the next topic unlocks the next challenge. Every loop compounds.
            </p>
            <Button size="lg" asChild className="transition-all duration-200 hover:scale-105 hover:shadow-xl">
              <Link to={ctaLink}>
                Start the loop free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* =================== STATS BAR =================== */}
      <section className="py-10 border-t border-b">
        <div className="container mx-auto max-w-5xl px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((stat) => (
              <div
                key={stat.label}
                role="group"
                aria-label={`${stat.value}${stat.suffix} ${stat.label}`}
              >
                <p className="text-3xl sm:text-4xl font-extrabold text-primary" aria-hidden="true">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-sm text-muted-foreground mt-1" aria-hidden="true">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================== MORE FEATURES LINK =================== */}
      <section className="py-14 sm:py-16">
        <div className="container mx-auto max-w-4xl px-4">
          <motion.div
            className="text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">
              Everything else you'd expect
            </h2>
            <p className="text-muted-foreground mb-6">
              Start from design templates, follow AI-generated career paths, earn XP, or use the CLI from your terminal.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {[
                { icon: Component, label: 'Design Templates' },
                { icon: Trophy, label: 'Gamification & XP' },
                { icon: Route, label: 'AI Career Paths' },
                { icon: Terminal, label: 'CLI Tool' },
                { icon: Globe, label: '6 Languages' },
              ].map(({ icon: Icon, label }) => (
                <span key={label} className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm">
                  <Icon className="h-3.5 w-3.5 text-primary" />
                  {label}
                </span>
              ))}
            </div>
            <Button asChild variant="outline" size="lg">
              <Link to="/features">
                See All Features <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* =================== PRICING =================== */}
      {paymentsEnabled && (
      <section className="py-14 sm:py-20 bg-muted/40">
        <div className="container mx-auto max-w-6xl px-4">
          <motion.div
            className="mb-10 text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Simple, transparent pricing</h2>
            <p className="mt-3 text-lg text-muted-foreground">Start free. Upgrade when you're ready to go pro.</p>
          </motion.div>

          <motion.div
            className="grid gap-5 sm:grid-cols-3 max-w-5xl mx-auto"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {pricingPlans.map((plan) => (
              <motion.div
                key={plan.name}
                variants={fadeUp}
                className={`relative flex flex-col rounded-2xl border bg-card p-6 sm:p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                  plan.popular ? 'ring-2 ring-primary' : ''
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-xs font-semibold text-primary-foreground">
                    Most Popular
                  </span>
                )}
                {plan.offer && (
                  <span className="absolute -top-3 right-4 rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold text-white">
                    Limited Offer
                  </span>
                )}
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <div className="mt-3 flex flex-wrap items-baseline gap-1">
                  {plan.price === 0 ? (
                    <span className="text-4xl font-extrabold">Free</span>
                  ) : !(showEgpPricing && plan.egpPrice != null) ? (
                    <>
                      {plan.originalPrice && (
                        <span className="text-lg text-muted-foreground line-through mr-2">${plan.originalPrice}</span>
                      )}
                      <span className="text-4xl font-extrabold">${plan.price}</span>
                      <span className="text-muted-foreground">/mo</span>
                    </>
                  ) : (
                    <>
                      {plan.egpOriginalPrice && (
                        <span className="whitespace-nowrap text-base text-muted-foreground line-through mr-2">
                          {formatEgp(plan.egpOriginalPrice)}
                        </span>
                      )}
                      <span className="whitespace-nowrap text-3xl font-extrabold">
                        {formatEgp(plan.egpPrice)}
                        <span className="ml-1 text-base font-normal text-muted-foreground">/mo</span>
                      </span>
                    </>
                  )}
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{plan.description}</p>
                <ul className="mt-5 flex-1 space-y-2">
                  {plan.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      {h}
                    </li>
                  ))}
                </ul>
                <Button asChild className="mt-6 w-full" variant={plan.popular ? 'default' : 'outline'}>
                  <Link to={isAuthenticated ? '/pricing' : '/register'}>{plan.cta}</Link>
                </Button>
              </motion.div>
            ))}
          </motion.div>

          <motion.p
            variants={fadeIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-8 text-center text-muted-foreground"
          >
            Enterprise? Need SSO, dedicated support, or custom prompts?{' '}
            <Link to="/contact" className="text-primary font-medium hover:underline">Contact Sales</Link>
          </motion.p>
        </div>
      </section>
      )}

      {/* =================== MOBILE APP — COMING SOON =================== */}
      <section className="relative overflow-hidden border-t py-16 sm:py-24">
        {/* Ambient brand blobs, same language as the hero */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div
            className="absolute -top-24 -left-24 h-[380px] w-[380px] rounded-full bg-violet-500/15 opacity-40"
            style={{ animation: 'blob 9s ease-in-out infinite, float 7s ease-in-out infinite' }}
          />
          <div
            className="absolute -bottom-24 -right-24 h-[340px] w-[340px] rounded-full bg-amber-400/15 opacity-30"
            style={{ animation: 'blob 11s ease-in-out infinite 2s, float 8s ease-in-out infinite 1s' }}
          />
        </div>

        <div className="container mx-auto max-w-6xl px-4">
          <motion.div
            className="grid items-center gap-12 lg:grid-cols-2"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
          >
            {/* ---- Copy side ---- */}
            <motion.div variants={fadeUp}>
              <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-500/70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-500" />
                </span>
                In the kitchen · Coming soon
              </span>

              <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">
                Architecto is going
                <br />
                <span className="bg-gradient-to-r from-primary via-violet-500 to-amber-500 bg-clip-text text-transparent">
                  mobile.
                </span>
              </h2>

              <p className="mt-5 max-w-xl text-lg text-muted-foreground">
                We're cooking a native iOS &amp; Android app so you can learn a concept, sketch an
                architecture, and keep your streak alive from anywhere. Same AI tutor, same design
                partner — now in your pocket.
              </p>

              {/* Subscription unlock highlight */}
              <div className="mt-6 rounded-2xl border bg-card/80 p-4 shadow-sm backdrop-blur-sm sm:p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-violet-600 text-white shadow-sm">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold">Your subscription comes with you</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      One Pro plan unlocks every Pro feature on <span className="font-medium text-foreground">both web and mobile</span>.
                      Subscribe today and you're ready the moment the app drops — no extra cost.
                    </p>
                  </div>
                </div>
              </div>

              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {[
                  { icon: GraduationCap, label: 'AI tutor on the go' },
                  { icon: PenTool, label: 'Design & diagram anywhere' },
                  { icon: Trophy, label: 'Streaks & XP synced' },
                  { icon: Cloud, label: 'Picks up where web left off' },
                ].map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-center gap-2 text-sm">
                    <Icon className="h-4 w-4 shrink-0 text-primary" />
                    {label}
                  </li>
                ))}
              </ul>

              {/* Store "coming soon" chips */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-xl border bg-card px-4 py-2.5 text-sm font-medium opacity-80">
                  <Smartphone className="h-4 w-4 text-primary" />
                  App Store
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Soon
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 rounded-xl border bg-card px-4 py-2.5 text-sm font-medium opacity-80">
                  <Smartphone className="h-4 w-4 text-primary" />
                  Google Play
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Soon
                  </span>
                </span>
                {paymentsEnabled && (
                  <Button asChild variant="outline" className="hover:scale-105 transition-transform">
                    <Link to={isAuthenticated ? '/pricing' : '/register'}>
                      Go Pro now <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                )}
              </div>
            </motion.div>

            {/* ---- Phone mockup side ---- */}
            <motion.div variants={scaleIn} className="flex justify-center lg:justify-end">
              <div
                className="relative"
                style={{ animation: 'float 6s ease-in-out infinite' }}
              >
                {/* Glow behind the device */}
                <div className="pointer-events-none absolute inset-0 -z-10 scale-110 rounded-[3rem] bg-gradient-to-br from-primary/25 via-violet-500/20 to-amber-400/20 blur-2xl" />

                {/* Device frame */}
                <div className="relative w-[260px] rounded-[2.5rem] border border-white/10 bg-neutral-900 p-3 shadow-2xl sm:w-[280px]">
                  {/* Notch */}
                  <div className="absolute left-1/2 top-3 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-neutral-900" />
                  {/* Screen */}
                  <div className="relative overflow-hidden rounded-[2rem] bg-background">
                    {/* App header */}
                    <div className="bg-gradient-to-br from-primary via-violet-600 to-indigo-700 px-4 pb-6 pt-8 text-white">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                          <Sparkles className="h-4 w-4" />
                        </div>
                        <span className="text-sm font-bold">Architecto</span>
                        <span className="ml-auto rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold">
                          PRO
                        </span>
                      </div>
                      <p className="mt-4 text-xs text-white/70">Today's loop</p>
                      <p className="text-lg font-bold leading-tight">Design a URL shortener</p>
                    </div>

                    {/* App body */}
                    <div className="space-y-3 p-4">
                      {[
                        { icon: GraduationCap, title: 'Learn: Consistent hashing', tone: 'from-emerald-500 to-teal-500' },
                        { icon: PenTool, title: 'Build: Sketch the write path', tone: 'from-violet-500 to-purple-500' },
                        { icon: BarChart3, title: 'Score: 92 / 100', tone: 'from-amber-500 to-orange-500' },
                      ].map(({ icon: Icon, title, tone }) => (
                        <div key={title} className="flex items-center gap-3 rounded-xl border bg-card p-3">
                          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${tone} text-white`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <span className="text-xs font-medium leading-tight">{title}</span>
                          <CheckCircle2 className="ml-auto h-4 w-4 text-primary" />
                        </div>
                      ))}

                      {/* Streak card */}
                      <div className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-primary/10 to-violet-500/10 p-3">
                        <Trophy className="h-5 w-5 text-amber-500" />
                        <div>
                          <p className="text-xs font-semibold">12-day streak 🔥</p>
                          <p className="text-[10px] text-muted-foreground">Keep it going on mobile</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* =================== FINAL CTA =================== */}
      <section className="relative overflow-hidden py-20 sm:py-28 bg-gradient-to-br from-primary via-violet-600 to-indigo-700 text-white">
        <div className="pointer-events-none absolute inset-0 -z-0">
          <div className="absolute -top-20 -right-20 h-80 w-80 rounded-full bg-white/10" style={{ animation: 'blob 8s ease-in-out infinite' }} />
          <div className="absolute -bottom-16 -left-16 h-60 w-60 rounded-full bg-white/10" style={{ animation: 'blob 10s ease-in-out infinite 3s' }} />
        </div>
        <div className="container relative z-10 mx-auto max-w-3xl px-4 text-center">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
              The next level
              <br />
              won't wait.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-white/80">
              Learn it, build it, and walk into your next review with real systems you've designed —
              not a stack of half-finished courses. Start free, no card needed.
            </p>
            <Button size="lg" variant="secondary" asChild className="mt-8 text-base hover:scale-105 transition-transform">
              <Link to={ctaLink}>
                Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>
      {/* Footer is rendered site-wide by Layout (see components/layout/Footer.tsx). */}
    </div>
  );
}

