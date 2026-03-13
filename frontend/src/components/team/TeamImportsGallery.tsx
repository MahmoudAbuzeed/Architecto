import { useState, useEffect, useRef, useCallback } from 'react';
import { teamImportService } from '@/services/team-import.service';
import type { TeamImport } from '@/services/team-import.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Image, Sparkles, Loader2, X, Upload, ZoomIn, ZoomOut, RotateCcw, ArrowLeft } from 'lucide-react';

interface TeamImportsGalleryProps {
  teamId: string;
}

const SOURCE_TYPES = [
  { value: 'miro', label: 'Miro' },
  { value: 'lucidchart', label: 'Lucidchart' },
  { value: 'drawio', label: 'Draw.io' },
  { value: 'excalidraw', label: 'Excalidraw' },
  { value: 'screenshot', label: 'Screenshot' },
  { value: 'other', label: 'Other' },
];

export function TeamImportsGallery({ teamId }: TeamImportsGalleryProps) {
  const [imports, setImports] = useState<TeamImport[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [selectedImport, setSelectedImport] = useState<TeamImport | null>(null);

  // Zoom state for detail view
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ x: 0, y: 0 });

  // Upload form state
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sourceType, setSourceType] = useState('screenshot');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    teamImportService.list(teamId).then(setImports).finally(() => setLoading(false));
  }, [teamId]);

  const resetForm = () => {
    setFile(null);
    setTitle('');
    setDescription('');
    setSourceType('screenshot');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const resetZoom = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const openDetail = (item: TeamImport) => {
    setSelectedImport(item);
    resetZoom();
  };

  const closeDetail = () => {
    setSelectedImport(null);
    resetZoom();
  };

  const handleUpload = async () => {
    if (!file || !title.trim()) return;
    setUploading(true);
    try {
      const imported = await teamImportService.uploadAndCreate(
        teamId,
        file,
        title.trim(),
        description.trim() || undefined,
        sourceType,
      );
      setImports((prev) => [imported, ...prev]);
      setShowUpload(false);
      resetForm();
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (importId: string) => {
    await teamImportService.delete(teamId, importId);
    setImports((prev) => prev.filter((i) => i.id !== importId));
    if (selectedImport?.id === importId) closeDetail();
  };

  const handleAnalyze = async (importId: string) => {
    setAnalyzingId(importId);
    try {
      const { analysis } = await teamImportService.analyze(teamId, importId);
      setImports((prev) =>
        prev.map((i) => (i.id === importId ? { ...i, aiAnalysis: analysis } : i)),
      );
      if (selectedImport?.id === importId) {
        setSelectedImport((prev) => prev ? { ...prev, aiAnalysis: analysis } : prev);
      }
    } finally {
      setAnalyzingId(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      if (!title) setTitle(f.name.replace(/\.[^.]+$/, ''));
    }
  };

  const zoomContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = zoomContainerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setZoom((prev) => Math.min(5, Math.max(0.25, prev - e.deltaY * 0.001)));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [selectedImport]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsPanning(true);
    panStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  }, [pan]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning) return;
    setPan({
      x: e.clientX - panStart.current.x,
      y: e.clientY - panStart.current.y,
    });
  }, [isPanning]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  // ── Detail View ──────────────────────────────────────────────
  if (selectedImport) {
    return (
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={closeDetail}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold truncate">{selectedImport.title}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="secondary" className="text-xs">
                {SOURCE_TYPES.find((s) => s.value === selectedImport.sourceType)?.label || selectedImport.sourceType}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {new Date(selectedImport.createdAt).toLocaleDateString()}
              </span>
              {selectedImport.description && (
                <span className="text-xs text-muted-foreground">— {selectedImport.description}</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              disabled={analyzingId === selectedImport.id}
              onClick={() => handleAnalyze(selectedImport.id)}
            >
              {analyzingId === selectedImport.id ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {selectedImport.aiAnalysis ? 'Re-analyze' : 'Analyze'}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive"
              onClick={() => handleDelete(selectedImport.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Image viewer with zoom */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 justify-between">
              <span className="text-sm text-muted-foreground">Diagram</span>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setZoom((z) => Math.min(5, z + 0.25))}>
                  <ZoomIn className="h-3.5 w-3.5" />
                </Button>
                <span className="text-xs text-muted-foreground w-12 text-center">{Math.round(zoom * 100)}%</span>
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setZoom((z) => Math.max(0.25, z - 0.25))}>
                  <ZoomOut className="h-3.5 w-3.5" />
                </Button>
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={resetZoom}>
                  <RotateCcw className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <div
              className="relative border rounded-lg overflow-hidden bg-muted/30 cursor-grab active:cursor-grabbing"
              style={{ height: '500px' }}
              ref={zoomContainerRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              <img
                src={selectedImport.imageUrl}
                alt={selectedImport.title}
                className="absolute select-none"
                draggable={false}
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: '0 0',
                  maxWidth: 'none',
                }}
              />
            </div>
          </div>

          {/* Analysis panel */}
          <div className="space-y-2">
            <span className="text-sm text-muted-foreground">AI Analysis</span>
            {selectedImport.aiAnalysis ? (
              <div className="border rounded-lg p-4 h-[500px] overflow-y-auto">
                <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                  {selectedImport.aiAnalysis}
                </div>
              </div>
            ) : (
              <div className="border rounded-lg p-4 h-[500px] flex flex-col items-center justify-center text-muted-foreground">
                <Sparkles className="h-8 w-8 mb-3 opacity-50" />
                <p className="text-sm mb-3">No analysis yet</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  disabled={analyzingId === selectedImport.id}
                  onClick={() => handleAnalyze(selectedImport.id)}
                >
                  {analyzingId === selectedImport.id ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      Analyze Diagram
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Gallery View ──────────────────────────────────────────────
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Imported Diagrams</h3>
        <Button onClick={() => setShowUpload(true)} size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Import Diagram
        </Button>
      </div>

      {imports.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Image className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No imported diagrams yet. Import screenshots from Miro, Lucidchart, or other tools!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {imports.map((item) => (
            <Card
              key={item.id}
              className="overflow-hidden cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => openDetail(item)}
            >
              <div className="aspect-video bg-muted relative">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2">
                  <Badge variant="secondary" className="text-xs">
                    {SOURCE_TYPES.find((s) => s.value === item.sourceType)?.label || item.sourceType}
                  </Badge>
                </div>
                {item.aiAnalysis && (
                  <div className="absolute bottom-2 left-2">
                    <Badge className="text-xs gap-1 bg-primary/90">
                      <Sparkles className="h-2.5 w-2.5" /> Analyzed
                    </Badge>
                  </div>
                )}
              </div>
              <CardContent className="pt-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="font-medium truncate">{item.title}</h4>
                    {item.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(item.createdAt).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Upload Dialog */}
      <Dialog open={showUpload} onOpenChange={(open) => { setShowUpload(open); if (!open) resetForm(); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import Diagram</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Image</Label>
              <div
                className="mt-1 border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                {file ? (
                  <div className="flex items-center justify-center gap-2">
                    <Image className="h-4 w-4" />
                    <span className="text-sm truncate">{file.name}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5"
                      onClick={(e) => { e.stopPropagation(); setFile(null); }}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="text-muted-foreground">
                    <Upload className="h-6 w-6 mx-auto mb-1" />
                    <p className="text-sm">Click to select an image</p>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
            <div>
              <Label>Title</Label>
              <Input
                className="mt-1"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. System Architecture v2"
              />
            </div>
            <div>
              <Label>Description (optional)</Label>
              <Input
                className="mt-1"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of the diagram"
              />
            </div>
            <div>
              <Label>Source</Label>
              <select
                className="mt-1 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={sourceType}
                onChange={(e) => setSourceType(e.target.value)}
              >
                {SOURCE_TYPES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowUpload(false); resetForm(); }}>
              Cancel
            </Button>
            <Button onClick={handleUpload} disabled={!file || !title.trim() || uploading}>
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Uploading...
                </>
              ) : (
                'Import'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
