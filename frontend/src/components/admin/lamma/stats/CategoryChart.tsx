import {
  Bar,
  BarChart,
  CartesianGrid,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type RectangleProps,
} from 'recharts';
import { adminChartTheme } from '@/components/admin/primitives';
import type { CategoryStats } from '@/types/lamma';
import { fmt, LEVEL_FILL, LEVEL_LABEL, LEVELS, pct } from './content-stats';

interface Row {
  key: string;
  name: string;
  nameAr: string;
  questions: number;
  quizzes: number;
  topics: number;
  EASY: number;
  MEDIUM: number;
  HARD: number;
}

/**
 * A level's segment, 2px apart from its neighbours (a stroke of the card's
 * colour). A sliver keeps its fill instead, or a small category's bar would vanish.
 */
function Segment(props: RectangleProps) {
  const wide = (props.width ?? 0) >= 6;
  return <Rectangle {...props} stroke={wide ? 'var(--card)' : 'none'} strokeWidth={wide ? 2 : 0} />;
}

function CategoryTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: Row }> }) {
  const row = active ? payload?.[0]?.payload : undefined;
  if (!row) return null;
  return (
    <div style={adminChartTheme.tooltip.contentStyle} className="shadow-sm">
      <div className="font-medium">
        {row.name} <bdi className="text-muted-foreground">{row.nameAr}</bdi>
      </div>
      <div className="text-muted-foreground">
        {fmt(row.questions)} questions · {row.topics} topics · {row.quizzes - row.topics} quizzes
      </div>
      <ul className="mt-1.5 space-y-0.5">
        {[...LEVELS].reverse().map((l) => (
          <li key={l} className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-sm" style={{ background: LEVEL_FILL[l] }} aria-hidden />
            <span className="w-14">{LEVEL_LABEL[l]}</span>
            <span className="tabular-nums">{fmt(row[l])}</span>
            <span className="text-muted-foreground tabular-nums">{pct(row[l], row.questions)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Questions per category, largest first, each bar split by level. A bar is a
 * button: [onSelect] gets the category's id (null: filed under none).
 */
export function CategoryChart({
  categories,
  onSelect,
}: {
  categories: CategoryStats[];
  onSelect?: (id: string | null) => void;
}) {
  const rows: Row[] = [...categories]
    .sort((a, b) => b.questions - a.questions)
    .map((c) => ({
      key: c.id ?? 'none',
      name: c.nameEn,
      nameAr: c.nameAr,
      questions: c.questions,
      quizzes: c.quizzes,
      topics: c.topics,
      ...c.levels,
    }));
  const select = onSelect
    ? (data: unknown) => {
        const key = (data as { payload?: Row }).payload?.key;
        if (key) onSelect(key === 'none' ? null : key);
      }
    : undefined;
  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
      <BarChart data={rows} layout="vertical" margin={{ left: 4, right: 16 }} barCategoryGap={6}>
        <CartesianGrid {...adminChartTheme.grid} horizontal={false} vertical />
        <XAxis type="number" {...adminChartTheme.axis} tickFormatter={(v: number) => fmt(v)} allowDecimals={false} />
        <YAxis type="category" dataKey="name" {...adminChartTheme.axis} width={110} interval={0} />
        <Tooltip content={<CategoryTooltip />} cursor={{ fill: 'currentColor', fillOpacity: 0.06 }} />
        {LEVELS.map((l, i) => (
          <Bar
            key={l}
            dataKey={l}
            name={LEVEL_LABEL[l]}
            stackId="levels"
            fill={LEVEL_FILL[l]}
            shape={(p: RectangleProps) => <Segment {...p} />}
            radius={i === LEVELS.length - 1 ? [0, 4, 4, 0] : 0}
            onClick={select}
            className={onSelect ? 'cursor-pointer' : undefined}
            isAnimationActive={false}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
