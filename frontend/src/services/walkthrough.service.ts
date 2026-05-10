import api from './api';
import type {
  WalkthroughAskEvent,
  WalkthroughAudience,
  WalkthroughSession,
  WalkthroughStreamEvent,
} from '../types/walkthrough';
import { tokenStorage } from '../lib/tokenStorage';

export interface CheckpointResult {
  correct: boolean;
  correctIndex: number;
  explanation: string;
}

export const walkthroughService = {
  async createSession(
    topicSlug: string,
    audience: WalkthroughAudience,
    language?: string,
  ): Promise<{ sessionId: string }> {
    const { data } = await api.post('/walkthrough/sessions', {
      topicSlug,
      audience,
      ...(language ? { language } : {}),
    });
    return data;
  },

  async getSession(sessionId: string): Promise<WalkthroughSession> {
    const { data } = await api.get(`/walkthrough/sessions/${sessionId}`);
    return data;
  },

  async submitCheckpoint(
    sessionId: string,
    stepIndex: number,
    selectedIndex: number,
  ): Promise<CheckpointResult> {
    const { data } = await api.post(
      `/walkthrough/sessions/${sessionId}/checkpoint`,
      { stepIndex, selectedIndex },
    );
    return data;
  },

  askAboutStep(
    sessionId: string,
    stepIndex: number,
    question: string,
    onEvent: (event: WalkthroughAskEvent) => void,
    onError: (message: string) => void,
  ): AbortController {
    const controller = new AbortController();
    const token = tokenStorage.getAccessToken();

    fetch(`/api/walkthrough/sessions/${sessionId}/ask`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ stepIndex, question }),
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          onError(`Ask failed with status ${response.status}`);
          return;
        }
        const reader = response.body?.getReader();
        if (!reader) {
          onError('No response body');
          return;
        }
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            try {
              const event = JSON.parse(line.slice(6)) as WalkthroughAskEvent;
              onEvent(event);
            } catch {
              // ignore partial frame parse errors
            }
          }
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          onError(err.message || 'Ask stream error');
        }
      });

    return controller;
  },

  streamWalkthrough(
    sessionId: string,
    onEvent: (event: WalkthroughStreamEvent) => void,
    onError: (message: string) => void,
  ): AbortController {
    const controller = new AbortController();
    const token = tokenStorage.getAccessToken();

    fetch(`/api/walkthrough/sessions/${sessionId}/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          onError(`Stream failed with status ${response.status}`);
          return;
        }
        const reader = response.body?.getReader();
        if (!reader) {
          onError('No response body');
          return;
        }
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            try {
              const event = JSON.parse(line.slice(6)) as WalkthroughStreamEvent;
              onEvent(event);
            } catch {
              // ignore parse errors on partial frames
            }
          }
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          onError(err.message || 'Stream error');
        }
      });

    return controller;
  },
};
