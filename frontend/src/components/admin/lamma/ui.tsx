import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusChip, type ChipTone } from '@/components/admin/primitives';
import type { QuizStatus, QuizSource } from '@/types/lamma';
import type { PagedList } from './usePagedList';
import { pageCountOf, pagerSlots } from './pager';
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

/**
 * The pager under a paged list, or why there is nothing to show. `card`
 * closes the card around a table; `stack` follows a stack of cards.
 */
export function ListFooter<T extends { id: string }>({
  list,
  empty = 'Nothing here.',
  placement = 'card',
}: {
  list: PagedList<T>;
  empty?: string;
  placement?: 'card' | 'stack';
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
  if (list.items.length === 0) {
    if (list.isLoading) {
      return (
        <div className="flex justify-center py-6">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      );
    }
    return <div className="py-10 text-center text-sm text-muted-foreground">{empty}</div>;
  }
  return (
    <div className={placement === 'card' ? 'border-t border-border px-4 py-2.5' : 'pt-1'}>
      {list.error && (
        <div className="pb-2 text-sm text-muted-foreground">
          Could not load page {list.page + 1}.{' '}
          <button type="button" className="underline" onClick={list.reload}>
            Try again
          </button>
        </div>
      )}
      <Pager
        page={list.page}
        pageSize={list.pageSize}
        total={list.total}
        shown={list.items.length}
        isLoading={list.isLoading}
        onPage={list.setPage}
      />
    </div>
  );
}

/**
 * "31–60 of 1,234" and the page buttons (pages from 0). Going to another page
 * brings the top of the list back into view when it has scrolled away: the
 * list is the pager's grandparent (the card that `ListFooter` closes).
 */
export function Pager({
  page,
  pageSize,
  total,
  shown,
  isLoading = false,
  onPage,
}: {
  page: number;
  pageSize: number;
  total: number;
  /** Rows on this page, when fewer than a full one (the last page, or rows just acted on). */
  shown?: number;
  isLoading?: boolean;
  onPage: (page: number) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const pageCount = pageCountOf(total, pageSize);
  const from = total ? page * pageSize + 1 : 0;
  const to = Math.min(total, page * pageSize + (shown ?? pageSize));
  const go = (next: number) => {
    if (next < 0 || next >= pageCount || next === page) return;
    onPage(next);
    const list = root.current?.parentElement?.parentElement;
    if (list && list.getBoundingClientRect().top < 0) list.scrollIntoView?.({ block: 'start' });
  };
  return (
    <div ref={root} className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
        <span>
          {from.toLocaleString()}–{to.toLocaleString()} of {total.toLocaleString()}
        </span>
        {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-label="Loading" />}
      </div>
      {pageCount > 1 && (
        <nav className="flex items-center gap-1" aria-label="Pages">
          <Button
            variant="outline"
            size="sm"
            className="h-7 w-7 p-0"
            disabled={page === 0}
            onClick={() => go(page - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          {pagerSlots(page, pageCount).map((slot, i) =>
            slot === 'gap' ? (
              <span key={`gap-${i}`} className="px-1 text-xs text-muted-foreground">
                …
              </span>
            ) : (
              <Button
                key={slot}
                variant={slot === page ? 'default' : 'outline'}
                size="sm"
                className="h-7 min-w-7 px-2 text-xs tabular-nums"
                aria-current={slot === page ? 'page' : undefined}
                onClick={() => go(slot)}
              >
                {(slot + 1).toLocaleString()}
              </Button>
            ),
          )}
          <Button
            variant="outline"
            size="sm"
            className="h-7 w-7 p-0"
            disabled={page >= pageCount - 1}
            onClick={() => go(page + 1)}
            aria-label="Next page"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </nav>
      )}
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
