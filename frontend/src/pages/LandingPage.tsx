import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { motion, useInView } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth.store';
import {
  ArrowRight,
  GraduationCap,
  ScanSearch,
  Swords,
  PenTool,
  Sparkles,
  CheckCircle2,
  Globe,
  Trophy,
  Terminal,
  Target,
  Calendar,
  Mail,
  Check,
  Route,
  Brain,
  Users,
  Code2,
} from 'lucide-react';
import { OjitectoLogo } from '@/components/OjitectoLogo';
import { newsletterService } from '@/services/newsletter.service';
import { LottieDogLogo } from '@/components/animations/LottieDogLogo';
import {
  fadeUp,
  fadeIn,
  scaleIn,
  staggerContainer,
} from '@/lib/motion';

/* ------------------------------------------------------------------ */
/*  Animated counter                                                    */
/* ------------------------------------------------------------------ */
function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [count, setCount] = useState(0);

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
    icon: PenTool,
    label: 'Design',
    description: 'Describe a system, get full architecture with diagrams, DB schemas, API contracts, and IaC export.',
    color: 'text-blue-500 bg-blue-50 border-blue-200',
    href: '/dashboard',
  },
  {
    icon: GraduationCap,
    label: 'Learn',
    description: '121 categories across 10 branches. AI tutor, coding challenges, gamified XP, and daily challenges.',
    color: 'text-green-500 bg-green-50 border-green-200',
    href: '/learn',
  },
  {
    icon: Swords,
    label: 'Interview',
    description: '30 role tracks with multi-phase mock interviews. Behavioral, system design, coding — scored by AI.',
    color: 'text-orange-500 bg-orange-50 border-orange-200',
    href: '/interview',
  },
  {
    icon: ScanSearch,
    label: 'Analyze',
    description: 'Scan any repo and get architecture scorecards, risk identification, and improvement recommendations.',
    color: 'text-purple-500 bg-purple-50 border-purple-200',
    href: '/analyze',
  },
];

const highlights = [
  {
    icon: GraduationCap,
    title: 'Gamified Learning Engine',
    description: '121 categories across 10 branches — from fundamentals to advanced distributed systems. AI tutor adapts to your level with interactive lessons, quizzes, and coding challenges.',
    features: ['121 categories & 10 branches', 'AI-powered adaptive tutoring', 'Coding challenges with test cases', 'XP, streaks & achievements'],
    color: 'from-green-500 to-emerald-500',
  },
  {
    icon: Target,
    title: 'Mock Interview Tracks',
    tag: 'New',
    description: '30 role tracks (Frontend, Backend, DevOps, PM, Scrum Master, and more) with multi-phase interviews tailored to your level — Junior through Lead.',
    features: ['AI-powered multi-phase interviews', '6 seniority levels', 'Non-repeating questions', 'Per-phase scoring & feedback'],
    color: 'from-orange-500 to-amber-500',
  },
  {
    icon: Route,
    title: 'AI Career Paths',
    tag: 'New',
    description: 'Tell AI your current level and target role. It generates a personalized learning path using existing curriculum + AI-generated topics to fill gaps.',
    features: ['Personalized to your level', 'Phased learning roadmap', 'Mix of curriculum + AI topics', 'Progress tracking'],
    color: 'from-violet-500 to-purple-500',
  },
  {
    icon: Brain,
    title: 'AI System Design',
    description: 'Describe any system in plain English. AI generates architecture diagrams, database designs, API contracts, scaling notes, and infrastructure code.',
    features: ['Mermaid & React Flow diagrams', 'Export to Terraform, K8s, Docker', 'Design scoring & versioning', 'Public design gallery'],
    color: 'from-blue-500 to-cyan-500',
  },
];

const pricingPlans = [
  {
    name: 'Pro',
    price: 19,
    originalPrice: 29,
    offer: true,
    popular: false,
    description: 'For serious engineers and interview prep',
    highlights: ['1.4M credits/month', 'Unlimited designs & analyses', '5 mock interviews/month', 'Full learning curriculum'],
    cta: 'Start Free Trial',
  },
  {
    name: 'Pro+',
    price: 29,
    originalPrice: 39,
    offer: true,
    popular: true,
    description: 'Maximum individual power',
    highlights: ['2.4M credits/month', 'Unlimited mock interviews', 'AI career path generation', 'Priority AI (Opus for design)'],
    cta: 'Get Pro+',
  },
  {
    name: 'Team',
    price: 69,
    originalPrice: 99,
    offer: true,
    popular: false,
    description: 'Collaborate with your engineering team',
    highlights: ['5 seats included (~$14/seat)', 'Shared design workspace', 'Team career paths & assignment', 'CI/CD integration'],
    cta: 'Start Team Trial',
  },
];

const stats = [
  { value: 121, suffix: '', label: 'Learning Categories' },
  { value: 30, suffix: '+', label: 'Interview Tracks' },
  { value: 20, suffix: '+', label: 'Languages Supported' },
  { value: 10, suffix: '', label: 'Learning Branches' },
];

/* ------------------------------------------------------------------ */
/*  Landing Page                                                        */
/* ------------------------------------------------------------------ */
export function LandingPage() {
  const { isAuthenticated } = useAuthStore();
  const ctaLink = isAuthenticated ? '/dashboard' : '/register';

  return (
    <div className="flex flex-col overflow-x-clip">
      <SEO
        title="Learn System Design, Mock Interviews & AI Architecture Generator"
        description="Master system design with 121 AI-powered learning categories, mock interviews for 30+ engineering roles, and instant architecture diagram generation. Free to start."
        path="/"
      />

      {/* =================== HERO =================== */}
      <section className="relative overflow-hidden pt-6 pb-14 sm:pt-10 sm:pb-20 md:pt-12 md:pb-24">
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

          <motion.div variants={fadeUp} className="mb-4 flex justify-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs sm:text-sm font-medium bg-amber-50 border-amber-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              AI Chief Architect for real-world systems
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium bg-blue-50 border-blue-200">
              <Globe className="h-3.5 w-3.5 text-blue-500" />
              20+ Languages
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Design. Learn. Interview.{' '}
            <span className="bg-gradient-to-r from-primary via-violet-500 to-amber-500 bg-clip-text text-transparent">
              Ship.
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mx-auto mt-5 max-w-2xl text-lg sm:text-xl text-muted-foreground"
          >
            One AI-powered workspace to design production-ready systems, master any tech track,
            mock real interviews, and generate personalized career paths.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Button
              size="lg"
              asChild
              className="text-base transition-all duration-200 hover:scale-105 hover:shadow-xl"
            >
              <Link to={ctaLink}>
                Start for Free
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
                Explore Features
              </Link>
            </Button>
          </motion.div>

          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-muted-foreground">
            {[
              { icon: PenTool, label: 'Design' },
              { icon: GraduationCap, label: 'Learn' },
              { icon: Swords, label: 'Interview' },
              { icon: ScanSearch, label: 'Analyze' },
              { icon: Route, label: 'Career Paths' },
              { icon: Trophy, label: 'Leaderboards' },
              { icon: Calendar, label: 'Daily Challenges' },
              { icon: Terminal, label: 'CLI' },
            ].map(({ icon: Icon, label }) => (
              <span key={label} className="flex items-center gap-1.5 rounded-full border bg-background/60 px-3 py-1">
                <Icon className="h-3.5 w-3.5 text-primary" />
                {label}
              </span>
            ))}
          </motion.div>
        </motion.div>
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
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Four powerful modes, one platform</h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Everything an engineer needs to design, learn, prepare, and grow
            </p>
          </motion.div>

          <motion.div
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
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
              Built for engineers who think at scale
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">
              AI-powered features that actually help you grow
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

      {/* =================== HOW IT WORKS =================== */}
      <section id="how-it-works" className="py-14 sm:py-20 bg-muted/30 border-t">
        <div className="container mx-auto max-w-4xl px-4">
          <motion.div
            className="mb-12 text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">How it works</h2>
            <p className="mt-3 text-lg text-muted-foreground">Three steps to production-ready architecture</p>
          </motion.div>

          <motion.div
            className="grid gap-8 md:grid-cols-3"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {[
              { step: '1', title: 'Describe your system', description: 'Tell AI what you want to build in plain English. "Design a ride-sharing app like Uber."' },
              { step: '2', title: 'AI does the heavy lifting', description: 'Get architecture diagrams, database schemas, API contracts, scaling strategies, and tradeoff analysis.' },
              { step: '3', title: 'Review, iterate & export', description: 'Refine with follow-up questions. Export to Terraform, Kubernetes, Docker Compose, or share publicly.' },
            ].map((item) => (
              <motion.div key={item.step} variants={fadeUp} className="text-center">
                <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <span className="text-2xl font-bold text-primary">{item.step}</span>
                </div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* =================== STATS BAR =================== */}
      <section className="py-10 border-t border-b">
        <div className="container mx-auto max-w-5xl px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl sm:text-4xl font-extrabold text-primary">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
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
              And so much more
            </h2>
            <p className="text-muted-foreground mb-6">
              Team collaboration, daily challenges, gamification, CLI tool, whiteboard, code editor, leaderboards, 20+ languages...
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {[
                { icon: Users, label: 'Team Workspaces' },
                { icon: Calendar, label: 'Daily Challenges' },
                { icon: Trophy, label: 'Gamification & XP' },
                { icon: Terminal, label: 'CLI Tool' },
                { icon: Code2, label: 'Code Editor' },
                { icon: Globe, label: '20+ Languages' },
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
            className="grid gap-5 md:grid-cols-3"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {pricingPlans.map((plan) => (
              <motion.div
                key={plan.name}
                variants={fadeUp}
                className={`relative rounded-2xl border bg-card p-6 sm:p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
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
                <div className="mt-3 flex items-baseline gap-1">
                  {plan.originalPrice && (
                    <span className="text-lg text-muted-foreground line-through mr-2">${plan.originalPrice}</span>
                  )}
                  <span className="text-4xl font-extrabold">${plan.price}</span>
                  <span className="text-muted-foreground">/mo</span>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{plan.description}</p>
                <ul className="mt-5 space-y-2">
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

      {/* =================== FINAL CTA =================== */}
      <section className="relative overflow-hidden py-20 sm:py-28 bg-gradient-to-br from-primary via-violet-600 to-indigo-700 text-white">
        <div className="pointer-events-none absolute inset-0 -z-0">
          <div className="absolute -top-20 -right-20 h-80 w-80 rounded-full bg-white/10" style={{ animation: 'blob 8s ease-in-out infinite' }} />
          <div className="absolute -bottom-16 -left-16 h-60 w-60 rounded-full bg-white/10" style={{ animation: 'blob 10s ease-in-out infinite 3s' }} />
        </div>
        <div className="container relative z-10 mx-auto max-w-3xl px-4 text-center">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
              Stop over-engineering alone.
              <br />
              Start Architecting.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-white/80">
              Join engineers who design better systems, ace interviews, and grow faster with AI.
            </p>
            <Button size="lg" variant="secondary" asChild className="mt-8 text-base hover:scale-105 transition-transform">
              <Link to={ctaLink}>
                Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* =================== NEWSLETTER =================== */}
      <section className="py-12 sm:py-16">
        <div className="container mx-auto max-w-2xl px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <Mail className="h-8 w-8 mx-auto mb-4 text-primary" />
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">Stay in the Loop</h2>
            <p className="text-muted-foreground mb-6">
              Get system design tips, new features, and architecture best practices — straight to your inbox.
            </p>
            <NewsletterForm />
          </motion.div>
        </div>
      </section>

      {/* =================== FOOTER =================== */}
      <footer className="border-t py-6 sm:py-8">
        <div className="container mx-auto max-w-7xl px-4 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <OjitectoLogo size={24} />
              <span className="font-semibold">Architecto</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <Link to="/features" className="hover:text-primary">Features</Link>
              <Link to="/pricing" className="hover:text-primary">Pricing</Link>
              <Link to="/contact" className="hover:text-primary">Contact</Link>
            </div>
          </div>
          <div className="flex flex-col items-center justify-between gap-2 border-t pt-4 text-[11px] text-muted-foreground sm:flex-row sm:text-xs">
            <span>&copy; {new Date().getFullYear()} Architecto. All rights reserved.</span>
            <div className="flex items-center gap-3">
              <Link to="/terms" className="hover:text-primary hover:underline">Terms of Service</Link>
              <Link to="/privacy" className="hover:text-primary hover:underline">Privacy Policy</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Newsletter Form                                                    */
/* ------------------------------------------------------------------ */
function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    try {
      await newsletterService.subscribe(email, 'landing');
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="flex items-center justify-center gap-2 rounded-lg border bg-green-50 p-4 text-green-700">
        <Check className="h-5 w-5" />
        <span className="font-medium">You're subscribed! Check your inbox.</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
      <input
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        className="flex-1 rounded-md border bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
      />
      <Button type="submit" disabled={status === 'loading'} className="shrink-0">
        {status === 'loading' ? 'Subscribing...' : 'Subscribe'}
      </Button>
      {status === 'error' && (
        <p className="text-xs text-destructive sm:absolute sm:mt-12">Something went wrong. Try again.</p>
      )}
    </form>
  );
}
