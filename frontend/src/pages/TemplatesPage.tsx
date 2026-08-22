import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import {
  LayoutTemplate,
  Star,
  Users,
  Loader2,
  ArrowRight,
  Sparkles,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { templateService, type GeneratedTemplatePreview } from '@/services/template.service';
import { trackInteraction } from '@/lib/activity-tracker';
import { useChatStore } from '@/store/chat.store';
import { TiltCard } from '@/components/animations/TiltCard';
import { SpotlightOverlay } from '@/components/animations/SpotlightCard';
import { GradientText } from '@/components/animations/GradientText';
import { CountUp } from '@/components/animations/CountUp';
import type { Template } from '@/types';
import { SUPPORTED_LANGUAGES, ARABIC_DIALECTS, isArabic } from '@/lib/languages';
import { log } from '@/lib/log';

const CATEGORIES = [
  'All',
  'E-Commerce',
  'Fintech',
  'Real-Time',
  'SaaS',
  'IoT',
  'Media',
  'Social',
  'Marketplace',
  'Infrastructure',
  'ML/AI',
] as const;

const DIFFICULTY_STYLES: Record<string, { className: string; label: string }> = {
  starter: {
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
    label: 'Starter',
  },
  intermediate: {
    className: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/25',
    label: 'Intermediate',
  },
  advanced: {
    className: 'bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/25',
    label: 'Advanced',
  },
};

function SkeletonCard() {
  return (
    <Card className="animate-pulse">
      <CardHeader>
        <div className="h-5 w-3/4 rounded bg-muted" />
        <div className="mt-2 h-4 w-full rounded bg-muted" />
        <div className="mt-1 h-4 w-2/3 rounded bg-muted" />
      </CardHeader>
      <CardContent>
        <div className="flex gap-2">
          <div className="h-5 w-16 rounded-full bg-muted" />
          <div className="h-5 w-20 rounded-full bg-muted" />
        </div>
        <div className="mt-3 flex gap-1.5">
          <div className="h-4 w-12 rounded bg-muted" />
          <div className="h-4 w-14 rounded bg-muted" />
          <div className="h-4 w-10 rounded bg-muted" />
        </div>
      </CardContent>
      <CardFooter>
        <div className="h-9 w-full rounded-md bg-muted" />
      </CardFooter>
    </Card>
  );
}

export default function TemplatesPage() {
  const navigate = useNavigate();
  const createSession = useChatStore((s) => s.createSession);

  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [usingTemplateId, setUsingTemplateId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [sessionTitle, setSessionTitle] = useState('');
  const defaultLang = localStorage.getItem('preferred-learn-language') || 'en';
  const defaultDialect = localStorage.getItem('preferred-learn-dialect') || 'ar';
  const [sessionLanguage, setSessionLanguage] = useState(defaultLang);
  const [sessionDialect, setSessionDialect] = useState(defaultDialect);

  // AI Generate state
  const [genDialogOpen, setGenDialogOpen] = useState(false);
  const [genStep, setGenStep] = useState(0); // 0=describe, 1=preview
  const [genDescription, setGenDescription] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [genPreview, setGenPreview] = useState<GeneratedTemplatePreview | null>(null);
  const [savingGen, setSavingGen] = useState(false);

  useEffect(() => {
    loadTemplates();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory]);

  async function loadTemplates() {
    setIsLoading(true);
    try {
      const category = activeCategory === 'All' ? undefined : activeCategory;
      const data = await templateService.getAll(category);
      setTemplates(data);
    } catch (error) {
      log.error('Failed to load templates', error);
    } finally {
      setIsLoading(false);
    }
  }

  function handleUseTemplate(template: Template) {
    setSelectedTemplate(template);
    setSessionTitle(template.name);
    setSessionLanguage(defaultLang);
    setSessionDialect(defaultDialect);
    setDialogOpen(true);
  }

  async function handleConfirmUse() {
    if (!selectedTemplate) return;

    setUsingTemplateId(selectedTemplate.id);
    try {
      await templateService.useTemplate(selectedTemplate.id);
      trackInteraction('template_used', {
        templateId: selectedTemplate.id,
        name: selectedTemplate.name,
      });
      const lang = isArabic(sessionLanguage) ? sessionDialect : sessionLanguage;
      const sessionId = await createSession(
        sessionTitle || selectedTemplate.name,
        `I'm using the "${selectedTemplate.name}" template. Let's customize it for my needs.`,
        selectedTemplate.description,
        undefined,
        lang,
      );
      localStorage.setItem('preferred-learn-language', sessionLanguage);
      if (isArabic(sessionLanguage)) {
        localStorage.setItem('preferred-learn-dialect', sessionDialect);
      }
      setDialogOpen(false);
      navigate(`/session/${sessionId}`);
    } catch (error) {
      log.error('Failed to use template', error);
    } finally {
      setUsingTemplateId(null);
    }
  }

  async function handleGenerate() {
    if (!genDescription.trim()) return;
    try {
      setGenerating(true);
      setGenError('');
      const result = await templateService.generateTemplate(genDescription.trim(), { suppressErrorToast: true });
      setGenPreview(result);
      setGenStep(1);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setGenError(axiosErr.response?.data?.message || 'Failed to generate. Please try again.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleSaveGenerated() {
    if (!genPreview) return;
    try {
      setSavingGen(true);
      await templateService.saveGenerated(genPreview, { suppressErrorToast: true });
      setGenDialogOpen(false);
      setGenStep(0);
      setGenDescription('');
      setGenPreview(null);
      loadTemplates();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setGenError(axiosErr.response?.data?.message || 'Failed to save template.');
    } finally {
      setSavingGen(false);
    }
  }

  async function handleStartSessionFromGen() {
    if (!genPreview) return;
    try {
      setSavingGen(true);
      const sessionId = await createSession(
        genPreview.name,
        `I'm starting from an AI-generated architecture for: ${genPreview.description}. Let's refine it.`,
        genPreview.description,
      );
      setGenDialogOpen(false);
      navigate(`/session/${sessionId}`);
    } catch {
      setGenError('Failed to create session.');
    } finally {
      setSavingGen(false);
    }
  }

  function resetGenDialog() {
    setGenDialogOpen(false);
    setGenStep(0);
    setGenDescription('');
    setGenPreview(null);
    setGenError('');
  }

  const filteredTemplates = searchQuery
    ? templates.filter(
        (t) =>
          t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase())),
      )
    : templates;

  const featuredTemplates = filteredTemplates.filter((t) => t.isFeatured);
  const regularTemplates = filteredTemplates.filter((t) => !t.isFeatured);

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Architecture Templates"
        description="Start your system design with battle-tested architecture templates. E-commerce, SaaS, real-time apps, microservices, and more."
        path="/templates"
      />
      {/* Header */}
      <div className="border-b bg-gradient-to-b from-muted/50 to-background">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
            <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-primary/10">
              <LayoutTemplate className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              <GradientText>Architecture Templates</GradientText>
            </h1>
          </div>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-muted-foreground">
            Start your system design with battle-tested architecture templates.
          </p>

          {/* Search + Generate */}
          <div className="flex flex-col sm:flex-row gap-3 mt-4 sm:mt-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button onClick={() => setGenDialogOpen(true)}>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate with AI
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Category Filters */}
        <div className="mb-8 flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <Button
              key={category}
              variant={activeCategory === category ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveCategory(category)}
              className="rounded-full"
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filteredTemplates.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <LayoutTemplate className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">No templates found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {searchQuery
                ? 'Try adjusting your search terms.'
                : 'No templates available for this category yet.'}
            </p>
          </div>
        ) : (
          <>
            {/* Featured Templates */}
            {featuredTemplates.length > 0 && (
              <div className="mb-10">
                <div className="mb-4 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-amber-500" />
                  <h2 className="text-lg font-semibold">Featured Templates</h2>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {featuredTemplates.map((template) => (
                    <TemplateCard
                      key={template.id}
                      template={template}
                      isFeatured
                      isUsing={usingTemplateId === template.id}
                      onUse={() => handleUseTemplate(template)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Regular Templates */}
            {regularTemplates.length > 0 && (
              <div>
                {featuredTemplates.length > 0 && (
                  <h2 className="mb-4 text-lg font-semibold">All Templates</h2>
                )}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {regularTemplates.map((template) => (
                    <TemplateCard
                      key={template.id}
                      template={template}
                      isFeatured={false}
                      isUsing={usingTemplateId === template.id}
                      onUse={() => handleUseTemplate(template)}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Use Template Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Use Template</DialogTitle>
            <DialogDescription>
              Create a new design session based on the{' '}
              <span className="font-medium text-foreground">
                {selectedTemplate?.name}
              </span>{' '}
              template. You can customize the title below.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label
                htmlFor="session-title"
                className="mb-2 block text-sm font-medium"
              >
                Session Title
              </label>
              <Input
                id="session-title"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                placeholder="Enter a title for your session"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleConfirmUse();
                }}
              />
            </div>
            <div>
              <label
                htmlFor="session-language"
                className="mb-2 block text-sm font-medium"
              >
                Language
              </label>
              <div className="flex items-center gap-2">
                <select
                  id="session-language"
                  value={sessionLanguage}
                  onChange={(e) => {
                    setSessionLanguage(e.target.value);
                    if (!isArabic(e.target.value)) {
                      setSessionDialect('ar');
                    }
                  }}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.nativeName} — {lang.name}
                    </option>
                  ))}
                </select>
                {isArabic(sessionLanguage) && (
                  <select
                    value={sessionDialect}
                    onChange={(e) => setSessionDialect(e.target.value)}
                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
                  >
                    {ARABIC_DIALECTS.map((d) => (
                      <option key={d.code} value={d.code}>
                        {d.nativeName} — {d.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleConfirmUse}
              disabled={usingTemplateId !== null}
            >
              {usingTemplateId ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  Start Session
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AI Generate Dialog */}
      <Dialog open={genDialogOpen} onOpenChange={(open) => { if (!open) resetGenDialog(); else setGenDialogOpen(true); }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {genStep === 0 ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Generate Template with AI
                </DialogTitle>
                <DialogDescription>
                  Describe the system you want to build. AI will generate a complete architecture template with diagrams, database design, API contracts, and more.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2">
                <Textarea
                  placeholder="e.g., A food delivery app like DoorDash with real-time order tracking, restaurant management, and driver matching..."
                  value={genDescription}
                  onChange={(e) => setGenDescription(e.target.value)}
                  rows={4}
                  className="resize-none"
                  maxLength={500}
                />
                <div className="flex flex-wrap gap-2">
                  {['E-commerce marketplace', 'Real-time chat app', 'Payment processing system', 'Video streaming platform', 'IoT monitoring dashboard'].map((s) => (
                    <button
                      key={s}
                      onClick={() => setGenDescription(s)}
                      className="px-3 py-1 rounded-full border text-xs text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {genError && <p className="text-sm text-destructive">{genError}</p>}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={resetGenDialog}>Cancel</Button>
                <Button onClick={handleGenerate} disabled={!genDescription.trim() || generating}>
                  {generating ? (
                    <><Loader2 className="h-4 w-4 animate-spin mr-2" />Generating...</>
                  ) : (
                    <><Sparkles className="h-4 w-4 mr-2" />Generate</>
                  )}
                </Button>
              </DialogFooter>
            </>
          ) : genPreview ? (
            <>
              <DialogHeader>
                <DialogTitle>{genPreview.name}</DialogTitle>
                <DialogDescription>{genPreview.description}</DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2">
                {/* Meta */}
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline">{genPreview.category}</Badge>
                  <Badge variant="outline" className={DIFFICULTY_STYLES[genPreview.difficulty]?.className}>
                    {DIFFICULTY_STYLES[genPreview.difficulty]?.label || genPreview.difficulty}
                  </Badge>
                  {genPreview.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                  ))}
                </div>

                {/* Summary */}
                {typeof genPreview.designJson.summary === 'string' ? (
                  <div>
                    <h4 className="text-sm font-semibold mb-1">Architecture Summary</h4>
                    <p className="text-sm text-muted-foreground">{genPreview.designJson.summary}</p>
                  </div>
                ) : null}

                {/* Components */}
                {Array.isArray(genPreview.designJson.components) ? (
                  <div>
                    <h4 className="text-sm font-semibold mb-2">Components ({(genPreview.designJson.components as { name: string; technology: string }[]).length})</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(genPreview.designJson.components as { name: string; technology: string }[]).map((comp, i: number) => (
                        <div key={i} className="border rounded-lg px-3 py-2">
                          <p className="text-sm font-medium">{comp.name}</p>
                          <p className="text-xs text-muted-foreground">{comp.technology}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Tech Stack */}
                {genPreview.designJson.techStack ? (
                  <div>
                    <h4 className="text-sm font-semibold mb-1">Tech Stack</h4>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      {Object.entries(genPreview.designJson.techStack as Record<string, string>)
                        .filter(([k]) => k !== 'reasoning')
                        .map(([key, value]) => (
                          <div key={key}>
                            <span className="font-medium capitalize text-foreground">{key}: </span>
                            {value}
                          </div>
                        ))}
                    </div>
                  </div>
                ) : null}

                {genError && <p className="text-sm text-destructive">{genError}</p>}
              </div>

              <DialogFooter className="flex-col sm:flex-row gap-2">
                <Button variant="outline" onClick={() => { setGenStep(0); setGenPreview(null); }}>
                  Regenerate
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleSaveGenerated} disabled={savingGen}>
                    {savingGen ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                    Save as Template
                  </Button>
                  <Button onClick={handleStartSessionFromGen} disabled={savingGen}>
                    Start Session
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Template Card Component ────────────────────────────────────────────────

interface TemplateCardProps {
  template: Template;
  isFeatured: boolean;
  isUsing: boolean;
  onUse: () => void;
}

function TemplateCard({ template, isFeatured, isUsing, onUse }: TemplateCardProps) {
  const difficultyStyle = DIFFICULTY_STYLES[template.difficulty] ?? DIFFICULTY_STYLES.starter;

  return (
    <TiltCard className="h-full" max={5}>
    <Card
      className={`group relative flex h-full flex-col transition-shadow hover:shadow-md ${
        isFeatured
          ? 'ring-1 ring-amber-400/40 shadow-amber-100/50 dark:ring-amber-500/30 dark:shadow-amber-900/20'
          : ''
      }`}
    >
      <SpotlightOverlay
        className="rounded-xl"
        color={isFeatured ? '#f59e0b22' : 'color-mix(in oklab, var(--primary) 16%, transparent)'}
      />
      {isFeatured && (
        <div className="absolute -top-2.5 right-4">
          <Badge className="gap-1 bg-amber-500 text-white hover:bg-amber-500 border-0 shadow-sm">
            <Star className="h-3 w-3 fill-current" />
            Featured
          </Badge>
        </div>
      )}

      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-snug">{template.name}</CardTitle>
        </div>
        <CardDescription className="line-clamp-2 text-sm">
          {template.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 space-y-3 pb-3">
        {/* Category & Difficulty Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            {template.category}
          </Badge>
          <Badge variant="outline" className={`text-xs ${difficultyStyle.className}`}>
            {difficultyStyle.label}
          </Badge>
        </div>

        {/* Tags */}
        {template.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {template.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="inline-block rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground"
              >
                {tag}
              </span>
            ))}
            {template.tags.length > 4 && (
              <span className="inline-block rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                +{template.tags.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Usage Count */}
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Users className="h-3.5 w-3.5" />
          <span>
            <CountUp value={template.usageCount} /> {template.usageCount === 1 ? 'use' : 'uses'}
          </span>
        </div>
      </CardContent>

      <CardFooter>
        <Button
          className="w-full"
          size="sm"
          onClick={onUse}
          disabled={isUsing}
        >
          {isUsing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Setting up...
            </>
          ) : (
            <>
              Use Template
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
    </TiltCard>
  );
}
