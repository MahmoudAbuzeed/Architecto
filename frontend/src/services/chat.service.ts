import api from './api';
import type { DesignSession, TokenUsage } from '../types';
import { tokenStorage } from '../lib/tokenStorage';

export interface StreamDoneData {
  usage?: TokenUsage;
  creditsRemaining?: number;
  /** The response contained a design block the backend couldn't save. */
  designSaveFailed?: boolean;
  /** A free-tier user just spent their one free design "taste" (server truth). */
  freeDesignJustUsed?: boolean;
  /**
   * A paid subscriber was served in degraded mode this turn (over their invisible
   * monthly fair-use ceiling). Signals a gentle one-time notice — never a wall.
   */
  fairUseDegraded?: boolean;
}

export interface ReferenceArchitectureResponse {
  challengeTitle: string;
  referenceArchitecture: {
    summary: string;
    keyDecisions: string[];
    pitfalls: string[];
  };
}

export const chatService = {
  async createSession(
    title: string,
    initialMessage?: string,
    description?: string,
    mode?: string,
    language?: string,
    provenance?: { topicSlug?: string; difficultyTier?: string },
  ): Promise<{ sessionId: string }> {
    const body: Record<string, string> = { title };
    if (initialMessage) body.initialMessage = initialMessage;
    if (description) body.description = description;
    if (mode) body.mode = mode;
    if (language) body.language = language;
    if (provenance?.topicSlug) body.topicSlug = provenance.topicSlug;
    if (provenance?.difficultyTier) body.difficultyTier = provenance.difficultyTier;
    const { data } = await api.post('/chat/sessions', body);
    return data;
  },

  async getSessions(): Promise<DesignSession[]> {
    const { data } = await api.get('/chat/sessions');
    return data;
  },

  async getSession(sessionId: string): Promise<DesignSession> {
    const { data } = await api.get(`/chat/sessions/${sessionId}`);
    return data;
  },

  async getReferenceArchitecture(
    sessionId: string,
  ): Promise<ReferenceArchitectureResponse | null> {
    const { data } = await api.get(
      `/chat/sessions/${sessionId}/reference-architecture`,
    );
    return data;
  },

  async updateSessionLanguage(sessionId: string, language: string): Promise<void> {
    await api.patch(`/chat/sessions/${sessionId}/language`, { language });
  },

  async deleteSession(sessionId: string): Promise<void> {
    await api.delete(`/chat/sessions/${sessionId}`);
  },

  streamInitialResponse(
    sessionId: string,
    onChunk: (text: string) => void,
    onDone: (data: StreamDoneData) => void,
    onError: (error: string, code?: string) => void,
  ): AbortController {
    const controller = new AbortController();
    const token = tokenStorage.getAccessToken();

    fetch(`/api/chat/sessions/${sessionId}/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    })
      .then(async (response) => {
        const reader = response.body?.getReader();
        if (!reader) return;

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  onChunk(data.content);
                } else if (data.done) {
                  onDone({
                    usage: data.usage,
                    creditsRemaining: data.creditsRemaining,
                    designSaveFailed: data.designSaveFailed,
                    freeDesignJustUsed: data.freeDesignJustUsed,
                    fairUseDegraded: data.fairUseDegraded,
                  });
                } else if (data.error) {
                  onError(data.error, data.code);
                }
              } catch {
                // ignore parse errors
              }
            }
          }
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          onError(err.message);
        }
      });

    return controller;
  },

  async uploadAttachment(
    sessionId: string,
    file: File,
  ): Promise<{ url: string; fileName: string; mimeType: string; size: number }> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post(`/chat/sessions/${sessionId}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  streamMessage(
    sessionId: string,
    content: string,
    onChunk: (text: string) => void,
    onDone: (data: StreamDoneData) => void,
    onError: (error: string, code?: string) => void,
    whiteboardImage?: string,
    attachmentUrls?: string[],
  ): AbortController {
    const controller = new AbortController();
    const token = tokenStorage.getAccessToken();

    const body: Record<string, unknown> = { content };
    if (whiteboardImage) body.whiteboardImage = whiteboardImage;
    if (attachmentUrls && attachmentUrls.length > 0) body.attachmentUrls = attachmentUrls;

    fetch(`/api/chat/sessions/${sessionId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
      .then(async (response) => {
        const reader = response.body?.getReader();
        if (!reader) return;

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  onChunk(data.content);
                } else if (data.done) {
                  onDone({
                    usage: data.usage,
                    creditsRemaining: data.creditsRemaining,
                    designSaveFailed: data.designSaveFailed,
                    freeDesignJustUsed: data.freeDesignJustUsed,
                    fairUseDegraded: data.fairUseDegraded,
                  });
                } else if (data.error) {
                  onError(data.error, data.code);
                }
              } catch {
                // ignore parse errors
              }
            }
          }
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          onError(err.message);
        }
      });

    return controller;
  },
};
