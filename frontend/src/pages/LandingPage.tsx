import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { motion, useInView } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth.store';
import {
  ArrowRight,
  GraduationCap,
  Swords,
  PenTool,
  Sparkles,
  CheckCircle2,
  Globe,
  Trophy,
  Terminal,
  Target,
  Route,
  Brain,
  Users,
  Code2,
  MessageSquare,
  Layers,
  Database,
  FileCode2,
  Play,
  Smartphone,
  Cloud,
  FlaskConical,
  RefreshCw,
  LayoutDashboard,
  Palette,
  BookOpen,
  BarChart3,
  Component,
} from 'lucide-react';
import { OjitectoLogo } from '@/components/OjitectoLogo';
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
    color: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    href: '/dashboard',
  },
  {
    icon: GraduationCap,
    label: 'Learn',
    description: '111 categories across System Design, Mobile, Web, Product, Scrum, DevOps, and more. AI tutors, challenges, and XP.',
    color: 'text-green-500 bg-green-500/10 border-green-500/20',
    href: '/learn',
  },
  {
    icon: Swords,
    label: 'Interview',
    description: '24 role tracks with multi-phase mock interviews. Behavioral, system design, coding — scored by AI.',
    color: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
    href: '/interview',
  },
  {
    icon: Users,
    label: 'Teams',
    description: 'Shared workspaces, design reviews, architecture decision records, and collaborative whiteboards.',
    color: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
    href: '/teams',
  },
];

const highlights = [
  {
    icon: GraduationCap,
    title: '111 Learning Categories',
    tag: 'New',
    description: 'Pick your track — System Design, Mobile Dev, Product Management, Scrum, Web Dev, DevOps, Data & AI, and more. Each track has dedicated categories, AI tutors, and hands-on challenges.',
    features: ['111 categories across 10+ branches', 'AI tutor adapts to your level', 'Coding challenges & quizzes', 'XP, streaks & achievements'],
    color: 'from-green-500 to-emerald-500',
  },
  {
    icon: Target,
    title: 'Mock Interview Tracks',
    description: '24 role tracks (Frontend, Backend, DevOps, PM, Scrum Master, and more) with multi-phase interviews tailored to your level — Junior through Lead.',
    features: ['AI-powered multi-phase interviews', '6 seniority levels', 'Non-repeating questions', 'Per-phase scoring & feedback'],
    color: 'from-orange-500 to-amber-500',
  },
  {
    icon: Route,
    title: 'AI Career Paths',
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
    highlights: ['1.4M credits/month', 'All features unlocked', 'All learning tracks', 'Priority email support'],
    cta: 'Get Pro',
  },
  {
    name: 'Pro+',
    price: 29,
    originalPrice: 39,
    offer: true,
    popular: true,
    description: 'Maximum individual power',
    highlights: ['2.4M credits/month', 'Priority AI (Opus for design)', 'CI/CD integration', 'Priority support'],
    cta: 'Get Pro+',
  },
  {
    name: 'Team',
    price: 69,
    originalPrice: 99,
    offer: true,
    popular: false,
    description: 'Collaborate with your engineering team',
    highlights: ['~1.47M credits/seat/month', '5 team seats included', 'Shared workspace + ADR', 'AI candidate screening'],
    cta: 'Get Team',
  },
];

const stats = [
  { value: 111, suffix: '', label: 'Categories' },
  { value: 24, suffix: '', label: 'Interview Roles' },
  { value: 6, suffix: '', label: 'Languages' },
  { value: 10, suffix: '+', label: 'Learning Branches' },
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
        title="Architecto — Master Any Tech Track with AI"
        description="AI-powered learning platform with 111 categories across System Design, Mobile, Web, Product Management, Scrum, DevOps, and more. AI tutors, coding challenges, mock interviews, and career paths."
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
              AI-Powered Learning Platform for Tech Professionals
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Master any tech track.
            <br />
            <span className="bg-gradient-to-r from-primary via-violet-500 to-amber-500 bg-clip-text text-transparent">
              Design. Learn. Interview.
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mx-auto mt-5 max-w-2xl text-lg sm:text-xl text-muted-foreground"
          >
            111 categories from system design to mobile dev, product management to DevOps — learn
            with AI tutors, hands-on challenges, and mock interviews.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Button
              size="lg"
              asChild
              className="text-base transition-all duration-200 hover:scale-105 hover:shadow-xl"
            >
              <Link to={ctaLink}>
                Start Learning — Free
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
                See How It Works
              </Link>
            </Button>
          </motion.div>

          <motion.p variants={fadeUp} className="mt-4 text-xs text-muted-foreground">
            No credit card required. Free tier with 100,000 credits.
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
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Not just learning — a complete engineering platform</h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Design systems, learn any technology, prep for interviews, and collaborate with your team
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
              Pick your track. Start learning today.
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Whether you're a developer, product manager, or scrum master — there's a track for you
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
              All tracks accessible on the free tier. Upgrade for more credits and features.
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
              One platform — every tech skill
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Pick your track and master it through AI tutoring, mock interviews, and career paths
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
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">From idea to architecture in 3 steps</h2>
            <p className="mt-3 text-lg text-muted-foreground">No whiteboard needed. No hours of planning. Just describe and go.</p>
          </motion.div>

          <motion.div
            className="grid gap-6 md:grid-cols-3"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {[
              { step: '1', icon: MessageSquare, title: 'Describe your system', description: '"Build me a real-time chat app with E2E encryption, media sharing, and read receipts for 5M users."' },
              { step: '2', icon: Sparkles, title: 'AI architects it', description: 'Get Mermaid diagrams, PostgreSQL schemas, REST/WebSocket APIs, caching layers, and deployment configs.' },
              { step: '3', icon: Play, title: 'Iterate & export', description: 'Ask follow-ups to refine. Export to Terraform, Kubernetes, or Docker Compose. Share publicly or with your team.' },
            ].map((item) => (
              <motion.div key={item.step} variants={fadeUp} className="relative text-center rounded-2xl border bg-card p-6 sm:p-8">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-xs font-bold text-primary-foreground">{item.step}</span>
                </div>
                <div className="mx-auto mb-4 mt-2 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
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
              Collaborate with your team, compete on leaderboards, or use the CLI from your terminal.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {[
                { icon: Users, label: 'Team Workspaces' },
                { icon: Trophy, label: 'Gamification & XP' },
                { icon: Terminal, label: 'CLI Tool' },
                { icon: Code2, label: 'Code Editor' },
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
              Your next career level
              <br />
              starts here.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-white/80">
              Pick your track, learn from AI tutors, practice with mock interviews,
              and level up — whether you're a developer, PM, or scrum master.
            </p>
            <Button size="lg" variant="secondary" asChild className="mt-8 text-base hover:scale-105 transition-transform">
              <Link to={ctaLink}>
                Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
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

