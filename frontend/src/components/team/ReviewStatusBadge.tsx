import { Badge } from '@/components/ui/badge';
import {
  FileEdit,
  Clock,
  Eye,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import type { ReviewStatus } from '@/types';

const reviewConfig: Record<ReviewStatus, { icon: typeof Clock; label: string; className: string }> = {
  DRAFT: {
    icon: FileEdit,
    label: 'Draft',
    className: 'bg-gray-500/10 text-gray-500 border-gray-500/20',
  },
  PENDING_REVIEW: {
    icon: Clock,
    label: 'Pending Review',
    className: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  },
  IN_REVIEW: {
    icon: Eye,
    label: 'In Review',
    className: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  },
  CHANGES_REQUESTED: {
    icon: AlertTriangle,
    label: 'Changes Requested',
    className: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
  },
  APPROVED: {
    icon: CheckCircle2,
    label: 'Approved',
    className: 'bg-green-500/10 text-green-600 border-green-500/20',
  },
};

interface ReviewStatusBadgeProps {
  status: ReviewStatus;
  size?: 'sm' | 'default';
}

export function ReviewStatusBadge({ status, size = 'default' }: ReviewStatusBadgeProps) {
  const config = reviewConfig[status] || reviewConfig.DRAFT;
  const Icon = config.icon;

  return (
    <Badge
      className={`gap-1 ${config.className} ${size === 'sm' ? 'text-[10px] px-1.5 py-0' : 'text-xs'}`}
    >
      <Icon className={size === 'sm' ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
      {config.label}
    </Badge>
  );
}
