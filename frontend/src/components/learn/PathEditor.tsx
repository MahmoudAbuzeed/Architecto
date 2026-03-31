import { useRef } from 'react';
import { GripVertical } from 'lucide-react';
import { LevelBadge } from './LevelBadge';
import type { LearningTopic } from '@/types';

interface PathEditorProps {
  topics: LearningTopic[];
  onReorder: (topics: LearningTopic[]) => void;
}

export function PathEditor({ topics, onReorder }: PathEditorProps) {
  const dragIndex = useRef<number | null>(null);

  const handleDragStart = (index: number) => {
    dragIndex.current = index;
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragIndex.current === null || dragIndex.current === index) return;
    const reordered = [...topics];
    const [moved] = reordered.splice(dragIndex.current, 1);
    reordered.splice(index, 0, moved);
    dragIndex.current = index;
    onReorder(reordered);
  };

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <GripVertical className="h-5 w-5 text-muted-foreground" />
        <h2 className="text-lg font-semibold">Reorder Your Learning Path</h2>
        <span className="text-xs text-muted-foreground ml-2">Drag topics to customize your order</span>
      </div>
      <div className="flex flex-col gap-1.5">
        {topics.map((topic, index) => (
          <div
            key={topic.slug}
            draggable
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            className="flex items-center gap-3 p-3 rounded-xl border border-border/40 bg-card/60 hover:shadow-sm cursor-grab active:cursor-grabbing transition-shadow backdrop-blur-sm"
          >
            <GripVertical className="h-4 w-4 text-muted-foreground/40 shrink-0" />
            <span className="text-xs w-6 text-center text-muted-foreground font-mono tabular-nums">{index + 1}</span>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{topic.title}</p>
              <p className="text-[11px] text-muted-foreground truncate">{topic.description}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <LevelBadge level={topic.level} size="sm" />
              <span className="text-[11px] text-muted-foreground tabular-nums">{topic.estimatedMinutes}m</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
