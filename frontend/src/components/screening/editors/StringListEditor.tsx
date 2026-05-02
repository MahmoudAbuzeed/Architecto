import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';

interface Props {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  addLabel?: string;
  multiline?: boolean;
}

export function StringListEditor({
  values, onChange, placeholder, addLabel = 'Add item', multiline = false,
}: Props) {
  const update = (i: number, v: string) => {
    const next = values.slice();
    next[i] = v;
    onChange(next);
  };
  const remove = (i: number) => onChange(values.filter((_, idx) => idx !== i));
  const add = () => onChange([...values, '']);

  return (
    <div className="space-y-1.5">
      {values.length === 0 && (
        <p className="text-[11px] italic text-muted-foreground">No items yet.</p>
      )}
      {values.map((v, i) => (
        <div key={i} className="flex items-start gap-1.5">
          {multiline ? (
            <textarea
              value={v}
              onChange={(e) => update(i, e.target.value)}
              placeholder={placeholder}
              rows={2}
              className="flex-1 rounded-md border border-input bg-background px-2 py-1 text-[11px] resize-y focus:outline-none focus:ring-1 focus:ring-ring"
            />
          ) : (
            <Input
              value={v}
              onChange={(e) => update(i, e.target.value)}
              placeholder={placeholder}
              className="h-7 text-[11px] flex-1"
            />
          )}
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
            onClick={() => remove(i)}
            aria-label="Remove item"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      ))}
      <Button type="button" size="sm" variant="outline" className="h-7 text-[11px]" onClick={add}>
        <Plus className="h-3 w-3 mr-1" /> {addLabel}
      </Button>
    </div>
  );
}
