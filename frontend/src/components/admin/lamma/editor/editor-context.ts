import { createContext, useContext } from 'react';
import type { MediaRef, QuizDoc } from '@/types/lamma';

export interface EditorApi {
  doc: QuizDoc;
  /** The quiz's language: Arabic quizzes put region names and fields right-to-left. */
  lang: string;
  readOnly: boolean;
  /** The quiz being edited; its author owns what is uploaded for it. */
  quizId: string;
  update: (fn: (doc: QuizDoc) => QuizDoc) => void;
  /** Uploads a file to Lamma and adds it to `doc.media`; resolves with the new entry. */
  upload: (file: File, alt?: string) => Promise<MediaRef>;
}

export const EditorContext = createContext<EditorApi | null>(null);

export function useEditor(): EditorApi {
  const api = useContext(EditorContext);
  if (!api) throw new Error('useEditor outside the pack editor');
  return api;
}

export const isArabic = (lang: string) => lang.startsWith('ar');
