import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { adminService } from '@/services/admin.service';
import { Loader2, Star, Eye, EyeOff, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';

export function AdminContentPage() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any>(null);
  const [galleryPage, setGalleryPage] = useState(1);
  const [loading, setLoading] = useState({ templates: true, questions: true, gallery: true });

  useEffect(() => {
    adminService.getTemplates().then(setTemplates).finally(() =>
      setLoading((l) => ({ ...l, templates: false })),
    );
    adminService.getQuestions().then(setQuestions).finally(() =>
      setLoading((l) => ({ ...l, questions: false })),
    );
  }, []);

  useEffect(() => {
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

  const deleteDesign = async (id: string) => {
    if (!confirm('Remove this published design?')) return;
    await adminService.deleteGalleryDesign(id);
    setGallery((prev: any) => ({
      ...prev,
      designs: prev.designs.filter((d: any) => d.id !== id),
      total: prev.total - 1,
    }));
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
          <TabsTrigger value="gallery">Gallery ({gallery?.total || 0})</TabsTrigger>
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
                        {gallery?.designs?.map((d: any) => (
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
      </Tabs>
    </div>
  );
}
