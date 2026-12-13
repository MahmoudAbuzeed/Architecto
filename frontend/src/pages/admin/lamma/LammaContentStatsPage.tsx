import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronRight, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChartCard, FilterBar, FilterPills, MetricCard, PageHeader, StatusChip } from '@/components/admin/primitives';
import { Spinner } from '@/components/admin/lamma/ui';
import { formatLabel, quizStatusLabel } from '@/components/admin/lamma/format';
import { CategoryChart } from '@/components/admin/lamma/stats/CategoryChart';
import { LevelBar, LevelKey, LevelLegend } from '@/components/admin/lamma/stats/LevelBar';
import { ShareList } from '@/components/admin/lamma/stats/ShareList';
import {
  answerTypeLabel,
  filterQuizzes,
  fmt,
  langLabel,
  LEVEL_COLOR_VARS,
  LEVELS,
  NO_CATEGORY,
  pct,
  placeNames,
  quizzesOf,
  QUIZ_KINDS,
  QUIZ_SORTS,
  sourceLabel,
  type QuizFilter,
  type QuizKind,
  type QuizSort,
} from '@/components/admin/lamma/stats/content-stats';
import { useAsyncData } from '@/hooks/useAsyncData';
import { cn } from '@/lib/utils';
import { lammaService } from '@/services/lamma/lamma.service';
import type { CategoryStats, ContentStats, ContentTally } from '@/types/lamma';
import { lammaKey } from '@/services/lamma/client';

const SORT_LABEL: Record<QuizSort, string> = {
  questions: 'Most questions',
  title: 'Title',
  plays: 'Most played',
  pictures: 'Most pictures',
  changes: 'Most admin changes',
};

const select = 'h-9 rounded-md border border-input bg-background px-2 text-sm max-w-[16rem]';
const th = 'font-medium px-3 py-2 whitespace-nowrap';
const td = 'px-3 py-2';

const oneOf = <T extends string>(list: readonly T[], value: string | null, fallback: T): T =>
  (list as readonly string[]).includes(value ?? '') ? (value as T) : fallback;

/** A tally's level counts as table cells. */
function LevelCells({ tally, muted }: { tally: ContentTally; muted?: boolean }) {
  return (
    <>
      <td className={cn(td, 'w-32')}>
        <LevelBar levels={tally.levels} />
      </td>
      {LEVELS.map((l) => (
        <td key={l} className={cn(td, 'text-end tabular-nums', muted && 'text-muted-foreground')}>
          {fmt(tally.levels[l])}
        </td>
      ))}
    </>
  );
}

function CategoriesTable({
  categories,
  total,
  onShowQuizzes,
}: {
  categories: CategoryStats[];
  total: number;
  onShowQuizzes: (id: string | null) => void;
}) {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const toggle = (key: string) =>
    setOpen((s) => {
      const next = new Set(s);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-xs text-muted-foreground">
          <tr>
            <th className={cn(th, 'text-start')}>Category</th>
            <th className={cn(th, 'text-end')}>Topics</th>
            <th className={cn(th, 'text-end')}>Other quizzes</th>
            <th className={cn(th, 'text-end')}>Questions</th>
            <th className={cn(th, 'text-end')}>Share</th>
            <th className={cn(th, 'text-start')}>Levels</th>
            <th className={cn(th, 'text-end')}>Easy</th>
            <th className={cn(th, 'text-end')}>Medium</th>
            <th className={cn(th, 'text-end')}>Hard</th>
            <th className={th} />
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => {
            const key = c.id ?? NO_CATEGORY;
            const expanded = open.has(key);
            const empty = c.questions === 0;
            return (
              <Fragment key={key}>
                <tr className={cn('border-t border-border', empty && 'text-muted-foreground')}>
                  <td className={td}>
                    <button
                      type="button"
                      onClick={() => toggle(key)}
                      disabled={c.subcategories.length === 0}
                      aria-expanded={expanded}
                      className="flex items-center gap-1.5 text-start disabled:cursor-default"
                    >
                      {c.subcategories.length > 0 ? (
                        expanded ? (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                        )
                      ) : (
                        <span className="w-3.5" />
                      )}
                      <span className="font-medium">{c.nameEn}</span>
                      <bdi className="text-xs text-muted-foreground">{c.nameAr}</bdi>
                    </button>
                  </td>
                  <td className={cn(td, 'text-end tabular-nums')}>{c.topics}</td>
                  <td className={cn(td, 'text-end tabular-nums')}>{c.quizzes - c.topics}</td>
                  <td className={cn(td, 'text-end tabular-nums font-semibold')}>{fmt(c.questions)}</td>
                  <td className={cn(td, 'text-end tabular-nums text-muted-foreground')}>{pct(c.questions, total)}</td>
                  <LevelCells tally={c} />
                  <td className={cn(td, 'text-end')}>
                    {c.quizzes > 0 && (
                      <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => onShowQuizzes(c.id)}>
                        Its quizzes
                      </Button>
                    )}
                  </td>
                </tr>
                {expanded &&
                  c.subcategories.map((s) => (
                    <tr
                      key={`${key}/${s.id ?? NO_CATEGORY}`}
                      className={cn('border-t border-border/50 bg-muted/20', s.questions === 0 && 'text-muted-foreground')}
                    >
                      <td className={cn(td, 'ps-10')}>
                        {s.nameEn} <bdi className="text-xs text-muted-foreground">{s.nameAr}</bdi>
                      </td>
                      <td className={cn(td, 'text-end tabular-nums')}>{s.topics}</td>
                      <td className={cn(td, 'text-end tabular-nums')}>{s.quizzes - s.topics}</td>
                      <td className={cn(td, 'text-end tabular-nums')}>{fmt(s.questions)}</td>
                      <td className={cn(td, 'text-end tabular-nums text-muted-foreground')}>{pct(s.questions, total)}</td>
                      <LevelCells tally={s} muted />
                      <td className={td} />
                    </tr>
                  ))}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function QuizzesTable({ stats, filter }: { stats: ContentStats['catalog']; filter: QuizFilter }) {
  const rows = useMemo(() => filterQuizzes(stats.byQuiz, filter), [stats.byQuiz, filter]);
  const place = useMemo(() => placeNames(stats.byCategory), [stats.byCategory]);
  const shown = rows.reduce((n, r) => n + r.questions, 0);
  return (
    <>
      <div className="px-4 py-2 text-xs text-muted-foreground border-t border-border">
        {rows.length} of {stats.byQuiz.length} catalogue quizzes · {fmt(shown)} questions
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className={cn(th, 'text-start')}>Quiz</th>
              <th className={cn(th, 'text-start')}>Category</th>
              <th className={cn(th, 'text-end')}>Questions</th>
              <th className={cn(th, 'text-start')}>Levels</th>
              <th className={cn(th, 'text-end')}>Easy</th>
              <th className={cn(th, 'text-end')}>Medium</th>
              <th className={cn(th, 'text-end')}>Hard</th>
              <th className={cn(th, 'text-end')}>Pictures</th>
              <th className={cn(th, 'text-end')} title="Rewritten · removed by an admin">
                Admin changes
              </th>
              <th className={cn(th, 'text-end')}>Plays</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                  No catalogue quiz matches.
                </td>
              </tr>
            )}
            {rows.map((q) => (
              <tr key={q.id} className="border-t border-border hover:bg-muted/40">
                <td className={cn(td, 'min-w-[14rem]')}>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/admin/lamma/quizzes/${encodeURIComponent(q.id)}`}
                      className="font-medium hover:underline truncate max-w-xs"
                      dir="auto"
                    >
                      {q.title}
                    </Link>
                    <StatusChip tone={q.topic ? 'blue' : 'neutral'} className="normal-case shrink-0">
                      {q.topic ? `Topic · ${q.drawCount} a round` : 'Quiz'}
                    </StatusChip>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {q.slug} · {formatLabel(q.format)} · {langLabel(q.lang)} · {quizStatusLabel(q.status)}
                  </div>
                </td>
                <td className={cn(td, 'text-muted-foreground whitespace-nowrap')}>{place(q)}</td>
                <td className={cn(td, 'text-end tabular-nums font-semibold')}>
                  <Link
                    to={`/admin/lamma/questions?quizId=${encodeURIComponent(q.id)}`}
                    className="hover:underline"
                    title="See its questions"
                  >
                    {fmt(q.questions)}
                  </Link>
                </td>
                <LevelCells tally={{ ...q, quizzes: 1, topics: q.topic ? 1 : 0 }} />
                <td className={cn(td, 'text-end tabular-nums', !q.pictures && 'text-muted-foreground')}>
                  {fmt(q.pictures)}
                </td>
                <td className={cn(td, 'text-end tabular-nums whitespace-nowrap')}>
                  {q.edited + q.removed === 0 ? (
                    <span className="text-muted-foreground">—</span>
                  ) : (
                    <Link
                      to={`/admin/lamma/questions?quizId=${encodeURIComponent(q.id)}&state=${q.edited ? 'edited' : 'removed'}`}
                      className="hover:underline"
                    >
                      {q.edited} · {q.removed}
                    </Link>
                  )}
                </td>
                <td className={cn(td, 'text-end tabular-nums')}>{fmt(q.plays)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/**
 * How much content Lamma holds and how it divides: the catalogue's questions
 * by category, topic, level, language, format and answer type, and the
 * published quizzes outside it. Counted live from what players get.
 */
export default function LammaContentStatsPage() {
  const stats = useAsyncData((s) => lammaService.contentStats(s), [], { cacheKey: lammaKey('content-stats') });
  const [params, setParams] = useSearchParams();
  const tableRef = useRef<HTMLDivElement>(null);

  const filter: QuizFilter = useMemo(
    () => ({
      kind: oneOf(QUIZ_KINDS, params.get('kind'), 'all'),
      category: params.get('category') || null,
      q: params.get('q') ?? '',
      sort: oneOf(QUIZ_SORTS, params.get('sort'), 'questions'),
    }),
    [params],
  );
  const [search, setSearch] = useState(filter.q);

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true });
  };

  useEffect(() => {
    const t = setTimeout(() => {
      if (search.trim() !== filter.q) set({ q: search.trim() || null });
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const showQuizzes = (id: string | null) => {
    set({ category: id ?? NO_CATEGORY });
    tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const s = stats.data;
  const c = s?.catalog;
  const o = s?.outsideCatalog;
  return (
    <div className={cn('space-y-6', LEVEL_COLOR_VARS)}>
      <PageHeader
        eyebrow="Lamma"
        title="Content statistics"
        description="How many questions players get and how they divide: by category, topic, level, language and kind. Counted live from the published quizzes, with the admins' changes."
        actions={
          <Button variant="outline" size="sm" onClick={() => void stats.refetch()} disabled={stats.isLoading}>
            <RefreshCw className={cn('h-3.5 w-3.5', stats.isLoading && 'animate-spin')} /> Refresh
          </Button>
        }
      />

      {!s && stats.isLoading && <Spinner />}
      {stats.error && !s && (
        <Card className="p-6 text-sm text-muted-foreground">
          Lamma did not answer. Check that its backend is running and allows this site (CORS).
        </Card>
      )}

      {c && o && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
            <MetricCard label="Questions in the catalogue" value={c.questions} caption={`in ${quizzesOf(c.quizzes)}`} highlight />
            <MetricCard
              label="Topics (question banks)"
              value={c.topicBanks.quizzes}
              caption={`${fmt(c.topicBanks.questions)} questions · ${pct(c.topicBanks.questions, c.questions)}`}
            />
            <MetricCard
              label="Other catalogue quizzes"
              value={c.fixedQuizzes.quizzes}
              caption={`${fmt(c.fixedQuizzes.questions)} questions · ${pct(c.fixedQuizzes.questions, c.questions)}`}
            />
            <MetricCard
              label="Picture questions"
              value={c.pictures}
              caption={`${pct(c.pictures, c.questions)} of the catalogue`}
            />
            <MetricCard
              label="Changed by admins"
              value={c.edited + c.removed}
              caption={`${fmt(c.edited)} rewritten · ${fmt(c.removed)} removed`}
            />
            <MetricCard
              label="Outside the catalogue"
              value={o.questions}
              caption={`questions in ${quizzesOf(o.quizzes)}`}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <ChartCard
              className="lg:col-span-2"
              eyebrow="Click a bar to list its quizzes"
              title="Questions by category"
              trailing={<LevelKey />}
              height={Math.max(240, c.byCategory.length * 30 + 40)}
            >
              <CategoryChart categories={c.byCategory} onSelect={showQuizzes} />
            </ChartCard>
            <div className="space-y-4">
              <Card className="p-5 gap-4">
                <div className="space-y-0.5">
                  <div className="text-xs text-muted-foreground">Every catalogue question</div>
                  <h3 className="text-base font-semibold tracking-tight">By level</h3>
                </div>
                <LevelBar levels={c.levels} size="lg" />
                <LevelLegend levels={c.levels} />
                <p className="text-xs text-muted-foreground">
                  A topic deals each round at the level the player picks. Expert questions count as hard.
                </p>
              </Card>
              <Card className="p-5 gap-3">
                <h3 className="text-base font-semibold tracking-tight">By language</h3>
                <ShareList
                  total={c.questions}
                  rows={c.byLanguage.map((r) => ({
                    key: r.lang,
                    label: langLabel(r.lang),
                    value: r.questions,
                    caption: quizzesOf(r.quizzes),
                  }))}
                />
              </Card>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <Card className="p-5 gap-3">
              <div className="space-y-0.5">
                <div className="text-xs text-muted-foreground">How a player answers</div>
                <h3 className="text-base font-semibold tracking-tight">By answer type</h3>
              </div>
              <ShareList
                total={c.questions}
                rows={c.byAnswerType.map((r) => ({ key: r.kind, label: answerTypeLabel(r.kind), value: r.questions }))}
              />
            </Card>
            <Card className="p-5 gap-3">
              <div className="space-y-0.5">
                <div className="text-xs text-muted-foreground">The quiz's game</div>
                <h3 className="text-base font-semibold tracking-tight">By format</h3>
              </div>
              <ShareList
                total={c.questions}
                rows={c.byFormat.map((r) => ({
                  key: r.format,
                  label: formatLabel(r.format),
                  value: r.questions,
                  caption: quizzesOf(r.quizzes),
                }))}
              />
            </Card>
            <Card className="p-5 gap-3">
              <div className="space-y-0.5">
                <div className="text-xs text-muted-foreground">Published, not removed</div>
                <h3 className="text-base font-semibold tracking-tight">Outside the catalogue</h3>
              </div>
              <ShareList
                total={o.questions}
                rows={o.bySource.map((r) => ({
                  key: r.source,
                  label: sourceLabel(r.source),
                  value: r.questions,
                  caption: quizzesOf(r.quizzes),
                }))}
              />
              <div className="text-xs text-muted-foreground">
                {quizzesOf(o.aiMade.quizzes)} of these ({fmt(o.aiMade.questions)} questions) were written with AI.
              </div>
              {o.byStatus.length > 0 && (
                <ul className="space-y-1 text-sm border-t border-border pt-3">
                  {o.byStatus.map((r) => (
                    <li key={r.status} className="flex justify-between gap-3">
                      <Link
                        to={`/admin/lamma/quizzes?status=${r.status}`}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        {quizStatusLabel(r.status)}
                      </Link>
                      <span className="tabular-nums">
                        {fmt(r.quizzes)} quizzes · {fmt(r.questions)} questions
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <Card className="p-0 gap-0 overflow-hidden">
            <div className="px-5 pt-5 pb-3 space-y-0.5">
              <div className="text-xs text-muted-foreground">Open a category for its subcategories</div>
              <h3 className="text-base font-semibold tracking-tight">Categories</h3>
            </div>
            <CategoriesTable categories={c.byCategory} total={c.questions} onShowQuizzes={showQuizzes} />
          </Card>

          <Card className="p-0 gap-0 overflow-hidden scroll-mt-4" ref={tableRef}>
            <div className="px-5 pt-5 pb-3 space-y-3">
              <div className="space-y-0.5">
                <div className="text-xs text-muted-foreground">Every catalogue quiz players can get</div>
                <h3 className="text-base font-semibold tracking-tight">Topics and quizzes</h3>
              </div>
              <FilterBar search={search} onSearchChange={setSearch} searchPlaceholder="Title or slug…">
                <FilterPills<QuizKind>
                  value={filter.kind}
                  onChange={(kind) => set({ kind: kind === 'all' ? null : kind })}
                  options={[
                    { value: 'all', label: 'All' },
                    { value: 'topics', label: 'Topics' },
                    { value: 'quizzes', label: 'Other quizzes' },
                  ]}
                />
                <select
                  className={select}
                  value={filter.category ?? ''}
                  onChange={(e) => set({ category: e.target.value || null })}
                  aria-label="Category"
                >
                  <option value="">Every category</option>
                  {c.byCategory.map((cat) => (
                    <option key={cat.id ?? NO_CATEGORY} value={cat.id ?? NO_CATEGORY}>
                      {cat.nameEn} ({cat.quizzes})
                    </option>
                  ))}
                </select>
                <select
                  className={select}
                  value={filter.sort}
                  onChange={(e) => set({ sort: e.target.value === 'questions' ? null : e.target.value })}
                  aria-label="Order"
                >
                  {QUIZ_SORTS.map((sort) => (
                    <option key={sort} value={sort}>
                      {SORT_LABEL[sort]}
                    </option>
                  ))}
                </select>
              </FilterBar>
            </div>
            <QuizzesTable stats={c} filter={filter} />
          </Card>
        </>
      )}
    </div>
  );
}
