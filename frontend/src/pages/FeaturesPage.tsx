import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth.store';
import {
  ArrowRight,
  GraduationCap,
  ScanSearch,
  Swords,
  PenTool,
  CheckCircle2,
  Globe,
  Trophy,
  Terminal,
  Target,
  Calendar,
  Users,
  Code2,
  Route,
  Shield,
  FileText,
  MessagesSquare,
  Activity,
  Sparkles,
  GitBranch,
} from 'lucide-react';
import { fadeUp, staggerContainer } from '@/lib/motion';

const featureSections = [
  {
    id: 'design',
    icon: PenTool,
    title: 'Design Mode',
    subtitle: 'AI-powered architecture generation',
    color: 'from-blue-500 to-cyan-500',
    description: 'Describe any system in plain English. AI generates complete architecture with diagrams, database schemas, API contracts, scaling strategies, and infrastructure code.',
    features: [
      'Mermaid & React Flow architecture diagrams',
      'Database schema design with relationships',
      'REST/GraphQL API contract generation',
      'Scaling notes and tradeoff analysis',
      'Export to Terraform, Kubernetes, Docker Compose',
      'Design scoring and versioning',
      'Architecture Decision Records (ADRs)',
      'Public design gallery to share and discover',
      'Template library for common architectures',
    ],
  },
  {
    id: 'learn',
    icon: GraduationCap,
    title: 'Learn Mode',
    subtitle: '121 categories across 10 branches',
    color: 'from-green-500 to-emerald-500',
    description: 'A complete learning platform with AI-powered tutoring, hands-on coding challenges, gamified XP system, and personalized career paths.',
    features: [
      '121 learning categories across 10 branches',
      'AI tutor adapts to your level (Beginner → Advanced)',
      'Hands-on coding challenges with test cases',
      'Gamified XP, streaks, achievements, and badges',
      'Daily challenges per category with bonus XP',
      'Spaced repetition for long-term mastery',
      'AI-generated custom topics when curriculum gaps exist',
      'Multi-language support (20+ languages, 13 Arabic dialects)',
      'Topic mastery tracking with SM-2 algorithm',
    ],
  },
  {
    id: 'interview',
    icon: Swords,
    title: 'Interview Mode',
    subtitle: '30+ role tracks with multi-phase interviews',
    color: 'from-orange-500 to-amber-500',
    description: 'Full mock interview simulations for 30 roles across Engineering, Management, Product, and Design. Multi-phase interviews with AI scoring.',
    features: [
      '30 role tracks: Frontend, Backend, DevOps, PM, Scrum Master, and more',
      '6 seniority levels: Junior through Lead',
      'Multi-phase interviews: Behavioral → Technical → System Design → Coding',
      'AI interviewer with human-like conversation style',
      'Non-repeating questions across attempts',
      'Per-phase scoring with detailed feedback',
      'Excalidraw whiteboard for architecture drawing',
      'Monaco code editor for coding phases',
      'Custom role validation — can\'t find your role? AI generates one',
      'Global leaderboard and ranking system',
    ],
  },
  {
    id: 'career-paths',
    icon: Route,
    title: 'AI Career Paths',
    subtitle: 'Personalized learning roadmaps',
    color: 'from-violet-500 to-purple-500',
    description: 'Tell AI your current level and target role. It generates a phased learning path using existing curriculum and AI-generated topics to fill gaps.',
    features: [
      'Career-level progression: Junior → Mid → Senior → Staff → Lead',
      'AI generates personalized topic sequence',
      'Mix of curriculum topics and AI-generated content',
      'Phased roadmap: Foundation → Core → Advanced → Specialization',
      'Progress tracking with completion percentage',
      'Team career path assignment for managers',
      'Estimated weeks to completion',
      'Optional goal context (e.g., "FAANG prep", "career switch")',
    ],
  },
  {
    id: 'analyze',
    icon: ScanSearch,
    title: 'Analyze Mode',
    subtitle: 'Repository architecture scanning',
    color: 'from-purple-500 to-pink-500',
    description: 'Connect any GitHub repository. AI scans the codebase and generates architecture scorecards, identifies risks, and recommends improvements.',
    features: [
      'Architecture scorecard with multiple dimensions',
      'Risk identification and severity ranking',
      'Improvement recommendations with priority',
      'CI/CD pipeline integration',
      'Health trends over time',
      'Repository management dashboard',
      'Exportable analysis reports',
    ],
  },
];

const platformFeatures = [
  { icon: Globe, title: 'Multi-Language', description: '20+ languages including 13 Arabic dialects. Full RTL support.' },
  { icon: Trophy, title: 'Gamification', description: 'XP, streaks, achievements, badges, and global leaderboards.' },
  { icon: Calendar, title: 'Daily Challenges', description: 'Per-category daily challenges with bonus XP rewards.' },
  { icon: Terminal, title: 'CLI Tool', description: 'npm install -g architecto. Analyze repos from your terminal.' },
  { icon: Code2, title: 'Code Editor', description: 'Built-in Monaco editor for coding challenges and interview phases.' },
  { icon: Sparkles, title: 'Whiteboard', description: 'Excalidraw whiteboard for architecture diagrams during interviews.' },
];

const teamFeatures = [
  { icon: Users, title: 'Shared Workspace', description: 'Collaborate on designs with your engineering team.' },
  { icon: MessagesSquare, title: 'Comment Threads', description: 'Discuss architecture decisions with inline comments.' },
  { icon: FileText, title: 'ADRs with AI', description: 'Auto-generated Architecture Decision Records.' },
  { icon: Route, title: 'Career Path Assignment', description: 'Assign learning paths to team members.' },
  { icon: Activity, title: 'Activity Feed', description: 'Track team learning and design activity.' },
  { icon: Shield, title: 'Role Management', description: 'Owner, Admin, and Member roles with permissions.' },
  { icon: GitBranch, title: 'Design Reviews', description: 'Review and approve architecture designs as a team.' },
  { icon: Target, title: 'Team Analytics', description: 'Track team progress across learning and interviews.' },
];

export default function FeaturesPage() {
  const { isAuthenticated } = useAuthStore();
  const ctaLink = isAuthenticated ? '/dashboard' : '/register';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="flex flex-col">
      <SEO
        title="Features — System Design Learning, Interview Prep & AI Architecture"
        description="Explore Architecto's features: 121 learning categories, AI-powered mock interviews for 30+ roles, architecture diagram generation, coding challenges, career path planning, and team collaboration."
        path="/features"
      />

      {/* Hero */}
      <section className="py-16 sm:py-24 border-b">
        <div className="container mx-auto max-w-4xl px-4 text-center">
          <motion.div variants={fadeUp} initial="hidden" animate="visible">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
              Everything you need to{' '}
              <span className="bg-gradient-to-r from-primary via-violet-500 to-amber-500 bg-clip-text text-transparent">
                grow as an engineer
              </span>
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              Design systems, master any tech track, ace interviews, and chart your career path — all powered by AI.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Feature Sections */}
      {featureSections.map((section, idx) => {
        const Icon = section.icon;
        return (
          <section
            key={section.id}
            id={section.id}
            className={`py-16 sm:py-20 ${idx % 2 === 1 ? 'bg-muted/30' : ''}`}
          >
            <div className="container mx-auto max-w-5xl px-4">
              <motion.div
                className={`flex flex-col gap-10 items-start ${idx % 2 === 1 ? 'md:flex-row-reverse' : 'md:flex-row'}`}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-60px' }}
              >
                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${section.color} flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold">{section.title}</h2>
                      <p className="text-sm text-muted-foreground">{section.subtitle}</p>
                    </div>
                  </div>
                  <p className="text-muted-foreground leading-relaxed mb-6">
                    {section.description}
                  </p>
                  <Button asChild>
                    <Link to={ctaLink}>
                      Try {section.title.split(' ')[0]} <ArrowRight className="w-4 h-4 ml-1" />
                    </Link>
                  </Button>
                </div>

                {/* Features list */}
                <div className="flex-1 w-full">
                  <div className="rounded-2xl border bg-card p-6 sm:p-8">
                    <ul className="space-y-3">
                      {section.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
        );
      })}

      {/* Platform Features */}
      <section className="py-16 sm:py-20 border-t">
        <div className="container mx-auto max-w-6xl px-4">
          <motion.div className="mb-12 text-center" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Platform Features</h2>
            <p className="mt-3 text-lg text-muted-foreground">Built-in tools that make the experience seamless</p>
          </motion.div>

          <motion.div
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {platformFeatures.map((f) => {
              const FIcon = f.icon;
              return (
                <motion.div key={f.title} variants={fadeUp} className="rounded-xl border bg-card p-5">
                  <FIcon className="w-8 h-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-1">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.description}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Team Features */}
      <section className="py-16 sm:py-20 bg-muted/30">
        <div className="container mx-auto max-w-6xl px-4">
          <motion.div className="mb-12 text-center" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Team & Collaboration</h2>
            <p className="mt-3 text-lg text-muted-foreground">Everything your engineering team needs to grow together</p>
          </motion.div>

          <motion.div
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {teamFeatures.map((f) => {
              const FIcon = f.icon;
              return (
                <motion.div key={f.title} variants={fadeUp} className="rounded-xl border bg-card p-5">
                  <FIcon className="w-6 h-6 text-primary mb-2" />
                  <h3 className="font-semibold text-sm mb-1">{f.title}</h3>
                  <p className="text-xs text-muted-foreground">{f.description}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-primary via-violet-600 to-indigo-700 text-white">
        <div className="container mx-auto max-w-3xl px-4 text-center">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Ready to level up?</h2>
            <p className="mt-4 text-lg text-white/80">
              Start designing, learning, and preparing for your next career move — for free.
            </p>
            <Button size="lg" variant="secondary" asChild className="mt-8 text-base hover:scale-105 transition-transform">
              <Link to={ctaLink}>
                Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
