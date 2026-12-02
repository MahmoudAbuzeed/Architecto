import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { lammaService } from '@/services/lamma/lamma.service';
import type { DocItem, DocOption, DocRegion, MediaRef, QuizDoc } from '@/types/lamma';
import { coverUrl } from './format';

/** A quiz document as an admin reads it: every question with its answer. */
export function QuizDocView({ doc, lang }: { doc: QuizDoc; lang: string }) {
  const media = new Map((doc.media ?? []).map((m) => [m.id, m]));
  const pool = new Map((doc.pool ?? []).map((o) => [o.id, o]));
  const buckets = new Map((doc.buckets ?? []).map((o) => [o.id, o]));
  const regions = new Map((doc.regions ?? []).map((r) => [r.id, r]));
  const used = new Set(doc.items.map((i) => i.poolOptionId).filter(Boolean));
  const decoys = (doc.pool ?? []).filter((o) => !used.has(o.id));
  const columns = (doc.columns ?? []).filter((c) => !c.hidden);
  const s = doc.settings;
  const optionView = (o: DocOption | undefined) =>
    !o ? (
      <span className="text-muted-foreground">missing option</span>
    ) : o.text ? (
      <bdi>{o.text}</bdi>
    ) : (
      <Media id={o.mediaId} media={media} />
    );

  return (
    <div className="space-y-3 text-sm" lang={lang}>
      <p className="text-xs text-muted-foreground">
        {doc.format} · {doc.items.length} items
        {s?.timeLimitSec ? ` · ${s.timeLimitSec}s` : ''}
        {s?.layout ? ` · ${s.layout}` : ''}
        {s?.allowedInputs ? ` · inputs: ${s.allowedInputs.join(', ')}` : ''}
      </p>
      {doc.image && (
        <div className="space-y-1">
          <div className="text-xs text-muted-foreground">Base picture</div>
          <Media id={doc.image.mediaId} media={media} asset />
        </div>
      )}
      {doc.mapAssetId && (
        <p className="text-xs text-muted-foreground">Map: {doc.mapAssetId}</p>
      )}
      {doc.buckets && doc.buckets.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Buckets:{' '}
          {doc.buckets.map((b, i) => (
            <span key={b.id}>
              {i > 0 && ' · '}
              {optionView(b)}
            </span>
          ))}
        </p>
      )}
      <ol className="space-y-2 list-decimal ps-6">
        {doc.items.map((item) => (
          <li key={item.id} className="rounded-md border border-border p-3 space-y-1">
            <div className="flex flex-wrap items-start gap-2" dir="auto">
              <PromptView prompt={item.prompt} media={media} />
              {item.mediaId && <Media id={item.mediaId} media={media} />}
              <span className="flex gap-1 ms-auto" dir="ltr">
                {item.group && <Pill>{item.group}</Pill>}
                {item.difficulty && <Pill>{item.difficulty}</Pill>}
                {item.extra && <Pill>bonus</Pill>}
              </span>
            </div>
            {columns.length > 0 && item.columns && (
              <div className="text-xs text-muted-foreground">
                {columns
                  .filter((c) => item.columns?.[c.key])
                  .map((c) => (
                    <span key={c.key} className="me-2">
                      {c.label}: <bdi>{item.columns?.[c.key]}</bdi>
                    </span>
                  ))}
              </div>
            )}
            <div dir="auto">
              <span className="text-muted-foreground">Answer: </span>
              <AnswerView
                item={item}
                optionView={optionView}
                pool={pool}
                buckets={buckets}
                regions={regions}
              />
            </div>
            {item.hint && (
              <div className="text-xs text-muted-foreground" dir="auto">
                Hint: <bdi>{item.hint}</bdi>
              </div>
            )}
            {item.explanation && (
              <div className="text-xs text-muted-foreground" dir="auto">
                Explanation: <bdi>{item.explanation}</bdi>
              </div>
            )}
          </li>
        ))}
      </ol>
      {doc.grid && (
        <p className="text-xs text-muted-foreground">
          Grid {doc.grid.rows} × {doc.grid.cols}, {doc.grid.clues?.across?.length ?? 0} across,{' '}
          {doc.grid.clues?.down?.length ?? 0} down
        </p>
      )}
      {decoys.length > 0 && (
        <p dir="auto">
          <span className="text-muted-foreground">Decoys in the pool: </span>
          {decoys.map((o, i) => (
            <span key={o.id}>
              {i > 0 && ' · '}
              {optionView(o)}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}

function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
      {children}
    </span>
  );
}

function PromptView({ prompt, media }: { prompt: DocItem['prompt']; media: Map<string, MediaRef> }) {
  return (
    <>
      {prompt.mediaId && <Media id={prompt.mediaId} media={media} />}
      {prompt.text ? (
        <strong className="font-semibold">{prompt.text}</strong>
      ) : (
        !prompt.mediaId && <span className="text-muted-foreground">(no prompt)</span>
      )}
      {prompt.kind === 'tts' && <span className="text-muted-foreground"> (read aloud)</span>}
    </>
  );
}

function AnswerView({
  item,
  optionView,
  pool,
  buckets,
  regions,
}: {
  item: DocItem;
  optionView: (o: DocOption | undefined) => ReactNode;
  pool: Map<string, DocOption>;
  buckets: Map<string, DocOption>;
  regions: Map<string, DocRegion>;
}) {
  const { input, answer } = item;
  const parts: ReactNode[] = [];
  if (answer) {
    parts.push(
      <span key="typed">
        <strong>
          <bdi>{answer.canonical}</bdi>
        </strong>
        {answer.display && answer.display !== answer.canonical && (
          <span className="text-muted-foreground">
            {' '}
            (shown as <bdi>{answer.display}</bdi>)
          </span>
        )}
        {answer.aliases && answer.aliases.length > 0 && (
          <span className="text-muted-foreground">
            {' '}
            also accepts:{' '}
            {answer.aliases.map((a, i) => (
              <span key={i}>
                {i > 0 && ', '}
                <bdi>{a}</bdi>
              </span>
            ))}
          </span>
        )}
      </span>,
    );
  }
  if (input.options && input.options.length > 0) {
    parts.push(
      <ul key="mcq" className="mt-1 space-y-0.5">
        {input.options.map((o) => (
          <li
            key={o.id}
            className={o.id === input.correctOptionId ? 'font-semibold text-emerald-600 dark:text-emerald-400' : undefined}
          >
            {o.id === input.correctOptionId ? '✓ ' : '· '}
            {optionView(o)}
          </li>
        ))}
      </ul>,
    );
  }
  if (input.kind === 'true_false' && input.correct !== undefined) {
    parts.push(<strong key="tf">{input.correct ? 'True' : 'False'}</strong>);
  }
  if (input.correctValue !== undefined) {
    const unit = input.range?.unit ? ` ${input.range.unit}` : '';
    const tol = input.tolerance;
    parts.push(
      <span key="slider">
        <strong>
          {input.correctValue}
          {unit}
        </strong>
        {input.range && (
          <span className="text-muted-foreground">
            {' '}
            (range {input.range.min} to {input.range.max})
          </span>
        )}
        {tol && (tol.abs !== undefined || tol.pct !== undefined) && (
          <span className="text-muted-foreground">
            {' '}
            ± {tol.abs !== undefined ? `${tol.abs}${unit}` : `${tol.pct}%`}
          </span>
        )}
      </span>,
    );
  }
  if (input.correctPoint) {
    parts.push(
      <span key="point">
        <strong>
          {input.correctPoint.lat}, {input.correctPoint.lng}
        </strong>
        {input.tolerance?.km !== undefined && (
          <span className="text-muted-foreground"> within {input.tolerance.km} km</span>
        )}
      </span>,
    );
  }
  if (input.correctEmoji) {
    parts.push(
      <span key="emoji">
        <strong>{input.correctEmoji}</strong>
        {input.emojiOptions && (
          <span className="text-muted-foreground"> of {input.emojiOptions.join(' ')}</span>
        )}
      </span>,
    );
  }
  if (item.poolOptionId) parts.push(<strong key="pool">{optionView(pool.get(item.poolOptionId))}</strong>);
  if (item.regionId) {
    const r = regions.get(item.regionId);
    parts.push(
      <strong key="region">
        <bdi>{r?.label ?? r?.svgId ?? item.regionId}</bdi>
      </strong>,
    );
  }
  if (item.orderIndex !== undefined) parts.push(<strong key="order">position {item.orderIndex + 1}</strong>);
  if (item.bucketId) parts.push(<strong key="bucket">{optionView(buckets.get(item.bucketId))}</strong>);
  if (parts.length === 0) return <span className="text-muted-foreground">none recorded</span>;
  return <>{parts}</>;
}

/**
 * Pictures load through Lamma's public cover route; audio and video need the
 * asset's signed URL, fetched only when asked for.
 */
export function Media({
  id,
  media,
  asset = false,
}: {
  id: string | undefined;
  media: Map<string, MediaRef>;
  asset?: boolean;
}) {
  const ref = id
    ? (media.get(id) ?? (asset ? { id, assetId: id, kind: 'image' as const } : undefined))
    : undefined;
  if (!ref) return <span className="text-destructive text-xs">[missing media {id}]</span>;
  if (ref.kind === 'image') {
    return (
      <img
        className="h-20 w-auto rounded border border-border object-contain bg-muted"
        src={coverUrl(ref.assetId)}
        alt={ref.alt ?? 'Question picture'}
        loading="lazy"
      />
    );
  }
  return <LazyMedia assetId={ref.assetId} kind={ref.kind} />;
}

function LazyMedia({ assetId, kind }: { assetId: string; kind: 'audio' | 'video' }) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (url) {
    return kind === 'audio' ? (
      <audio controls src={url} />
    ) : (
      <video className="h-32 rounded" controls src={url} />
    );
  }
  return (
    <span className="inline-flex items-center gap-2">
      <Button
        type="button"
        size="xs"
        variant="outline"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError(null);
          try {
            const view = await lammaService.media(assetId);
            const v = view.urls?.variants ?? {};
            const src = v.aac ?? v.mp4 ?? view.urls?.original ?? null;
            if (!src) throw new Error('No playable file yet');
            setUrl(src);
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? 'Loading…' : `Play ${kind}`}
      </Button>
      {error && <span className="text-xs text-destructive">{error}</span>}
    </span>
  );
}
