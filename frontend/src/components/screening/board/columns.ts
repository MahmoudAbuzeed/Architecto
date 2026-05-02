import { Inbox, Send, Eye, ThumbsUp, Award, Ban, type LucideIcon } from 'lucide-react';
import type { ScreeningStatus, StatusTone } from '../atoms/screening-status';

export type BoardColumnKey = 'inbox' | 'invited' | 'review' | 'passed' | 'hired' | 'rejected';

export type BoardColumnDef = {
  key: BoardColumnKey;
  label: string;
  description: string;
  Icon: LucideIcon;
  tone: StatusTone;
  statuses: ScreeningStatus[];
  /** Status assigned to a candidate dropped into this column. */
  dropTarget: ScreeningStatus;
  /** Drops here require notes (terminal rejection). */
  requiresNotes?: boolean;
  /** Drops here are terminal — confirm before firing. */
  terminal?: boolean;
};

export const BOARD_COLUMNS: BoardColumnDef[] = [
  {
    key: 'inbox',
    label: 'Inbox',
    description: 'New & CV in flight',
    Icon: Inbox,
    tone: 'ink',
    statuses: ['PENDING', 'CV_SCREENING'],
    dropTarget: 'PENDING',
  },
  {
    key: 'invited',
    label: 'Invited',
    description: 'Awaiting candidate',
    Icon: Send,
    tone: 'ochre',
    statuses: ['INVITED', 'IN_PROGRESS', 'QUIZ_COMPLETED', 'CHAT_IN_PROGRESS'],
    dropTarget: 'INVITED',
  },
  {
    key: 'review',
    label: 'Ready for Review',
    description: 'Scored & needs decision',
    Icon: Eye,
    tone: 'ochre',
    statuses: ['COMPLETED', 'SCORED', 'HUMAN_REVIEW'],
    dropTarget: 'HUMAN_REVIEW',
  },
  {
    key: 'passed',
    label: 'Passed',
    description: 'Cleared the bar',
    Icon: ThumbsUp,
    tone: 'sage',
    statuses: ['PASSED', 'REVIEWED'],
    dropTarget: 'PASSED',
  },
  {
    key: 'hired',
    label: 'Hired',
    description: 'Offer accepted',
    Icon: Award,
    tone: 'sage',
    statuses: ['HIRED'],
    dropTarget: 'HIRED',
    terminal: true,
  },
  {
    key: 'rejected',
    label: 'Rejected',
    description: 'Not moving forward',
    Icon: Ban,
    tone: 'rust',
    statuses: ['CV_REJECTED', 'REJECTED'],
    dropTarget: 'REJECTED',
    requiresNotes: true,
    terminal: true,
  },
];

const STATUS_TO_COLUMN: Record<ScreeningStatus, BoardColumnKey> = (() => {
  const map = {} as Record<ScreeningStatus, BoardColumnKey>;
  for (const col of BOARD_COLUMNS) {
    for (const s of col.statuses) map[s] = col.key;
  }
  return map;
})();

export function columnForStatus(status: string): BoardColumnKey {
  return STATUS_TO_COLUMN[status as ScreeningStatus] ?? 'inbox';
}

export function findColumn(key: BoardColumnKey): BoardColumnDef {
  return BOARD_COLUMNS.find((c) => c.key === key) ?? BOARD_COLUMNS[0];
}
