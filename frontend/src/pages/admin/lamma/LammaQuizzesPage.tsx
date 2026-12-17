import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FilterBar, FilterPills, PageHeader } from '@/components/admin/primitives';
import { lammaQuizService, type QuizListQuery } from '@/services/lamma/quiz.service';
import {
  QUIZ_FORMATS,
  QUIZ_STATUSES,
  type QuizFormat,
  type QuizRow,
  type QuizSource,
  type QuizStatus,
} from '@/types/lamma';
import { useCursorList } from '@/components/admin/lamma/useCursorList';
import { ListFooter, PremiumChip, QuizStatusChip, SourceChip, UserLink } from '@/components/admin/lamma/ui';
import { coverUrl, fmtDate, formatLabel, quizStatusLabel } from '@/components/admin/lamma/format';
import { lammaKey } from '@/services/lamma/client';

type SourceFilter = '' | QuizSource;

/**
 * Every Lamma quiz, any status: the catalogue, players' packs, AI packs and the admins' own.
 * With `premiumOnly`, the premium packs alone, under a page of their own.
 */
export default function LammaQuizzesPage({ premiumOnly = false }: { premiumOnly?: boolean }) {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const status = (params.get('status') ?? '') as '' | QuizStatus;
  const format = (params.get('format') ?? '') as '' | QuizFormat;
  const source = (params.get('source') ?? '') as SourceFilter;
  const premium = premiumOnly ? 'true' : ((params.get('premium') ?? '') as '' | 'true' | 'false');
  const sort = (params.get('sort') ?? 'updated') as NonNullable<QuizListQuery['sort']>;
  const [search, setSearch] = useState(params.get('q') ?? '');
  const q = params.get('q') ?? '';

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  useEffect(() => {
    const t = setTimeout(() => {
      if (search.trim() !== q) set('q', search.trim());
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const list = useCursorList<QuizRow>(
    (cursor, signal) =>
      lammaQuizService.list(
        {
          status: status ? [status] : undefined,
          format: format ? [format] : undefined,
          source: source || undefined,
          premium: premium ? premium === 'true' : undefined,
          q: q || undefined,
          sort,
          cursor,
        },
        signal,
      ),
    [status, format, source, premium, q, sort],
    { cacheKey: lammaKey('quizzes', status, format, source, premium, q, sort) },
  );

  const select = 'h-9 rounded-md border border-input bg-background px-2 text-sm';

  return (
    <div className="space-y-6">
      {premiumOnly ? (
        <PageHeader
          eyebrow="Lamma"
          title="Premium Packs"
          description="Played only with a plan that opens premium packs; every player sees them listed, with a lock. Open a pack to make it premium or open it to everyone."
        />
      ) : (
        <PageHeader
          eyebrow="Lamma"
          title="Quizzes"
          description="Every quiz in Lamma. Packs you make here are published as «لمّة»."
          actions={
            <Button asChild>
              <Link to="/admin/lamma/quizzes/new">
                <Plus className="h-4 w-4" /> New pack
              </Link>
            </Button>
          }
        />
      )}
      <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder="Search titles">
        <select className={select} value={status} onChange={(e) => set('status', e.target.value)} aria-label="Status">
          <option value="">Any status</option>
          {QUIZ_STATUSES.map((s) => (
            <option key={s} value={s}>
              {quizStatusLabel(s)}
            </option>
          ))}
        </select>
        <select className={select} value={format} onChange={(e) => set('format', e.target.value)} aria-label="Format">
          <option value="">Any format</option>
          {QUIZ_FORMATS.map((f) => (
            <option key={f} value={f}>
              {formatLabel(f)}
            </option>
          ))}
        </select>
        {!premiumOnly && (
          <select
            className={select}
            value={premium}
            onChange={(e) => set('premium', e.target.value)}
            aria-label="Premium"
          >
            <option value="">Premium or not</option>
            <option value="true">Premium only</option>
            <option value="false">Not premium</option>
          </select>
        )}
        <select className={select} value={sort} onChange={(e) => set('sort', e.target.value)} aria-label="Sort">
          <option value="updated">Recently changed</option>
          <option value="new">Newest</option>
          <option value="plays">Most played</option>
        </select>
      </FilterBar>
      <FilterPills<SourceFilter>
        value={source}
        onChange={(v) => set('source', v)}
        options={[
          { value: '', label: 'All' },
          { value: 'house', label: 'Made by admins' },
          { value: 'catalog', label: 'Catalogue' },
          { value: 'community', label: 'Players' },
          { value: 'ai', label: 'AI packs' },
        ]}
      />
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="text-start font-medium px-4 py-2">Quiz</th>
                <th className="text-start font-medium px-4 py-2">Status</th>
                <th className="text-start font-medium px-4 py-2">Author</th>
                <th className="text-end font-medium px-4 py-2">Items</th>
                <th className="text-end font-medium px-4 py-2">Plays</th>
                <th className="text-start font-medium px-4 py-2">Changed</th>
              </tr>
            </thead>
            <tbody>
              {list.items.map((quiz) => (
                <tr
                  key={quiz.id}
                  className="border-t border-border hover:bg-muted/40 cursor-pointer"
                  onClick={() => navigate(`/admin/lamma/quizzes/${encodeURIComponent(quiz.id)}`)}
                >
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-3">
                      {quiz.coverMediaId ? (
                        <img src={coverUrl(quiz.coverMediaId)} alt="" className="h-9 w-9 rounded object-cover border border-border" />
                      ) : (
                        <div className="h-9 w-9 rounded bg-muted" />
                      )}
                      <div className="min-w-0">
                        <div className="font-medium truncate max-w-xs" dir="auto">
                          {quiz.title}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatLabel(quiz.format)} · {quiz.lang}
                          {quiz.catalogSlug && ` · ${quiz.catalogSlug}`}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex flex-wrap gap-1">
                      <QuizStatusChip status={quiz.status} />
                      <SourceChip source={quiz.source} />
                      {quiz.isPremium && <PremiumChip />}
                    </div>
                  </td>
                  <td className="px-4 py-2">
                    <UserLink user={quiz.author} />
                  </td>
                  <td className="px-4 py-2 text-end tabular-nums">{quiz.itemCount}</td>
                  <td className="px-4 py-2 text-end tabular-nums">{quiz.plays.toLocaleString()}</td>
                  <td className="px-4 py-2 text-muted-foreground whitespace-nowrap">{fmtDate(quiz.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ListFooter
          list={list}
          empty={
            premiumOnly && !status && !format && !source && !q
              ? 'No pack is premium yet. Open a pack and choose “Make premium…”.'
              : 'No quiz matches these filters.'
          }
        />
      </Card>
    </div>
  );
}
