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

export function LandingPage() {
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 md:py-32">
        <div className="container mx-auto max-w-7xl px-4 text-center">
          <div className="mx-auto max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800">
              <OjitectoLogo size={20} />
              <span>Like perfecto, but for your architecture 👀</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
              Design System Architecture{' '}
              <span className="text-primary">
                With Architecto
              </span>
            </h1>
            <p className="text-lg text-muted-foreground md:text-xl max-w-2xl mx-auto">
              Describe your system and get a rigorous architecture interview
              from an AI that thinks like a Chief Technology Architect who has
              built Google-scale, Netflix-grade, and Stripe-level systems.
              Production-ready designs with diagrams, failure analysis, cost
              projections, and scaling roadmaps.
            </p>
            <div className="flex items-center justify-center gap-3 sm:gap-4 flex-wrap">
              <Button size="lg" asChild className="w-full sm:w-auto">
                <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                  Start Designing
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <div className="flex gap-2 sm:gap-3 w-full sm:w-auto flex-wrap justify-center">
                <Button size="sm" className="sm:h-10 sm:px-6" variant="outline" asChild>
                  <Link to={isAuthenticated ? '/learn' : '/register'}>
                    <GraduationCap className="mr-1.5 sm:mr-2 h-4 w-4" />
                    Learn
                  </Link>
                </Button>
                <Button size="sm" className="sm:h-10 sm:px-6" variant="outline" asChild>
                  <Link to={isAuthenticated ? '/analyze' : '/register'}>
                    <ScanSearch className="mr-1.5 sm:mr-2 h-4 w-4" />
                    Analyze
                  </Link>
                </Button>
                <Button size="sm" className="sm:h-10 sm:px-6" variant="outline" asChild>
                  <Link to={isAuthenticated ? '/interview' : '/register'}>
                    <Swords className="mr-1.5 sm:mr-2 h-4 w-4" />
                    Interview
                  </Link>
                </Button>
              </div>
              {!isAuthenticated && (
                <Button size="lg" variant="ghost" asChild className="hidden sm:flex">
                  <Link to="/login">Sign In</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 sm:py-20 bg-muted/50">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Everything You Need to Design at Scale
            </h2>
            <p className="mt-3 text-muted-foreground text-lg">
              From requirements gathering to production-ready architecture
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border bg-card p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="rounded-lg bg-primary/10 p-2.5">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg">{feature.title}</h3>
                </div>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-12 sm:py-20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">How It Works</h2>
            <p className="mt-3 text-muted-foreground text-lg">
              Three simple steps to your complete system architecture
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <div key={step.title} className="text-center space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-lg">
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
            system designs in minutes. Your architecture? Architecto. 👀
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
        <div className="container mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <OjitectoLogo size={24} />
            <span className="font-semibold">Architecto</span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground text-center">
            Built for engineers who think at scale. 👀
          </p>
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
    title: 'Ask Anything Architecture',
    description:
      'Design a new system from scratch, troubleshoot a production bottleneck, compare technology options, or get your existing architecture reviewed.',
  },
  {
    title: 'Get Expert-Level Guidance',
    description:
      'The AI Chief Architect asks the right questions, challenges assumptions, and provides battle-tested solutions backed by experience at Google, Netflix, and Uber scale.',
  },
  {
    title: 'Actionable Results',
    description:
      'Receive diagrams, specific technology choices, step-by-step solutions, tradeoff analysis, and export everything as Markdown or JSON.',
  },
];
