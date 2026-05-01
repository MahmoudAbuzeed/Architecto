import {
  Clock, Send, CheckCircle, Ban, Eye, Award, Sparkles, FileSearch,
  PlayCircle, ListChecks, MessageSquare,
  type LucideIcon,
} from 'lucide-react';

export type ScreeningStatus =
  | 'PENDING' | 'CV_SCREENING' | 'CV_REJECTED' | 'INVITED'
  | 'IN_PROGRESS' | 'QUIZ_COMPLETED' | 'CHAT_IN_PROGRESS'
  | 'COMPLETED' | 'SCORED' | 'PASSED' | 'REJECTED'
  | 'HUMAN_REVIEW' | 'REVIEWED' | 'HIRED';

export type StatusTone = 'ink' | 'ochre' | 'sage' | 'rust';

export const STATUS_CONFIG: Record<ScreeningStatus, { label: string; tone: StatusTone; Icon: LucideIcon }> = {
  PENDING:           { label: 'Pending',         tone: 'ink',   Icon: Clock },
  CV_SCREENING:      { label: 'Reading CV',      tone: 'ochre', Icon: FileSearch },
  CV_REJECTED:       { label: 'CV Rejected',     tone: 'rust',  Icon: Ban },
  INVITED:           { label: 'Invited',         tone: 'ochre', Icon: Send },
  IN_PROGRESS:       { label: 'In Progress',     tone: 'ochre', Icon: PlayCircle },
  QUIZ_COMPLETED:    { label: 'Quiz Done',       tone: 'ochre', Icon: ListChecks },
  CHAT_IN_PROGRESS:  { label: 'In Chat',         tone: 'ochre', Icon: MessageSquare },
  COMPLETED:         { label: 'Completed',       tone: 'ochre', Icon: CheckCircle },
  SCORED:            { label: 'Scored',          tone: 'ochre', Icon: Sparkles },
  PASSED:            { label: 'Passed',          tone: 'sage',  Icon: CheckCircle },
  REJECTED:          { label: 'Rejected',        tone: 'rust',  Icon: Ban },
  HUMAN_REVIEW:      { label: 'Human Review',    tone: 'ochre', Icon: Eye },
  REVIEWED:          { label: 'Reviewed',        tone: 'sage',  Icon: CheckCircle },
  HIRED:             { label: 'Hired',           tone: 'sage',  Icon: Award },
};

export const PIPELINE_STAGES: ScreeningStatus[] = [
  'PENDING', 'INVITED', 'IN_PROGRESS', 'COMPLETED',
  'SCORED', 'PASSED', 'HUMAN_REVIEW', 'HIRED',
];
export const REJECTED_STAGES: ScreeningStatus[] = ['CV_REJECTED', 'REJECTED'];
export const PROMOTABLE = new Set<ScreeningStatus>(['PENDING', 'COMPLETED', 'SCORED', 'PASSED', 'HUMAN_REVIEW']);
export const REJECTABLE = new Set<ScreeningStatus>(['PENDING', 'INVITED', 'IN_PROGRESS', 'COMPLETED', 'SCORED', 'PASSED', 'HUMAN_REVIEW']);
