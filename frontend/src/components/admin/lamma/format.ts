import { LAMMA_API_URL } from '@/services/lamma/client';
import type { QuizStatus } from '@/types/lamma';

export function fmtDate(iso: string | null | undefined, withTime = true): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return withTime
    ? d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
    : d.toLocaleDateString(undefined, { dateStyle: 'medium' });
}

export const coverUrl = (assetId: string) =>
  `${LAMMA_API_URL}/media/${encodeURIComponent(assetId)}/cover`;

const STATUS_LABEL: Record<QuizStatus, string> = {
  DRAFT: 'Draft',
  REVIEW: 'In review',
  LAB: 'Public',
  CURATOR_PICK: 'Curator pick',
  EDITOR_PICK: 'Editor pick',
  FEATURED: 'Featured',
  UNLISTED: 'Unlisted',
  REMOVED: 'Removed',
  PRIVATE: 'Private',
};

export const quizStatusLabel = (s: QuizStatus) => STATUS_LABEL[s] ?? s;

export function formatLabel(format: string): string {
  return format
    .toLowerCase()
    .split('_')
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ');
}
