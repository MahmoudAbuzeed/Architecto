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
import { templateService } from '@/services/template.service';
import { useChatStore } from '@/store/chat.store';
import type { Template } from '@/types';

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

  useEffect(() => {
    loadTemplates();
  }, [activeCategory]);

  async function loadTemplates() {
    setIsLoading(true);
    try {
      const category = activeCategory === 'All' ? undefined : activeCategory;
      const data = await templateService.getAll(category);
      setTemplates(data);
    } catch (error) {
      console.error('Failed to load templates:', error);
    } finally {
      setIsLoading(false);
    }
  }

  function handleUseTemplate(template: Template) {
    setSelectedTemplate(template);
    setSessionTitle(template.name);
    setDialogOpen(true);
  }

  async function handleConfirmUse() {
    if (!selectedTemplate) return;

    setUsingTemplateId(selectedTemplate.id);
    try {
      await templateService.useTemplate(selectedTemplate.id);
      const sessionId = await createSession(
        sessionTitle || selectedTemplate.name,
        `I'm using the "${selectedTemplate.name}" template. Let's customize it for my needs.`,
        selectedTemplate.description,
      );
      setDialogOpen(false);
      navigate(`/session/${sessionId}`);
    } catch (error) {
      console.error('Failed to use template:', error);
    } finally {
      setUsingTemplateId(null);
    }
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
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Architecture Templates</h1>
          </div>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-muted-foreground">
            Start your system design with battle-tested architecture templates.
          </p>

          {/* Search */}
          <div className="relative mt-4 sm:mt-6 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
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
          <div className="py-2">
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
    <Card
      className={`group relative flex flex-col transition-shadow hover:shadow-md ${
        isFeatured
          ? 'ring-1 ring-amber-400/40 shadow-amber-100/50 dark:ring-amber-500/30 dark:shadow-amber-900/20'
          : ''
      }`}
    >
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
            {template.usageCount.toLocaleString()} {template.usageCount === 1 ? 'use' : 'uses'}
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
  );
}
