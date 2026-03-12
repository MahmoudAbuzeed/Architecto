import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { motion, useInView } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth.store';
import {
  MessageSquare,
  ArrowRight,
  GraduationCap,
  ScanSearch,
  Swords,
  PenTool,
  Users,
  GitBranch,
  Shield,
  Code2,
  Route,
  Brain,
  Activity,
  MessagesSquare,
  FileText,
  Sparkles,
  CheckCircle2,
  Globe,
  Flame,
  Trophy,
  Terminal,
  Target,
  Calendar,
  Pencil,
  Mail,
  Check,
} from 'lucide-react';
import { OjitectoLogo } from '@/components/OjitectoLogo';
import { newsletterService } from '@/services/newsletter.service';
import { LottieDogLogo } from '@/components/animations/LottieDogLogo';
import {
  fadeUp,
  fadeIn,
  scaleIn,
  slideFromLeft,
  slideFromRight,
  staggerContainer,
  staggerSlow,
} from '@/lib/motion';

/* ------------------------------------------------------------------ */
/*  Animated counter hook                                              */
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
/*  Landing Page                                                       */
/* ------------------------------------------------------------------ */
export function LandingPage() {
  const { isAuthenticated } = useAuthStore();
  const ctaLink = isAuthenticated ? '/dashboard' : '/register';

  const learnBranches = [
    { name: 'Fundamentals', count: 11 },
    { name: 'Web Development', count: 11 },
    { name: 'Architecture', count: 11 },
    { name: 'Infrastructure', count: 11 },
    { name: 'Data & AI', count: 11 },
    { name: 'Quality & Testing', count: 12 },
    { name: 'Mobile Development', count: 11 },
    { name: 'Agile & Process', count: 11 },
    { name: 'Product Management', count: 11 },
    { name: 'UX & Design', count: 11 },
  ];
  const maxTopics = Math.max(...learnBranches.map((b) => b.count));

  return (
    <div className="flex flex-col overflow-x-clip">
      <SEO path="/" />
      {/* =================== HERO =================== */}
      <section className="relative overflow-hidden pt-6 pb-14 sm:pt-10 sm:pb-20 md:pt-12 md:pb-24">
        {/* animated gradient blobs */}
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
          {/* Brain logo */}
          <motion.div variants={scaleIn} className="mb-6 flex justify-center">
            <LottieDogLogo size={96} />
          </motion.div>

          {/* Badge */}
          <motion.div variants={fadeUp} className="mb-4 flex justify-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs sm:text-sm font-medium bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              AI Chief Architect for real-world systems
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
              <Globe className="h-3.5 w-3.5 text-blue-500" />
              20+ Languages
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={fadeUp}
            className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Design. Learn. Analyze.{' '}
            <span className="bg-gradient-to-r from-primary via-violet-500 to-amber-500 bg-clip-text text-transparent">
              Interview.
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mx-auto mt-5 max-w-2xl text-lg sm:text-xl text-muted-foreground"
          >
            Like <span className="font-semibold text-foreground">perfecto</span>, but for your
            architecture. One AI-powered workspace to design production-ready systems, learn at
            your pace, scan your codebase, and ace system design interviews.
          </motion.p>

          {/* CTA buttons */}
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
              onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <a href="#how-it-works">See How It Works</a>
            </Button>
          </motion.div>

          {/* Mini mode pills */}
          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-muted-foreground">
            {[
              { icon: PenTool, label: 'Design' },
              { icon: GraduationCap, label: 'Learn' },
              { icon: ScanSearch, label: 'Analyze' },
              { icon: Swords, label: 'Interview' },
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

      {/* =================== MODE SWITCHER =================== */}
      <section className="py-14 sm:py-20 border-t bg-background/60">
        <div className="container mx-auto max-w-7xl px-4">
          <motion.div
            className="mb-10 text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Four modes. One architecture workspace.
            </h2>
            <p className="mt-3 text-lg text-muted-foreground max-w-2xl mx-auto">
              Design production systems, master 121 topics, scan your repos, and practice 32 interview
              questions — all in 20+ languages with gamified progress tracking.
            </p>
          </motion.div>

          <motion.div
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {modeCards.map((mode) => (
              <motion.div key={mode.title} variants={fadeUp} className="h-full">
                <Link
                  to={isAuthenticated ? mode.href : '/register'}
                  className="group flex h-full flex-col gap-3 rounded-2xl border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 transition-transform duration-300 group-hover:scale-110">
                    <mode.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold">{mode.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{mode.description}</p>
                  <span className="mt-auto inline-flex items-center text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                    Try it <ArrowRight className="ml-1 h-3.5 w-3.5" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* =================== HOW IT WORKS =================== */}
      <section id="how-it-works" className="py-14 sm:py-20 bg-muted/40">
        <div className="container mx-auto max-w-5xl px-4">
          <motion.div
            className="mb-12 text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">How It Works</h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Three steps. From idea to production-ready architecture.
            </p>
          </motion.div>

          <motion.div
            className="relative grid gap-8 md:grid-cols-3"
            variants={staggerSlow}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {/* connecting line (desktop only) */}
            <div className="pointer-events-none absolute top-10 left-[16.67%] right-[16.67%] hidden h-0.5 bg-gradient-to-r from-primary/30 via-primary/50 to-primary/30 md:block" />

            {howItWorksSteps.map((step, i) => (
              <motion.div key={step.title} variants={fadeUp} className="relative text-center">
                <div className="relative z-10 mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground text-xl font-bold shadow-lg shadow-primary/25">
                  {i + 1}
                </div>
                <div className="flex h-full flex-col rounded-xl border bg-card p-6 shadow-sm">
                  <step.icon className="mx-auto mb-3 h-8 w-8 text-primary/70" />
                  <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* =================== DESIGN MODE SHOWCASE =================== */}
      <section className="py-14 sm:py-20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            {/* Visual mockup */}
            <motion.div
              variants={slideFromLeft}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              className="relative rounded-2xl border bg-card p-6 shadow-lg"
              style={{ animation: 'float 6s ease-in-out infinite' }}
            >
              <div className="mb-4 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-red-400" />
                <div className="h-3 w-3 rounded-full bg-amber-400" />
                <div className="h-3 w-3 rounded-full bg-green-400" />
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="mt-1 h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center">
                    <Brain className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 rounded-lg bg-muted/60 p-3 text-sm text-muted-foreground">
                    Tell me about the system you&apos;re building. What&apos;s the core use case?
                  </div>
                </div>
                <div className="flex items-start gap-3 justify-end">
                  <div className="rounded-lg bg-primary/10 p-3 text-sm">
                    I&apos;m building a real-time collaboration platform with 10K concurrent users...
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-1 h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center">
                    <Brain className="h-4 w-4 text-primary" />
                  </div>
                  <div className="rounded-lg bg-muted/60 p-3 text-sm text-muted-foreground">
                    <div className="mb-2">Great! Here&apos;s your architecture blueprint:</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {['API Gateway', 'WebSocket', 'Redis', 'PostgreSQL', 'CDN', 'Queue'].map((n) => (
                        <div key={n} className="rounded bg-primary/10 px-2 py-1 text-[10px] font-medium text-center">
                          {n}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Feature list */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
            >
              <motion.div variants={fadeUp}>
                <span className="text-sm font-semibold uppercase tracking-wider text-primary">Design Mode</span>
                <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">
                  From idea to production-ready design in minutes
                </h2>
                <p className="mt-3 text-muted-foreground text-lg">
                  Describe your system and let the AI Chief Architect interview you, then generate
                  a complete architecture with diagrams, tech stack, and infrastructure code.
                </p>
              </motion.div>
              <motion.ul className="mt-6 space-y-3" variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                {designFeatures.map((f) => (
                  <motion.li key={f} variants={fadeUp} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-500" />
                    <span className="text-sm sm:text-base">{f}</span>
                  </motion.li>
                ))}
              </motion.ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =================== LEARN MODE SHOWCASE =================== */}
      <section className="py-14 sm:py-20 bg-muted/40">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            {/* Feature list (left on desktop) */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              className="order-2 lg:order-1"
            >
              <motion.div variants={fadeUp}>
                <span className="text-sm font-semibold uppercase tracking-wider text-primary">Learn Mode</span>
                <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">
                  121 categories. Your pace. Your language.
                </h2>
                <p className="mt-3 text-muted-foreground text-lg">
                  Ten learning branches from fundamentals to AI/ML, gamified with XP, streaks,
                  daily challenges, achievements, and career paths — all in 20+ languages.
                </p>
              </motion.div>
              <motion.ul className="mt-6 space-y-3" variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                {learnFeatures.map((f) => (
                  <motion.li key={f} variants={fadeUp} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-500" />
                    <span className="text-sm sm:text-base">{f}</span>
                  </motion.li>
                ))}
              </motion.ul>
            </motion.div>

            {/* Visual (right) */}
            <motion.div
              variants={slideFromRight}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              className="order-1 lg:order-2 rounded-2xl border bg-card p-6 shadow-lg"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <GraduationCap className="h-5 w-5" />
                  Learning Dashboard
                </div>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">121 Categories</span>
              </div>
              <div className="space-y-3">
                {learnBranches.map((branch) => (
                  <div key={branch.name} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{branch.name}</span>
                      <span className="text-[11px] text-muted-foreground">{branch.count} topics</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-violet-500"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${Math.round((branch.count / maxTopics) * 100)}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.2, delay: 0.3, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-1.5">
                {[
                  { icon: Route, label: 'Career Paths' },
                  { icon: Brain, label: 'AI Tutor' },
                  { icon: Calendar, label: 'Daily Challenges' },
                  { icon: Flame, label: 'XP & Streaks' },
                  { icon: Trophy, label: 'Leaderboards' },
                  { icon: Globe, label: 'Multi-language' },
                ].map((tag) => (
                  <div key={tag.label} className="flex items-center gap-1.5 rounded-lg bg-primary/5 px-2.5 py-1.5 text-[11px] font-medium">
                    <tag.icon className="h-3 w-3 text-primary" />
                    {tag.label}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =================== ANALYZE + INTERVIEW (COMBINED) =================== */}
      <section className="py-14 sm:py-20">
        <div className="container mx-auto max-w-7xl px-4">
          <motion.div
            className="mb-10 text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Scan your codebase. Ace 32 interview questions.
            </h2>
            <p className="mt-3 text-lg text-muted-foreground max-w-2xl mx-auto">
              Two powerful modes that complete your architecture journey — from real repo analysis to mock interviews with whiteboard.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Analyze card */}
            <motion.div
              variants={slideFromLeft}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className="rounded-2xl border bg-card p-6 sm:p-8 shadow-sm"
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10">
                  <ScanSearch className="h-6 w-6 text-emerald-500" />
                </div>
                <h3 className="text-xl font-bold">Analyze Mode</h3>
              </div>
              <p className="mb-5 text-muted-foreground">
                Point Architecto at your repo and get architecture scorecards, risks, and
                actionable recommendations for your real codebase.
              </p>
              <ul className="space-y-2.5">
                {analyzeFeatures.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Interview card */}
            <motion.div
              variants={slideFromRight}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className="rounded-2xl border bg-card p-6 sm:p-8 shadow-sm"
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/10">
                  <Swords className="h-6 w-6 text-orange-500" />
                </div>
                <h3 className="text-xl font-bold">Interview Mode</h3>
              </div>
              <p className="mb-5 text-muted-foreground">
                Practice realistic system design interviews with an AI interviewer. Get scored on
                5 dimensions and climb the leaderboard.
              </p>
              <ul className="space-y-2.5">
                {interviewFeatures.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =================== PLATFORM FEATURES (Language, Gamification, CLI) =================== */}
      <section className="py-14 sm:py-20 bg-muted/40">
        <div className="container mx-auto max-w-7xl px-4">
          <motion.div
            className="mb-10 text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              More than a tool. A complete platform.
            </h2>
            <p className="mt-3 text-lg text-muted-foreground max-w-2xl mx-auto">
              Multi-language support, gamification, CLI integration, and enterprise-ready features.
            </p>
          </motion.div>

          <motion.div
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {platformFeatures.map((f) => (
              <motion.div
                key={f.title}
                variants={fadeUp}
                className="rounded-2xl border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: `${f.color}15` }}>
                  <f.icon className="h-6 w-6" style={{ color: f.color }} />
                </div>
                <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
                {f.tags && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {f.tags.map((tag) => (
                      <span key={tag} className="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-medium">{tag}</span>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* =================== TEAM & COLLABORATION =================== */}
      <section className="py-14 sm:py-20 bg-muted/40">
        <div className="container mx-auto max-w-7xl px-4">
          <motion.div
            className="mb-10 text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Your team will actually enjoy architecture reviews
            </h2>
            <p className="mt-3 text-lg text-muted-foreground max-w-2xl mx-auto">
              Shared workspaces, threaded comments, career path assignments, and AI-powered ADRs
              that make collaboration effortless.
            </p>
          </motion.div>

          <motion.div
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {teamFeatures.map((f) => (
              <motion.div
                key={f.title}
                variants={scaleIn}
                className="rounded-xl border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <h4 className="font-semibold mb-1">{f.title}</h4>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* =================== ANIMATED NUMBERS =================== */}
      <section className="py-14 sm:py-20">
        <div className="container mx-auto max-w-5xl px-4">
          <motion.div
            className="mb-10 text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Built for engineers who think at scale
            </h2>
          </motion.div>

          <motion.div
            className="grid grid-cols-2 gap-6 md:grid-cols-4"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {stats.map((s) => (
              <motion.div
                key={s.label}
                variants={scaleIn}
                className="rounded-2xl border bg-card p-6 text-center shadow-sm"
              >
                <div className="text-3xl sm:text-4xl font-extrabold text-primary">
                  <AnimatedCounter target={s.value} suffix={s.suffix} />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* =================== PRICING TEASER =================== */}
      <section className="py-14 sm:py-20 bg-muted/40">
        <div className="container mx-auto max-w-6xl px-4">
          <motion.div
            className="mb-10 text-center"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Simple, transparent pricing
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Start free. Upgrade when you&apos;re ready to go pro.
            </p>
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
                <Button
                  asChild
                  className="mt-6 w-full"
                  variant={plan.popular ? 'default' : 'outline'}
                >
                  <Link to={isAuthenticated ? '/pricing' : '/register'}>
                    {plan.cta}
                  </Link>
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
            <Link to="/contact" className="text-primary font-medium hover:underline">
              Contact Sales
            </Link>
          </motion.p>
        </div>
      </section>

      {/* =================== FINAL CTA =================== */}
      <section className="relative overflow-hidden py-20 sm:py-28 bg-gradient-to-br from-primary via-violet-600 to-indigo-700 text-white">
        <div className="pointer-events-none absolute inset-0 -z-0 overflow-hidden">
          <div
            className="absolute -top-20 -right-20 h-[300px] w-[300px] bg-white/10 rounded-full"
            style={{ animation: 'blob 8s ease-in-out infinite' }}
          />
          <div
            className="absolute -bottom-16 -left-16 h-[250px] w-[250px] bg-white/5 rounded-full"
            style={{ animation: 'blob 10s ease-in-out infinite 3s' }}
          />
        </div>

        <motion.div
          className="container relative z-10 mx-auto max-w-3xl px-4 text-center"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.div variants={scaleIn} className="mb-6 flex justify-center">
            <LottieDogLogo size={72} />
          </motion.div>
          <motion.h2
            variants={fadeUp}
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight"
          >
            Stop over-engineering alone.
            <br />
            Start <span className="underline decoration-amber-400 decoration-4 underline-offset-4">Architecting</span>.
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-5 text-lg opacity-90 max-w-xl mx-auto">
            Join engineers who design better systems, learn faster, and ship with confidence.
          </motion.p>
          <motion.div variants={fadeUp}>
            <Button
              size="lg"
              variant="secondary"
              asChild
              className="mt-8 text-base font-semibold transition-all duration-200 hover:scale-110 hover:shadow-2xl"
            >
              <Link to={ctaLink}>
                Get Started Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>
        </motion.div>
      </section>

      {/* =================== NEWSLETTER =================== */}
      <section className="py-12 sm:py-16">
        <div className="container mx-auto max-w-2xl px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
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
            <div className="flex flex-col items-start gap-1 text-xs sm:text-sm text-muted-foreground sm:items-end">
              <span>Built for engineers who think at scale.</span>
              <a href="mailto:contact@archeticto.com" className="text-primary hover:underline">
                contact@archeticto.com
              </a>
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
      <div className="flex items-center justify-center gap-2 rounded-lg border bg-green-50 dark:bg-green-950/30 p-4 text-green-700 dark:text-green-300">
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

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const modeCards = [
  {
    icon: PenTool,
    title: 'Design',
    href: '/dashboard',
    description:
      'AI-guided architecture discovery, Mermaid diagrams, ADRs, infrastructure code export, design versioning, and a public gallery — all in your language.',
  },
  {
    icon: GraduationCap,
    title: 'Learn',
    href: '/learn',
    description:
      '121 categories across 10 branches — from fundamentals to AI/ML. Daily challenges, XP, streaks, achievements, coding challenges, and career paths.',
  },
  {
    icon: ScanSearch,
    title: 'Analyze',
    href: '/analyze',
    description:
      'Scan your repo via CLI, get architecture scorecards across weighted dimensions, CI/CD integration, and health trends over time.',
  },
  {
    icon: Swords,
    title: 'Interview',
    href: '/interview',
    description:
      '32 system design questions across 13 categories. AI interviewer, whiteboard, code editor, 5-dimension scoring, and global leaderboard.',
  },
];

const howItWorksSteps = [
  {
    icon: MessageSquare,
    title: 'Describe your system',
    description:
      'Start a new design, choose Learn, Analyze, or Interview mode, or import your existing repo.',
  },
  {
    icon: Brain,
    title: 'AI does the heavy lifting',
    description:
      'The AI Chief Architect interviews you, explores tradeoffs, scores your architecture, and generates everything.',
  },
  {
    icon: Code2,
    title: 'Review, iterate & export',
    description:
      'Get diagrams, ADRs, and tech stack recommendations. Export Docker Compose, Terraform, and CI/CD pipelines.',
  },
];

const designFeatures = [
  'AI-guided discovery questionnaire with adaptive follow-ups',
  'Curated architecture templates to jumpstart your design',
  'Architecture Quality Score across 6 weighted dimensions',
  'AI-powered Architecture Decision Records (ADRs)',
  'Design versioning with full change history',
  'Export to Docker Compose, Terraform, Kubernetes & CI/CD',
  'Public gallery to share designs with the community',
  'Multi-language support — design in 20+ languages including Arabic dialects',
];

const learnFeatures = [
  '121 categories across 10 branches — Fundamentals, Web, Mobile, Architecture, Data & AI, Infrastructure, Testing, Agile, Product, UX',
  'Gamified XP system with streaks, achievements, and badges',
  'Daily challenges per category to build consistent habits',
  'Personalized career paths — self-serve or team-assigned',
  'AI tutor personas adapted to each subject and your level',
  'Coding challenges with built-in editor and test case validation',
  'Learn & Interview leaderboards to track your progress',
  'Multi-language learning — study in 20+ languages including Arabic dialects',
];

const analyzeFeatures = [
  'CLI-based repo scanning via architecto-cli',
  'Architecture Score with weighted dimensions',
  'CI/CD integration for continuous monitoring',
  'Health trends dashboard across multiple runs',
  'Repository management with repo-specific history',
  'Actionable recommendations and risk identification',
];

const interviewFeatures = [
  '32 questions across 13 categories (Web, Social, Real-time, Infra, E-commerce, etc.)',
  '5-dimension structured scoring with detailed feedback',
  'Global leaderboard with filtering by difficulty and category',
  'Built-in code editor and Excalidraw whiteboard',
  'Easy, Medium, and Hard difficulty levels',
  'Multi-language interviews — practice in your native language',
];

const platformFeatures: { icon: typeof Globe; title: string; description: string; color: string; tags?: string[] }[] = [
  {
    icon: Globe,
    title: 'Multi-Language Support',
    description: 'Learn, design, and interview in 20+ languages. Full Arabic dialect support with Egyptian, Saudi, Lebanese, and more.',
    color: '#3b82f6',
    tags: ['English', 'Arabic', 'Spanish', 'French', 'Hindi', 'German', 'Chinese', 'Japanese', '13 Arabic Dialects'],
  },
  {
    icon: Flame,
    title: 'Gamification & XP',
    description: 'Earn XP for every lesson, challenge, and quiz. Maintain streaks, unlock achievements, and compete on leaderboards.',
    color: '#f97316',
    tags: ['XP System', 'Streaks', 'Achievements', 'Badges', 'Leaderboards'],
  },
  {
    icon: Calendar,
    title: 'Daily Challenges',
    description: 'Fresh challenges every day per category. Build consistent habits and earn bonus XP for completing daily goals.',
    color: '#8b5cf6',
    tags: ['Per-Category', 'Bonus XP', 'Habit Building'],
  },
  {
    icon: Terminal,
    title: 'CLI Tool',
    description: 'Scan your codebase from the terminal with architecto-cli. Integrate into CI/CD pipelines for continuous architecture monitoring.',
    color: '#10b981',
    tags: ['npm install', 'CI/CD Integration', 'Repo Scanning'],
  },
  {
    icon: Pencil,
    title: 'Whiteboard & Code Editor',
    description: 'Built-in Excalidraw whiteboard for diagramming and Monaco code editor for coding challenges with test case validation.',
    color: '#ec4899',
    tags: ['Excalidraw', 'Monaco Editor', 'Test Cases'],
  },
  {
    icon: Target,
    title: 'Career Paths',
    description: 'Structured learning journeys across categories. Self-serve or team-assigned paths that guide your growth from junior to senior.',
    color: '#06b6d4',
    tags: ['Cross-Category', 'Team Assignment', 'Progress Tracking'],
  },
];

const teamFeatures = [
  { icon: Users, title: 'Shared Workspace', description: 'Share designs with your team and collaborate in real time.' },
  { icon: MessagesSquare, title: 'Comment Threads', description: 'Leave threaded comments on specific designs for focused feedback.' },
  { icon: FileText, title: 'ADRs with AI', description: 'Create architecture decisions with AI-guided exploration and save structured ADRs.' },
  { icon: Route, title: 'Career Path Assignment', description: 'Create cross-category learning paths and assign them to specific team members.' },
  { icon: PenTool, title: 'Team Design Sessions', description: 'Start design sessions and share results with the entire team.' },
  { icon: Activity, title: 'Activity Feed', description: 'See everything happening across your team in one live feed.' },
  { icon: Shield, title: 'Role Management', description: 'Manage admins, members, and invitations with granular controls.' },
  { icon: GitBranch, title: 'Design Reviews', description: 'Submit designs for review and get structured feedback from teammates.' },
];

const stats = [
  { value: 121, suffix: '', label: 'Learning Categories' },
  { value: 10, suffix: '', label: 'Learning Branches' },
  { value: 32, suffix: '', label: 'Interview Questions' },
  { value: 20, suffix: '+', label: 'Languages Supported' },
];

const pricingPlans = [
  {
    name: 'Pro',
    price: 15,
    originalPrice: 29,
    offer: true,
    popular: false,
    description: 'For individual engineers who want unlimited design power.',
    cta: 'Get Started',
    highlights: [
      'Unlimited design sessions',
      'Full Learn, Interview & Analyze access',
      '121 learning categories & daily challenges',
      'Multi-language support (20+ languages)',
      'XP, streaks & achievements',
    ],
  },
  {
    name: 'Pro+',
    price: 25,
    originalPrice: 49,
    offer: true,
    popular: true,
    description: 'Everything in Pro, plus advanced AI features.',
    cta: 'Start Pro+',
    highlights: [
      'Everything in Pro',
      'Personal topic generation',
      'Personal career paths',
      'Architecture intelligence & ADRs',
      'Priority support',
    ],
  },
  {
    name: 'Team',
    price: 110,
    originalPrice: 149,
    offer: true,
    popular: false,
    description: 'For engineering teams that ship better systems together.',
    cta: 'Start Team Trial',
    highlights: [
      'Everything in Pro+',
      '5 team seats included',
      'Shared design workspace & reviews',
      'Comment threads & ADRs',
      'Career path assignment',
      'Unlimited CI/CD repos',
    ],
  },
];
