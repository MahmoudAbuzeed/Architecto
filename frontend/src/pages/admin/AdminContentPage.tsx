import { useCallback, useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { adminService } from '@/services/admin.service';
import { Loader2, Star, Eye, EyeOff, Trash2, ChevronLeft, ChevronRight, Plus, Pencil, BookOpen, Lock, Unlock, Settings2 } from 'lucide-react';
import { useCategoriesStore } from '@/store/categories.store';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const LEVEL_COLORS: Record<string, string> = {
  BEGINNER: 'bg-green-500/10 text-green-700 dark:text-green-300',
  INTERMEDIATE: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  ADVANCED: 'bg-red-500/10 text-red-700 dark:text-red-300',
};

interface AdminTemplate {
  id: string;
  name: string;
  category: string;
  difficulty: string;
  usageCount: number;
  isPublic: boolean;
  isFeatured: boolean;
}

interface AdminQuestion {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  usageCount: number;
  isActive: boolean;
}

interface GalleryDesign {
  id: string;
  title: string;
  category: string;
  viewCount: number;
  likeCount: number;
  createdAt: string;
  author?: { name?: string; email?: string };
}

interface GalleryData {
  designs: GalleryDesign[];
  total: number;
  totalPages: number;
}

interface AdminTopic {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  level: string;
  order: number;
  estimatedMinutes: number;
  learningObjectives: string[];
  isActive: boolean;
}

interface TopicsData {
  topics: AdminTopic[];
  total: number;
  totalPages: number;
}

interface CategoryConfig {
  slug: string;
  name: string;
  branch: string;
  isHidden: boolean;
  isFree: boolean | null;
}

export function AdminContentPage() {
  const [templates, setTemplates] = useState<AdminTemplate[]>([]);
  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [gallery, setGallery] = useState<GalleryData | null>(null);
  const [galleryPage, setGalleryPage] = useState(1);
  const [loading, setLoading] = useState({ templates: true, questions: true, gallery: true, topics: true, categories: true });
  const { labels: categoryLabels, fetchCategories } = useCategoriesStore();

  // Category configs state
  const [categoryConfigs, setCategoryConfigs] = useState<CategoryConfig[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('');

  const [topicsData, setTopicsData] = useState<TopicsData | null>(null);
  const [topicCategory, setTopicCategory] = useState<string>('');
  const [topicLevel, setTopicLevel] = useState<string>('');
  const [topicsPage, setTopicsPage] = useState(1);
  const [editingTopic, setEditingTopic] = useState<AdminTopic | null>(null);
  const [showTopicForm, setShowTopicForm] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{ title: string; description: string; onConfirm: () => void } | null>(null);
  const [topicForm, setTopicForm] = useState({
    slug: '', title: '', description: '', category: 'SYSTEM_DESIGN',
    level: 'BEGINNER', order: 1, estimatedMinutes: 25, learningObjectives: '',
  });

  const loadTopics = useCallback(() => {
    setLoading((l) => ({ ...l, topics: true }));
    adminService
      .getLearnTopics({
        category: topicCategory || undefined,
        level: topicLevel || undefined,
        page: topicsPage,
        limit: 50,
      })
      .then(setTopicsData)
      .finally(() => setLoading((l) => ({ ...l, topics: false })));
  }, [topicCategory, topicLevel, topicsPage]);

  const loadCategoryConfigs = useCallback(() => {
    setLoading((l) => ({ ...l, categories: true }));
    adminService.getCategoryConfigs().then(setCategoryConfigs).finally(() =>
      setLoading((l) => ({ ...l, categories: false })),
    );
  }, []);

  const toggleCategoryConfig = async (slug: string, field: 'isHidden' | 'isFree', value: boolean | null) => {
    await adminService.updateCategoryConfig(slug, { [field]: value });
    setCategoryConfigs((prev) =>
      prev.map((c) => (c.slug === slug ? { ...c, [field]: value } : c)),
    );
  };

  useEffect(() => {
    fetchCategories();
    adminService.getTemplates().then(setTemplates).finally(() =>
      setLoading((l) => ({ ...l, templates: false })),
    );
    adminService.getQuestions().then(setQuestions).finally(() =>
      setLoading((l) => ({ ...l, questions: false })),
    );
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: set loading before fetch (called via loadTopics/loadCategoryConfigs)
    loadTopics();
     
    loadCategoryConfigs();
  }, [fetchCategories, loadTopics, loadCategoryConfigs]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: set loading before fetch (called via loadTopics)
    loadTopics();
  }, [loadTopics]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: set loading before fetch
    setLoading((l) => ({ ...l, gallery: true }));
    adminService.getGallery({ page: galleryPage }).then(setGallery).finally(() =>
      setLoading((l) => ({ ...l, gallery: false })),
    );
  }, [galleryPage]);

  const toggleTemplateFeatured = async (id: string, current: boolean) => {
    await adminService.updateTemplate(id, { isFeatured: !current });
    setTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isFeatured: !current } : t)),
    );
  };

  const toggleTemplatePublic = async (id: string, current: boolean) => {
    await adminService.updateTemplate(id, { isPublic: !current });
    setTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isPublic: !current } : t)),
    );
  };

  const toggleQuestionActive = async (id: string, current: boolean) => {
    await adminService.updateQuestion(id, { isActive: !current });
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, isActive: !current } : q)),
    );
  };

  const deleteDesign = (id: string) => {
    setConfirmAction({
      title: 'Remove Published Design',
      description: 'Are you sure you want to remove this published design? This action cannot be undone.',
      onConfirm: async () => {
        await adminService.deleteGalleryDesign(id);
        setGallery((prev) => prev ? ({
          ...prev,
          designs: prev.designs.filter((d) => d.id !== id),
          total: prev.total - 1,
        }) : null);
        setConfirmAction(null);
      },
    });
  };

  const toggleTopicActive = async (id: string, current: boolean) => {
    await adminService.updateLearnTopic(id, { isActive: !current });
    loadTopics();
  };

  const deleteTopic = (id: string) => {
    setConfirmAction({
      title: 'Delete Learning Topic',
      description: 'Are you sure you want to delete this learning topic? This action cannot be undone.',
      onConfirm: async () => {
        await adminService.deleteLearnTopic(id);
        loadTopics();
        setConfirmAction(null);
      },
    });
  };

  const openEditTopic = (topic: AdminTopic) => {
    setEditingTopic(topic);
    setTopicForm({
      slug: topic.slug,
      title: topic.title,
      description: topic.description,
      category: topic.category,
      level: topic.level,
      order: topic.order,
      estimatedMinutes: topic.estimatedMinutes,
      learningObjectives: topic.learningObjectives.join('\n'),
    });
    setShowTopicForm(true);
  };

  const openNewTopic = () => {
    setEditingTopic(null);
    setTopicForm({
      slug: '', title: '', description: '', category: 'SYSTEM_DESIGN',
      level: 'BEGINNER', order: 1, estimatedMinutes: 25, learningObjectives: '',
    });
    setShowTopicForm(true);
  };

  const saveTopic = async () => {
    const data = {
      ...topicForm,
      learningObjectives: topicForm.learningObjectives.split('\n').map((s) => s.trim()).filter(Boolean),
    };
    if (editingTopic) {
      await adminService.updateLearnTopic(editingTopic.id, data);
    } else {
      await adminService.createLearnTopic(data);
    }
    setShowTopicForm(false);
    loadTopics();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Content Management</h1>
        <p className="text-muted-foreground">Manage templates, interview questions, and gallery</p>
      </div>

      <Tabs defaultValue="templates">
        <TabsList>
          <TabsTrigger value="templates">Templates ({templates.length})</TabsTrigger>
          <TabsTrigger value="questions">Questions ({questions.length})</TabsTrigger>
          <TabsTrigger value="topics">
            <BookOpen className="h-4 w-4 mr-1" />
            Learn Topics ({topicsData?.total || 0})
          </TabsTrigger>
          <TabsTrigger value="gallery">Gallery ({gallery?.total || 0})</TabsTrigger>
          <TabsTrigger value="categories">
            <Settings2 className="h-4 w-4 mr-1" />
            Categories ({categoryConfigs.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="mt-4">
          {loading.templates ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3 font-medium">Name</th>
                        <th className="text-left p-3 font-medium">Category</th>
                        <th className="text-left p-3 font-medium">Difficulty</th>
                        <th className="text-right p-3 font-medium">Usage</th>
                        <th className="text-center p-3 font-medium">Public</th>
                        <th className="text-center p-3 font-medium">Featured</th>
                      </tr>
                    </thead>
                    <tbody>
                      {templates.map((t) => (
                        <tr key={t.id} className="border-b hover:bg-muted/30">
                          <td className="p-3 font-medium">{t.name}</td>
                          <td className="p-3">
                            <Badge variant="outline">{t.category}</Badge>
                          </td>
                          <td className="p-3">
                            <Badge variant="secondary">{t.difficulty}</Badge>
                          </td>
                          <td className="p-3 text-right">{t.usageCount}</td>
                          <td className="p-3 text-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleTemplatePublic(t.id, t.isPublic)}
                            >
                              {t.isPublic ? (
                                <Eye className="h-4 w-4 text-green-600" />
                              ) : (
                                <EyeOff className="h-4 w-4 text-muted-foreground" />
                              )}
                            </Button>
                          </td>
                          <td className="p-3 text-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleTemplateFeatured(t.id, t.isFeatured)}
                            >
                              <Star
                                className={`h-4 w-4 ${t.isFeatured ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'}`}
                              />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="questions" className="mt-4">
          {loading.questions ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3 font-medium">Title</th>
                        <th className="text-left p-3 font-medium">Category</th>
                        <th className="text-left p-3 font-medium">Difficulty</th>
                        <th className="text-right p-3 font-medium">Usage</th>
                        <th className="text-center p-3 font-medium">Active</th>
                      </tr>
                    </thead>
                    <tbody>
                      {questions.map((q) => (
                        <tr key={q.id} className="border-b hover:bg-muted/30">
                          <td className="p-3 font-medium">{q.title}</td>
                          <td className="p-3">
                            <Badge variant="outline">{q.category}</Badge>
                          </td>
                          <td className="p-3">
                            <Badge
                              variant={
                                q.difficulty === 'hard'
                                  ? 'destructive'
                                  : q.difficulty === 'medium'
                                    ? 'default'
                                    : 'secondary'
                              }
                            >
                              {q.difficulty}
                            </Badge>
                          </td>
                          <td className="p-3 text-right">{q.usageCount}</td>
                          <td className="p-3 text-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleQuestionActive(q.id, q.isActive)}
                            >
                              {q.isActive ? (
                                <Eye className="h-4 w-4 text-green-600" />
                              ) : (
                                <EyeOff className="h-4 w-4 text-muted-foreground" />
                              )}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="topics" className="mt-4">
          {showTopicForm && (
            <Card className="mb-4">
              <CardContent className="p-4 space-y-3">
                <h3 className="font-semibold">{editingTopic ? 'Edit Topic' : 'New Topic'}</h3>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    className="border rounded px-3 py-2 text-sm bg-background"
                    placeholder="slug (e.g. my-topic)"
                    value={topicForm.slug}
                    disabled={!!editingTopic}
                    onChange={(e) => setTopicForm({ ...topicForm, slug: e.target.value })}
                  />
                  <input
                    className="border rounded px-3 py-2 text-sm bg-background"
                    placeholder="Title"
                    value={topicForm.title}
                    onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })}
                  />
                  <select
                    className="border rounded px-3 py-2 text-sm bg-background"
                    value={topicForm.category}
                    onChange={(e) => setTopicForm({ ...topicForm, category: e.target.value })}
                  >
                    {Object.entries(categoryLabels).filter(([k]) => k !== 'ALL').map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                  <select
                    className="border rounded px-3 py-2 text-sm bg-background"
                    value={topicForm.level}
                    onChange={(e) => setTopicForm({ ...topicForm, level: e.target.value })}
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                  <input
                    className="border rounded px-3 py-2 text-sm bg-background"
                    type="number"
                    placeholder="Order"
                    value={topicForm.order}
                    onChange={(e) => setTopicForm({ ...topicForm, order: +e.target.value })}
                  />
                  <input
                    className="border rounded px-3 py-2 text-sm bg-background"
                    type="number"
                    placeholder="Est. Minutes"
                    value={topicForm.estimatedMinutes}
                    onChange={(e) => setTopicForm({ ...topicForm, estimatedMinutes: +e.target.value })}
                  />
                </div>
                <textarea
                  className="border rounded px-3 py-2 text-sm w-full bg-background"
                  rows={2}
                  placeholder="Description"
                  value={topicForm.description}
                  onChange={(e) => setTopicForm({ ...topicForm, description: e.target.value })}
                />
                <textarea
                  className="border rounded px-3 py-2 text-sm w-full bg-background"
                  rows={4}
                  placeholder="Learning objectives (one per line)"
                  value={topicForm.learningObjectives}
                  onChange={(e) => setTopicForm({ ...topicForm, learningObjectives: e.target.value })}
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={saveTopic}>
                    {editingTopic ? 'Update' : 'Create'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setShowTopicForm(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex items-center gap-3 mb-4">
            <select
              className="border rounded px-3 py-2 text-sm bg-background"
              value={topicCategory}
              onChange={(e) => { setTopicCategory(e.target.value); setTopicsPage(1); }}
            >
              <option value="">All Categories</option>
              {Object.entries(categoryLabels).filter(([k]) => k !== 'ALL').map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <select
              className="border rounded px-3 py-2 text-sm bg-background"
              value={topicLevel}
              onChange={(e) => { setTopicLevel(e.target.value); setTopicsPage(1); }}
            >
              <option value="">All Levels</option>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </select>
            <div className="flex-1" />
            <Button size="sm" onClick={openNewTopic}>
              <Plus className="h-4 w-4 mr-1" /> Add Topic
            </Button>
          </div>

          {loading.topics ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/50">
                          <th className="text-left p-3 font-medium">Order</th>
                          <th className="text-left p-3 font-medium">Title</th>
                          <th className="text-left p-3 font-medium">Category</th>
                          <th className="text-left p-3 font-medium">Level</th>
                          <th className="text-right p-3 font-medium">Minutes</th>
                          <th className="text-center p-3 font-medium">Active</th>
                          <th className="text-center p-3 font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {topicsData?.topics?.map((t) => (
                          <tr key={t.id} className="border-b hover:bg-muted/30">
                            <td className="p-3 text-muted-foreground">{t.order}</td>
                            <td className="p-3">
                              <div className="font-medium">{t.title}</div>
                              <div className="text-xs text-muted-foreground truncate max-w-xs">{t.slug}</div>
                            </td>
                            <td className="p-3">
                              <Badge variant="outline">{categoryLabels[t.category] || t.category}</Badge>
                            </td>
                            <td className="p-3">
                              <span className={`text-xs font-medium px-2 py-0.5 rounded ${LEVEL_COLORS[t.level] || ''}`}>
                                {t.level}
                              </span>
                            </td>
                            <td className="p-3 text-right">{t.estimatedMinutes}m</td>
                            <td className="p-3 text-center">
                              <Button variant="ghost" size="sm" onClick={() => toggleTopicActive(t.id, t.isActive)}>
                                {t.isActive ? (
                                  <Eye className="h-4 w-4 text-green-600" />
                                ) : (
                                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                                )}
                              </Button>
                            </td>
                            <td className="p-3 text-center">
                              <div className="flex justify-center gap-1">
                                <Button variant="ghost" size="sm" onClick={() => openEditTopic(t)}>
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-destructive hover:text-destructive"
                                  onClick={() => deleteTopic(t.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {topicsData?.topics?.length === 0 && (
                          <tr>
                            <td colSpan={7} className="p-8 text-center text-muted-foreground">
                              No topics found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
              {(topicsData?.totalPages || 1) > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Page {topicsPage} of {topicsData?.totalPages || 1} ({topicsData?.total} topics)
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={topicsPage <= 1} onClick={() => setTopicsPage(topicsPage - 1)}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" disabled={topicsPage >= (topicsData?.totalPages || 1)} onClick={() => setTopicsPage(topicsPage + 1)}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="gallery" className="mt-4">
          {loading.gallery ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/50">
                          <th className="text-left p-3 font-medium">Title</th>
                          <th className="text-left p-3 font-medium">Author</th>
                          <th className="text-left p-3 font-medium">Category</th>
                          <th className="text-right p-3 font-medium">Views</th>
                          <th className="text-right p-3 font-medium">Likes</th>
                          <th className="text-left p-3 font-medium">Created</th>
                          <th className="text-center p-3 font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {gallery?.designs?.map((d) => (
                          <tr key={d.id} className="border-b hover:bg-muted/30">
                            <td className="p-3 font-medium">{d.title}</td>
                            <td className="p-3 text-muted-foreground">{d.author?.name || d.author?.email}</td>
                            <td className="p-3">
                              <Badge variant="outline">{d.category}</Badge>
                            </td>
                            <td className="p-3 text-right">{d.viewCount}</td>
                            <td className="p-3 text-right">{d.likeCount}</td>
                            <td className="p-3 text-muted-foreground">
                              {new Date(d.createdAt).toLocaleDateString()}
                            </td>
                            <td className="p-3 text-center">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                                onClick={() => deleteDesign(d.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                        {gallery?.designs?.length === 0 && (
                          <tr>
                            <td colSpan={7} className="p-8 text-center text-muted-foreground">
                              No published designs
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Page {galleryPage} of {gallery?.totalPages || 1}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={galleryPage <= 1} onClick={() => setGalleryPage(galleryPage - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" disabled={galleryPage >= (gallery?.totalPages || 1)} onClick={() => setGalleryPage(galleryPage + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="categories" className="mt-4">
          <div className="flex items-center gap-3 mb-4">
            <input
              className="border rounded px-3 py-2 text-sm bg-background w-64"
              placeholder="Filter categories..."
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            />
            <p className="text-xs text-muted-foreground flex-1">
              Hidden categories are removed from the API. Free categories are visible to free-tier users.
              First 3 per branch are free by default (null = default).
            </p>
          </div>
          {loading.categories ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3 font-medium">Category</th>
                        <th className="text-left p-3 font-medium">Branch</th>
                        <th className="text-center p-3 font-medium">Visible</th>
                        <th className="text-center p-3 font-medium">Free Tier</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categoryConfigs
                        .filter((c) =>
                          !categoryFilter ||
                          c.name.toLowerCase().includes(categoryFilter.toLowerCase()) ||
                          c.slug.toLowerCase().includes(categoryFilter.toLowerCase()) ||
                          c.branch.toLowerCase().includes(categoryFilter.toLowerCase())
                        )
                        .map((c) => (
                          <tr key={c.slug} className={`border-b hover:bg-muted/30 ${c.isHidden ? 'opacity-50' : ''}`}>
                            <td className="p-3">
                              <div className="font-medium">{c.name}</div>
                              <div className="text-xs text-muted-foreground">{c.slug}</div>
                            </td>
                            <td className="p-3">
                              <Badge variant="outline">{c.branch}</Badge>
                            </td>
                            <td className="p-3 text-center">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleCategoryConfig(c.slug, 'isHidden', !c.isHidden)}
                              >
                                {c.isHidden ? (
                                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                                ) : (
                                  <Eye className="h-4 w-4 text-green-600" />
                                )}
                              </Button>
                            </td>
                            <td className="p-3 text-center">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  // Cycle: null (default) → true (free) → false (premium) → null
                                  const next = c.isFree === null ? true : c.isFree === true ? false : null;
                                  toggleCategoryConfig(c.slug, 'isFree', next);
                                }}
                                className="gap-1.5"
                              >
                                {c.isFree === null ? (
                                  <Badge variant="secondary">Default</Badge>
                                ) : c.isFree ? (
                                  <Badge className="bg-green-100 text-green-800"><Unlock className="h-3 w-3 mr-1" />Free</Badge>
                                ) : (
                                  <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-300"><Lock className="h-3 w-3 mr-1" />Premium</Badge>
                                )}
                              </Button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!confirmAction} onOpenChange={(open) => { if (!open) setConfirmAction(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmAction?.title}</AlertDialogTitle>
            <AlertDialogDescription>{confirmAction?.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => confirmAction?.onConfirm()}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
