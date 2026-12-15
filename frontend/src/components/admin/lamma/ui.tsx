import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusChip, type ChipTone } from '@/components/admin/primitives';
import type { QuizStatus, QuizSource } from '@/types/lamma';
import type { CursorList } from './useCursorList';
import { quizStatusLabel } from './format';

const STATUS_TONE: Record<QuizStatus, ChipTone> = {
  DRAFT: 'neutral',
  REVIEW: 'amber',
  LAB: 'blue',
  CURATOR_PICK: 'purple',
  EDITOR_PICK: 'purple',
  FEATURED: 'green',
  UNLISTED: 'orange',
  REMOVED: 'red',
  PRIVATE: 'neutral',
};

export function QuizStatusChip({ status }: { status: QuizStatus }) {
  return (
    <StatusChip tone={STATUS_TONE[status] ?? 'neutral'} className="normal-case">
      {quizStatusLabel(status)}
    </StatusChip>
  );
}

const SOURCE_LABEL: Record<QuizSource, string> = {
  house: 'من لمّة',
  catalog: 'Catalogue',
  community: 'Player',
  ai: 'AI pack',
};

export function SourceChip({ source }: { source: QuizSource }) {
  const tone: ChipTone =
    source === 'house' ? 'green' : source === 'catalog' ? 'blue' : source === 'ai' ? 'pink' : 'neutral';
  return (
    <StatusChip tone={tone} className="normal-case">
      {SOURCE_LABEL[source] ?? source}
    </StatusChip>
  );
}

/** Marks a pack only a plan with premium packs can play. */
export function PremiumChip() {
  return (
    <StatusChip tone="amber" className="normal-case">
      Premium
    </StatusChip>
  );
}

/** A name that links to the Lamma user page. */
export function UserLink({
  user,
}: {
  user: { id: string; name: string; username?: string | null } | null | undefined;
}) {
  if (!user) return <span className="text-muted-foreground">—</span>;
  return (
    <Link
      to={`/admin/lamma/users/${encodeURIComponent(user.id)}`}
      className="hover:underline"
      onClick={(e) => e.stopPropagation()}
    >
      <bdi>{user.name}</bdi>
      {user.username && <span className="text-muted-foreground"> @{user.username}</span>}
    </Link>
  );
}

/** "Load more" under a cursor list, or why there is nothing. */
export function ListFooter<T extends { id: string }>({
  list,
  empty = 'Nothing here.',
}: {
  list: CursorList<T>;
  empty?: string;
}) {
  if (list.error && list.items.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground space-y-2">
        <div>Could not load this list.</div>
        <Button size="sm" variant="outline" onClick={list.reload}>
          Try again
        </Button>
      </div>
    );
  }
  if (list.isLoading) {
    return (
      <div className="flex justify-center py-6">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (list.items.length === 0) {
    return <div className="py-10 text-center text-sm text-muted-foreground">{empty}</div>;
  }
  if (!list.hasMore) return null;
  return (
    <div className="flex justify-center py-4">
      <Button size="sm" variant="outline" onClick={list.loadMore}>
        Load more
      </Button>
    </div>
  );
}

export function Spinner() {
  return (
    <div className="flex justify-center py-16">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
    </div>
  );
}
