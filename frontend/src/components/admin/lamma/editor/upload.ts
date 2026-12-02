import { lammaQuizService, type MediaView, type UploadKind } from '@/services/lamma/quiz.service';

/** What Lamma accepts per kind (lamma-backend `media.dto.ts`). */
export const ACCEPT: Record<UploadKind, string> = {
  IMAGE: 'image/jpeg,image/png,image/webp',
  AUDIO: 'audio/mpeg,audio/mp4,audio/aac,audio/ogg,audio/wav,audio/webm,audio/x-m4a',
  VIDEO: 'video/mp4',
};

export function uploadKindOf(file: File): UploadKind | null {
  if (ACCEPT.IMAGE.split(',').includes(file.type)) return 'IMAGE';
  if (ACCEPT.AUDIO.split(',').includes(file.type)) return 'AUDIO';
  if (ACCEPT.VIDEO.split(',').includes(file.type)) return 'VIDEO';
  return null;
}

export const docKindOf = (kind: UploadKind) =>
  kind === 'IMAGE' ? 'image' : kind === 'AUDIO' ? 'audio' : 'video';

const POLL_MS = 1500;
const POLL_TRIES = 80;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface UploadedAsset {
  assetId: string;
  kind: 'image' | 'audio' | 'video';
  view: MediaView;
}

/**
 * Presign → PUT the file straight to storage (no Lamma bearer there) →
 * complete → wait for processing (resizing, moderation) to finish.
 */
export async function uploadToLamma(
  file: File,
  onStatus?: (status: string) => void,
  quizId?: string,
): Promise<UploadedAsset> {
  const kind = uploadKindOf(file);
  if (!kind) throw new Error(`Lamma does not take ${file.type || 'this file type'}.`);
  onStatus?.('Uploading…');
  const target = await lammaQuizService.presign({ kind, mime: file.type, bytes: file.size, quizId });
  const put = await fetch(target.uploadUrl, {
    method: target.method || 'PUT',
    headers: Object.keys(target.headers ?? {}).length ? target.headers : { 'content-type': file.type },
    body: file,
  });
  if (!put.ok) throw new Error(`Upload refused (${put.status}).`);
  onStatus?.('Processing…');
  let view = await lammaQuizService.completeUpload(target.assetId);
  for (let i = 0; i < POLL_TRIES && (view.status === 'PENDING' || view.status === 'PROCESSING'); i++) {
    await wait(POLL_MS);
    view = await lammaQuizService.mediaStatus(target.assetId);
  }
  if (view.status === 'REJECTED' || view.status === 'FAILED') {
    throw new Error(view.error || (view.status === 'REJECTED' ? 'The file was rejected.' : 'Processing failed.'));
  }
  if (view.status !== 'READY') throw new Error('Processing is taking too long; try again shortly.');
  return { assetId: target.assetId, kind: docKindOf(kind), view };
}

/** A picture's natural size, which PICTURE_CLICK regions are measured in. */
export function imageSize(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error('Could not load the picture.'));
    img.src = src;
  });
}
