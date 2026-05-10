/**
 * SSE client for the universal wizard endpoint.
 *
 *   POST /api/screening/wizard/:targetType/:targetId/chat?teamId=...
 *
 * Body: { messages, currentValue }. Returns an AbortController so callers
 * can cancel mid-stream (Stop button). Server emits three frame shapes:
 *
 *   { content: string }                   — prose chunk
 *   { patch: { ops, rationale? } }        — JSON-Patch ops to apply live
 *   { done, suggestedInstruction, usage } — terminal
 *   { error: string }                     — terminal failure
 */

import type { WizardTargetType, WizardPatch, WizardDoneFrame } from './wizardTypes';
import { tokenStorage } from '@/lib/tokenStorage';

export interface WizardStreamCallbacks {
  onChunk: (text: string) => void;
  onPatch: (patch: WizardPatch) => void;
  onDone: (frame: WizardDoneFrame) => void;
  onError: (message: string) => void;
}

export function streamWizardChat(args: {
  teamId: string;
  targetType: WizardTargetType;
  targetId: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  currentValue: unknown;
  callbacks: WizardStreamCallbacks;
}): AbortController {
  const { teamId, targetType, targetId, messages, currentValue, callbacks } = args;
  const controller = new AbortController();
  const token = tokenStorage.getAccessToken();

  fetch(
    `/api/screening/wizard/${encodeURIComponent(targetType)}/${encodeURIComponent(targetId)}/chat?teamId=${encodeURIComponent(teamId)}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ messages, currentValue }),
      signal: controller.signal,
    },
  )
    .then(async (response) => {
      if (!response.ok) {
        const text = await response.text().catch(() => '');
        callbacks.onError(text || `Request failed (${response.status})`);
        return;
      }
      const reader = response.body?.getReader();
      if (!reader) {
        callbacks.onError('No response body');
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        // SSE frames end with a blank line — but we tolerate single-newline
        // splits because some intermediaries strip the second one.
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          let data: unknown;
          try {
            data = JSON.parse(line.slice(6));
          } catch {
            continue;
          }
          const d = data as {
            content?: string;
            patch?: WizardPatch;
            done?: boolean;
            suggestedInstruction?: string | null;
            usage?: WizardDoneFrame['usage'];
            error?: string;
          };
          if (typeof d.content === 'string') {
            callbacks.onChunk(d.content);
          } else if (d.patch && Array.isArray(d.patch.ops)) {
            callbacks.onPatch(d.patch);
          } else if (d.done) {
            callbacks.onDone({
              suggestedInstruction: d.suggestedInstruction ?? null,
              usage: d.usage,
            });
          } else if (typeof d.error === 'string') {
            callbacks.onError(d.error);
          }
        }
      }
    })
    .catch((err: unknown) => {
      const e = err as { name?: string; message?: string };
      if (e?.name !== 'AbortError') {
        callbacks.onError(e?.message ?? 'Wizard stream failed');
      }
    });

  return controller;
}
