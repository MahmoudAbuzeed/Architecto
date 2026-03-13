import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { whiteboardService } from '@/services/whiteboard.service';
import type { Whiteboard } from '@/services/whiteboard.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, Layout } from 'lucide-react';

interface WhiteboardListProps {
  teamId: string;
}

export function WhiteboardList({ teamId }: WhiteboardListProps) {
  const [whiteboards, setWhiteboards] = useState<Whiteboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    whiteboardService.list(teamId).then(setWhiteboards).finally(() => setLoading(false));
  }, [teamId]);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const wb = await whiteboardService.create(teamId, newTitle.trim());
      setShowCreate(false);
      setNewTitle('');
      navigate(`/teams/${teamId}/whiteboard/${wb.id}`);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    await whiteboardService.delete(id);
    setWhiteboards((prev) => prev.filter((wb) => wb.id !== id));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Whiteboards</h3>
        <Button onClick={() => setShowCreate(true)} size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          New Whiteboard
        </Button>
      </div>

      {whiteboards.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Layout className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No whiteboards yet. Create one to start collaborating!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {whiteboards.map((wb) => (
            <Card
              key={wb.id}
              className="cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => navigate(`/teams/${teamId}/whiteboard/${wb.id}`)}
            >
              <CardContent className="pt-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Pencil className="h-4 w-4 text-muted-foreground" />
                    <h4 className="font-medium truncate">{wb.title}</h4>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(wb.id);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Updated {new Date(wb.updatedAt).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Whiteboard Dialog */}
      <Dialog open={showCreate} onOpenChange={(open) => { setShowCreate(open); if (!open) setNewTitle(''); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Whiteboard</DialogTitle>
          </DialogHeader>
          <div>
            <Input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. System Architecture Draft"
              onKeyDown={(e) => { if (e.key === 'Enter') handleCreate(); }}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreate(false); setNewTitle(''); }}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={!newTitle.trim() || creating}>
              {creating ? 'Creating...' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
