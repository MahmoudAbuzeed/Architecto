import type { PublishStatus } from '@/services/lamma/quiz.service';
import type { QuizStatus } from '@/types/lamma';

export const PUBLISH_CHOICES: Array<{ status: PublishStatus; label: string; description: string }> = [
  { status: 'LAB', label: 'Public', description: 'Listed for everyone in browse and search.' },
  { status: 'CURATOR_PICK', label: 'Curator pick', description: 'Public, and marked as a curator pick in its category.' },
  { status: 'EDITOR_PICK', label: 'Editor pick', description: 'Public, and among the editors’ picks.' },
  { status: 'FEATURED', label: 'Featured', description: 'Public, and shown on the home screens.' },
  { status: 'UNLISTED', label: 'Unlisted', description: 'Playable by link and in rooms, never listed.' },
  { status: 'PRIVATE', label: 'Private', description: 'Only its author can play it (in their own rooms).' },
];

/** The choice to start the publish dialog on: where the quiz already is, else Public. */
export function initialPublishStatus(current: QuizStatus | undefined): PublishStatus {
  return PUBLISH_CHOICES.some((c) => c.status === current) ? (current as PublishStatus) : 'LAB';
}
