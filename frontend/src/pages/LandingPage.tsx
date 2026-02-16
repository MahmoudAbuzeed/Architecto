import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth.store';
import {
  MessageSquare,
  GitBranch,
  Database,
  Shield,
  Zap,
  ArrowRight,
  Wrench,
  HelpCircle,
  Cpu,
  BookTemplate,
  Award,
  Globe2,
  History,
  Code2,
  GraduationCap,
  ScanSearch,
  Swords,
  Users,
} from 'lucide-react';
import { OjitectoLogo } from '@/components/OjitectoLogo';
import { LottieDogLogo } from '@/components/animations/LottieDogLogo';

export function LandingPage() {
  const { isAuthenticated } = useAuthStore();
  const featuresRef = useRef<HTMLDivElement | null>(null);

  const fullHeadline = 'Design, Learn, Analyze & Interview with Architecto';
  const [typedHeadline, setTypedHeadline] = useState('');

  useEffect(() => {
    if (typeof globalThis === 'undefined' || !('matchMedia' in globalThis)) return;

    const reduceMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      setTypedHeadline(fullHeadline);
      return;
    }

    let headlineIndex = 0;

    const headlineInterval = globalThis.setInterval(() => {
      headlineIndex += 1;
      setTypedHeadline(fullHeadline.slice(0, headlineIndex));

      if (headlineIndex >= fullHeadline.length) {
        globalThis.clearInterval(headlineInterval);
      }
    }, 90);

    return () => {
      globalThis.clearInterval(headlineInterval);
    };
  }, [fullHeadline]);

  const scrollFeatures = (direction: 'left' | 'right') => {
    const container = featuresRef.current;
    if (!container) return;
    const scrollAmount = container.clientWidth * 0.8;
    container.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 md:py-32">
        <div className="pointer-events-none absolute inset-0 opacity-40 blur-3xl">
          <div className="mx-auto h-full max-w-4xl bg-gradient-to-tr from-primary/10 via-amber-300/10 to-sky-400/10" />
        </div>
        <div className="container relative mx-auto max-w-7xl px-4 text-center">
          <div className="mx-auto max-w-3xl space-y-6 motion-safe:animate-fade-in">
            <div className="mb-4 flex justify-center">
              <LottieDogLogo size={88} />
            </div>
            <div className="inline-flex items-center justify-center gap-2 rounded-full border px-4 py-1.5 text-xs sm:text-sm font-medium bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800">
              <span>AI Chief Architect for real-world systems</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
              {typedHeadline || fullHeadline}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-muted-foreground">
              <span className="rounded-full border bg-background/60 px-3 py-1">
                Design mode · production-ready architectures &amp; diagrams
              </span>
              <span className="rounded-full border bg-background/60 px-3 py-1">
                Learn mode · guided curriculum &amp; practice
              </span>
              <span className="rounded-full border bg-background/60 px-3 py-1">
                Analyze mode · repo scanning &amp; architecture scorecards
              </span>
              <span className="rounded-full border bg-background/60 px-3 py-1">
                Interview mode · realistic system design interviews
              </span>
            </div>
            <div className="flex items-center justify-center gap-3 sm:gap-4 flex-wrap">
              <Button
                size="lg"
                asChild
                className="w-full sm:w-auto transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
              >
                <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                  Start Designing
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <div className="flex gap-2 sm:gap-3 w-full sm:w-auto flex-wrap justify-center">
                <Button
                  size="sm"
                  className="sm:h-10 sm:px-6 transition duration-200 hover:-translate-y-0.5"
                  variant="outline"
                  asChild
                >
                  <Link to={isAuthenticated ? '/learn' : '/register'}>
                    <GraduationCap className="mr-1.5 sm:mr-2 h-4 w-4" />
                    Learn
                  </Link>
                </Button>
                <Button
                  size="sm"
                  className="sm:h-10 sm:px-6 transition duration-200 hover:-translate-y-0.5"
                  variant="outline"
                  asChild
                >
                  <Link to={isAuthenticated ? '/analyze' : '/register'}>
                    <ScanSearch className="mr-1.5 sm:mr-2 h-4 w-4" />
                    Analyze
                  </Link>
                </Button>
                <Button
                  size="sm"
                  className="sm:h-10 sm:px-6 transition duration-200 hover:-translate-y-0.5"
                  variant="outline"
                  asChild
                >
                  <Link to={isAuthenticated ? '/interview' : '/register'}>
                    <Swords className="mr-1.5 sm:mr-2 h-4 w-4" />
                    Interview
                  </Link>
                </Button>
              </div>
              {!isAuthenticated && (
                <Button
                  size="lg"
                  variant="ghost"
                  asChild
                  className="hidden sm:flex transition duration-200 hover:-translate-y-0.5"
                >
                  <Link to="/login">Sign In</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Modes Overview */}
      <section className="py-10 sm:py-16 border-t bg-background/60">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="mb-8 text-center sm:mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Four modes, one architecture workspace
            </h2>
            <p className="mt-3 text-muted-foreground text-lg">
              Switch between designing, learning, analyzing, and interview prep — all powered
              by the same AI Chief Architect.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="group rounded-xl border bg-card p-4 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-3 flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                <span className="text-sm font-semibold uppercase tracking-wide text-primary">
                  Design
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Describe what you&apos;re building and get a rigorous, interview-style
                architecture session that ends in production-ready designs.
              </p>
            </Link>
            <Link
              to={isAuthenticated ? '/learn' : '/register'}
              className="group rounded-xl border bg-card p-4 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-3 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                <span className="text-sm font-semibold uppercase tracking-wide text-primary">
                  Learn
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Follow a structured curriculum across system design topics with hands-on
                practice inside Architecto.
              </p>
            </Link>
            <Link
              to={isAuthenticated ? '/analyze' : '/register'}
              className="group rounded-xl border bg-card p-4 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-3 flex items-center gap-2">
                <ScanSearch className="h-5 w-5 text-primary" />
                <span className="text-sm font-semibold uppercase tracking-wide text-primary">
                  Analyze
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Point Architecto at your repo and get architecture scorecards, risks, and
                recommendations for your real codebase.
              </p>
            </Link>
            <Link
              to={isAuthenticated ? '/interview' : '/register'}
              className="group rounded-xl border bg-card p-4 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-3 flex items-center gap-2">
                <Swords className="h-5 w-5 text-primary" />
                <span className="text-sm font-semibold uppercase tracking-wide text-primary">
                  Interview
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Practice realistic system design interviews with scoring, feedback, and
                benchmarks over time.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section - Carousel */}
      <section className="py-12 sm:py-20 bg-muted/50">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:mb-8 sm:flex-row">
            <div className="text-center sm:text-left">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Everything you need to design at scale
              </h2>
              <p className="mt-3 text-muted-foreground text-lg max-w-2xl">
                Architecto brings together design, learning, analysis, and interview prep in a
                single workflow.
              </p>
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="h-9 w-9 rounded-full"
                onClick={() => scrollFeatures('left')}
              >
                <ArrowRight className="h-4 w-4 rotate-180" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="h-9 w-9 rounded-full"
                onClick={() => scrollFeatures('right')}
              >
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="relative">
            <div
              ref={featuresRef}
              className="flex gap-6 overflow-x-auto pb-4 scroll-smooth snap-x snap-mandatory"
            >
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="min-w-[260px] max-w-xs flex-1 snap-center rounded-xl border bg-card p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <div className="rounded-lg bg-primary/10 p-2.5">
                      <feature.icon className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="text-left text-lg font-semibold">{feature.title}</h3>
                  </div>
                  <p className="text-left text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-muted/80 to-transparent sm:w-12" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-muted/80 to-transparent sm:w-12" />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-12 sm:py-20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">How It Works</h2>
            <p className="mt-3 text-muted-foreground text-lg">
              Go from idea or existing codebase to a complete, defensible architecture.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <div
                key={step.title}
                className="text-center space-y-3 rounded-xl border bg-card p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mx-auto mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-lg">
                  {i + 1}
                </div>
                <h3 className="font-semibold text-lg">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto max-w-7xl px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Ready to Architect Your Next System?
          </h2>
          <p className="mt-3 text-lg opacity-90 max-w-xl mx-auto">
            Stop spending days on architecture decisions. Get expert-level
            system designs, diagrams, and infra code in minutes.
          </p>
          <Button
            size="lg"
            variant="secondary"
            className="mt-8"
            asChild
          >
            <Link to={isAuthenticated ? '/dashboard' : '/register'}>
              Get Started Free
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-6 sm:py-8">
        <div className="container mx-auto max-w-7xl px-4 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <OjitectoLogo size={24} />
              <span className="font-semibold">Architecto</span>
            </div>
            <div className="flex flex-col items-start gap-1 text-xs sm:text-sm text-muted-foreground sm:items-end">
              <span>Built for engineers who think at scale.</span>
              <a
                href="mailto:contact@architecto.app"
                className="text-primary hover:underline"
              >
                contact@architecto.app
              </a>
            </div>
          </div>
          <div className="flex flex-col items-center justify-between gap-2 border-t pt-4 text-[11px] text-muted-foreground sm:flex-row sm:text-xs">
            <span>© {new Date().getFullYear()} Architecto. All rights reserved.</span>
            <span>System design assistant for modern engineering teams.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    icon: ScanSearch,
    title: 'Analyze Your Codebase',
    description:
      'Run our CLI tool to deep-scan your project. AI analyzes your architecture patterns, database design, caching, security, and DevOps maturity. Get scores, findings, and prioritized recommendations.',
  },
  {
    icon: GraduationCap,
    title: 'Learn System Design',
    description:
      'AI-guided learning mode with a personalized assessment, structured curriculum across 36 topics, interactive lessons, and hands-on design challenges.',
  },
  {
    icon: MessageSquare,
    title: 'Design from Scratch',
    description:
      'Describe your idea and the AI conducts a rigorous architecture interview, then generates a complete production-ready system design.',
  },
  {
    icon: BookTemplate,
    title: 'Architecture Templates',
    description:
      'Start from 12+ curated templates — e-commerce, fintech, real-time chat, SaaS, IoT, ML pipelines — and customize to your needs in minutes.',
  },
  {
    icon: Award,
    title: 'Architecture Quality Score',
    description:
      'Get your design rated across 6 dimensions: reliability, scalability, security, cost efficiency, maintainability, and performance. With actionable improvements.',
  },
  {
    icon: Wrench,
    title: 'Solve Specific Problems',
    description:
      'Database slow? Hitting bottlenecks? Getting timeouts? Describe the problem and get a targeted diagnosis with immediate, short-term, and long-term fixes.',
  },
  {
    icon: HelpCircle,
    title: 'Architecture Decisions',
    description:
      'SQL vs NoSQL? Monolith vs microservices? Get structured comparisons with tradeoffs, real-world context, and a clear recommendation for your situation.',
  },
  {
    icon: Code2,
    title: 'Export to Infrastructure Code',
    description:
      'Generate Docker Compose, Terraform, Kubernetes manifests, and GitHub Actions CI/CD pipelines directly from your architecture design.',
  },
  {
    icon: Globe2,
    title: 'Community Gallery',
    description:
      'Browse, fork, and learn from community-published architectures. Share your own designs and get likes from fellow engineers.',
  },
  {
    icon: History,
    title: 'Design Versioning',
    description:
      'Every iteration is automatically versioned. Compare versions, view change history, and restore any previous design with one click.',
  },
  {
    icon: GitBranch,
    title: 'Review Existing Designs',
    description:
      'Share your current architecture and get a systematic review covering single points of failure, scaling bottlenecks, security gaps, and prioritized improvements.',
  },
  {
    icon: Zap,
    title: 'Scaling & Performance',
    description:
      'Capacity estimates, bottleneck analysis, caching strategies, load balancing, and concrete growth paths for 10x and 100x your current traffic.',
  },
  {
    icon: Database,
    title: 'Database & Data Architecture',
    description:
      'Polyglot persistence strategy, schema design, sharding, replication, backup strategies, and migration paths between database technologies.',
  },
  {
    icon: Shield,
    title: 'Security & Compliance',
    description:
      'Zero-trust architecture, encryption strategies, compliance guidance (GDPR, HIPAA, PCI-DSS), and defense-in-depth recommendations.',
  },
  {
    icon: Cpu,
    title: 'Tech Stack Guidance',
    description:
      'Technology recommendations for every layer — frontend, backend, infrastructure, monitoring, CI/CD — with justifications tied to your team and constraints.',
  },
  {
    icon: Swords,
    title: 'Interview Prep Simulator',
    description:
      'Practice system design interviews with an AI interviewer. 16+ curated questions, structured scoring across 5 dimensions, and detailed feedback to improve.',
  },
  {
    icon: Users,
    title: 'Team Workspace',
    description:
      'Collaborate with your engineering team. Share designs, leave comments, create Architecture Decision Records (ADRs), and manage invite-based access.',
  },
];

const steps = [
  {
    title: 'Describe or import your system',
    description:
      'Start a new design session, choose Learn, Analyze, or Interview mode, or point Architecto at your existing repo.',
  },
  {
    title: 'Architecto does the heavy lifting',
    description:
      'An AI Chief Architect interviews you, analyzes constraints and code, scores your architecture, and explores tradeoffs.',
  },
  {
    title: 'Review, iterate, and export',
    description:
      'Get diagrams, ADRs, and concrete technology choices, then export Docker Compose, Terraform, CI/CD pipelines, and detailed reports.',
  },
];
