import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { careerPathService } from '@/services/career-path.service';
import { learnService } from '@/services/learn.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Plus,
  Search,
  CheckCircle2,
  X,
  Loader2,
  Save,
  Sparkles,
} from 'lucide-react';
import { CATEGORY_BADGE_COLORS } from '@/lib/learn-categories';
import { log } from '@/lib/log';
import { useCategoriesStore } from '@/store/categories.store';
import type { CareerPathTopic, LearningTopic } from '@/types';


// ─── Page ────────────────────────────────────────────────────────────────────

export function CareerPathFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();

  const { labels: categoryLabels, fetchCategories } = useCategoriesStore();
  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTopics, setSelectedTopics] = useState<CareerPathTopic[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!id);

  // Topic picker state
  const [allTopics, setAllTopics] = useState<LearningTopic[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('SYSTEM_DESIGN');
  const loadedCatsRef = useRef<Set<string>>(new Set());
  const [loadingTopics, setLoadingTopics] = useState(false);

  // Load existing path for edit
  useEffect(() => {
    if (!isEdit || !id) return;
    careerPathService.getCareerPathById(id).then((path) => {
      setName(path.name);
      setDescription(path.description || '');
      setSelectedTopics(path.topics.slice().sort((a, b) => a.order - b.order));
    }).catch(() => navigate('/career-paths')).finally(() => setLoading(false));
  }, [id, isEdit, navigate]);

  // Load topics on-demand when category changes
  useEffect(() => {
    if (category === 'ALL' || loadedCatsRef.current.has(category)) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoadingTopics(true);
    learnService.getTopics(category).then((topics) => {
      if (cancelled) return;
      setAllTopics((prev) => {
        const slugs = new Set(prev.map((t) => t.slug));
        return [...prev, ...topics.filter((t) => !slugs.has(t.slug))];
      });
      loadedCatsRef.current.add(category);
    }).catch((err) => {
      log.error(`[CareerPathForm] Failed to load topics for ${category}`, err);
    }).finally(() => { if (!cancelled) setLoadingTopics(false); });
    return () => { cancelled = true; };
  }, [category]);

  const filtered = allTopics.filter((t) => {
    const q = search.toLowerCase();
    const matchCat = category === 'ALL' || t.category === category;
    return matchCat && (!q || t.title.toLowerCase().includes(q));
  });

  const selectedSet = new Set(selectedTopics.map((s) => s.topicSlug));

  const toggleTopic = (topic: LearningTopic) => {
    if (selectedSet.has(topic.slug)) {
      setSelectedTopics((prev) => prev.filter((t) => t.topicSlug !== topic.slug));
    } else {
      setSelectedTopics((prev) => [
        ...prev,
        {
          id: '',
          careerPathId: '',
          topicSlug: topic.slug,
          topicTitle: topic.title,
          topicCategory: topic.category,
          order: prev.length,
          isGenerated: false,
          createdAt: '',
        },
      ]);
    }
  };

  const removeTopic = (slug: string) => {
    setSelectedTopics((prev) => prev.filter((t) => t.topicSlug !== slug));
  };

  const moveTopic = (idx: number, dir: -1 | 1) => {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= selectedTopics.length) return;
    setSelectedTopics((prev) => {
      const copy = [...prev];
      [copy[idx], copy[newIdx]] = [copy[newIdx], copy[idx]];
      return copy;
    });
  };

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const topics = selectedTopics.map((t, i) => ({
        topicSlug: t.topicSlug,
        topicTitle: t.topicTitle,
        topicCategory: t.topicCategory,
        order: i,
        isGenerated: t.isGenerated,
      }));

      if (isEdit && id) {
        await careerPathService.updateCareerPath(id, { name: name.trim(), description: description.trim() || undefined });
        await careerPathService.updateTopics(id, topics);
      } else {
        await careerPathService.createCareerPath({
          name: name.trim(),
          description: description.trim() || undefined,
          topics,
        });
      }
      navigate('/career-paths');
    } catch {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      {/* Header */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate('/career-paths')}
        className="mb-6 gap-1.5 -ml-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Career Paths
      </Button>

      <h1 className="text-2xl sm:text-3xl font-bold mb-1">
        {isEdit ? 'Edit Career Path' : 'Create Career Path'}
      </h1>
      <p className="text-muted-foreground text-sm mb-8">
        {isEdit ? 'Update path details and reorder topics.' : 'Build a curated learning journey across topics and categories.'}
      </p>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left: Form */}
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">Path Name *</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Backend Engineer Fundamentals"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will learners achieve with this path?"
              rows={3}
            />
          </div>

          {/* Selected topics (ordered) */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Selected Topics ({selectedTopics.length})
            </label>
            {selectedTopics.length === 0 ? (
              <div className="border rounded-lg p-6 text-center text-sm text-muted-foreground">
                No topics selected yet. Pick topics from the right panel.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[400px] overflow-y-auto">
                {selectedTopics.map((t, i) => (
                  <div
                    key={t.topicSlug}
                    className="flex items-center gap-2 p-2.5 rounded-lg border bg-muted/20 group"
                  >
                    <div className="flex flex-col gap-0.5 shrink-0">
                      <button
                        onClick={() => moveTopic(i, -1)}
                        disabled={i === 0}
                        className="text-muted-foreground/40 hover:text-foreground disabled:opacity-20 text-xs"
                      >
                        ▲
                      </button>
                      <button
                        onClick={() => moveTopic(i, 1)}
                        disabled={i === selectedTopics.length - 1}
                        className="text-muted-foreground/40 hover:text-foreground disabled:opacity-20 text-xs"
                      >
                        ▼
                      </button>
                    </div>
                    <span className="font-mono text-[10px] text-muted-foreground w-5 text-center shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium truncate block">{t.topicTitle}</span>
                      <span className={`text-[10px] px-1 py-0.5 rounded ${CATEGORY_BADGE_COLORS[t.topicCategory] ?? 'bg-muted text-muted-foreground'}`}>
                        {categoryLabels[t.topicCategory] ?? t.topicCategory}
                      </span>
                    </div>
                    {t.isGenerated && <Sparkles className="h-3 w-3 text-violet-500 shrink-0" />}
                    <button
                      onClick={() => removeTopic(t.topicSlug)}
                      className="text-muted-foreground/40 hover:text-destructive transition-colors shrink-0"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Save button */}
          <Button
            onClick={handleSave}
            disabled={!name.trim() || saving}
            className="w-full"
            size="lg"
          >
            {saving ? (
              <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...</>
            ) : isEdit ? (
              <><Save className="h-4 w-4 mr-2" /> Save Changes</>
            ) : (
              <><Plus className="h-4 w-4 mr-2" /> Create Path</>
            )}
          </Button>
        </div>

        {/* Right: Topic Picker */}
        <div className="space-y-3">
          <label className="text-sm font-medium">Browse Topics</label>

          {/* Search + Category */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search topics..."
                className="pl-8"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="shrink-0 w-36 sm:w-44 text-xs border rounded-md px-2 py-1 bg-background"
            >
              {Object.entries(categoryLabels).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </div>

          {/* Topic list */}
          <div className="border rounded-lg max-h-[500px] overflow-y-auto divide-y">
            {loadingTopics ? (
              <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading topics...
              </div>
            ) : filtered.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                {category === 'ALL' ? 'Select a category to browse topics.' : 'No topics found in this category.'}
              </p>
            ) : (
              filtered.map((t) => {
                const isSelected = selectedSet.has(t.slug);
                return (
                  <button
                    key={t.slug}
                    type="button"
                    onClick={() => toggleTopic(t)}
                    className={`w-full flex items-center gap-3 px-3 py-3 text-left hover:bg-muted/50 transition-colors ${
                      isSelected ? 'bg-primary/5' : ''
                    }`}
                  >
                    <div
                      className={`h-5 w-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                        isSelected ? 'bg-primary border-primary' : 'border-muted-foreground/30'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="h-3.5 w-3.5 text-primary-foreground" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium truncate block">{t.title}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${CATEGORY_BADGE_COLORS[t.category] ?? 'bg-muted text-muted-foreground'}`}>
                        {categoryLabels[t.category] ?? t.category}
                      </span>
                    </div>
                    <Badge variant="outline" className="text-[10px] py-0 shrink-0">{t.level}</Badge>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
