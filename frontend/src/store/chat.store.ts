import { create } from 'zustand';
import type { Message, DesignSession, Design, TokenUsage } from '../types';
import { chatService } from '../services/chat.service';
import { useAuthStore } from './auth.store';

interface ChatState {
  sessions: DesignSession[];
  currentSession: DesignSession | null;
  messages: Message[];
  currentDesign: Design | null;
  streamingContent: string;
  isStreaming: boolean;
  isLoading: boolean;
  abortController: AbortController | null;
  lastUsage: TokenUsage | null;
  showOutOfCredits: boolean;

  loadSessions: () => Promise<void>;
  loadSession: (sessionId: string) => Promise<void>;
  createSession: (title: string, initialMessage?: string, description?: string, mode?: string) => Promise<string>;
  deleteSession: (sessionId: string) => Promise<void>;
  sendMessage: (content: string, whiteboardImage?: string) => void;
  streamInitial: () => void;
  stopStreaming: () => void;
  setCurrentDesign: (design: Design | null) => void;
  clearCurrentSession: () => void;
  setShowOutOfCredits: (show: boolean) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  sessions: [],
  currentSession: null,
  messages: [],
  currentDesign: null,
  streamingContent: '',
  isStreaming: false,
  isLoading: false,
  abortController: null,
  lastUsage: null,
  showOutOfCredits: false,

  loadSessions: async () => {
    set({ isLoading: true });
    try {
      const sessions = await chatService.getSessions();
      set({ sessions, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  loadSession: async (sessionId: string) => {
    set({ isLoading: true });
    try {
      const session = await chatService.getSession(sessionId);
      set({
        currentSession: session,
        messages: session.messages || [],
        currentDesign: session.design || null,
        isLoading: false,
      });
    } catch (error) {
      set({ 
        isLoading: false,
        currentSession: null,
        messages: [],
        currentDesign: null,
      });
    }
  },

  createSession: async (title, initialMessage?, description?, mode?) => {
    const { sessionId } = await chatService.createSession(
      title,
      initialMessage,
      description,
      mode,
    );
    return sessionId;
  },

  deleteSession: async (sessionId: string) => {
    await chatService.deleteSession(sessionId);
    const { sessions, currentSession } = get();
    set({
      sessions: sessions.filter((s) => s.id !== sessionId),
      currentSession:
        currentSession?.id === sessionId ? null : currentSession,
    });
  },

  sendMessage: (content: string, whiteboardImage?: string) => {
    const { currentSession } = get();
    if (!currentSession) return;

    // Add user message to local state immediately
    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      role: 'USER',
      content,
      sessionId: currentSession.id,
      createdAt: new Date().toISOString(),
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      streamingContent: '',
      isStreaming: true,
      lastUsage: null,
    }));

    const sessionId = currentSession.id;
    const controller = chatService.streamMessage(
      sessionId,
      content,
      (chunk) => {
        if (get().currentSession?.id !== sessionId) return;
        set((state) => ({
          streamingContent: state.streamingContent + chunk,
        }));
      },
      (doneData) => {
        if (get().currentSession?.id !== sessionId) return;
        const { streamingContent, messages } = get();
        const assistantMessage: Message = {
          id: `temp-${Date.now()}`,
          role: 'ASSISTANT',
          content: streamingContent,
          sessionId,
          createdAt: new Date().toISOString(),
        };
        set({
          messages: [...messages, assistantMessage],
          streamingContent: '',
          isStreaming: false,
          abortController: null,
          lastUsage: doneData.usage || null,
        });

        if (doneData.creditsRemaining !== undefined) {
          useAuthStore.getState().updateCredits(doneData.creditsRemaining);
        }

        if (doneData.creditsRemaining !== undefined && doneData.creditsRemaining <= 0) {
          set({ showOutOfCredits: true });
        }

        if (
          streamingContent.includes('"summary"') &&
          streamingContent.includes('"components"')
        ) {
          get().loadSession(sessionId);
        }
      },
      (error) => {
        console.error('Stream error:', error);
        if (get().currentSession?.id !== sessionId) return;
        set({ isStreaming: false, abortController: null });

        if (error.includes('credits') || error.includes('subscribe')) {
          set({ showOutOfCredits: true });
        }
      },
      whiteboardImage,
    );

    set({ abortController: controller });
  },

  streamInitial: () => {
    const { currentSession } = get();
    if (!currentSession) return;

    const sessionId = currentSession.id;
    set({ streamingContent: '', isStreaming: true, lastUsage: null });

    const controller = chatService.streamInitialResponse(
      sessionId,
      (chunk) => {
        if (get().currentSession?.id !== sessionId) return;
        set((state) => ({
          streamingContent: state.streamingContent + chunk,
        }));
      },
      (doneData) => {
        if (get().currentSession?.id !== sessionId) return;
        const { streamingContent, messages } = get();
        const assistantMessage: Message = {
          id: `temp-${Date.now()}`,
          role: 'ASSISTANT',
          content: streamingContent,
          sessionId,
          createdAt: new Date().toISOString(),
        };
        set({
          messages: [...messages, assistantMessage],
          streamingContent: '',
          isStreaming: false,
          abortController: null,
          lastUsage: doneData.usage || null,
        });

        if (doneData.creditsRemaining !== undefined) {
          useAuthStore.getState().updateCredits(doneData.creditsRemaining);
        }

        if (doneData.creditsRemaining !== undefined && doneData.creditsRemaining <= 0) {
          set({ showOutOfCredits: true });
        }
      },
      (error) => {
        console.error('Stream error:', error);
        if (get().currentSession?.id !== sessionId) return;
        set({ isStreaming: false, abortController: null });

        if (error.includes('credits') || error.includes('subscribe')) {
          set({ showOutOfCredits: true });
        }
      },
    );

    set({ abortController: controller });
  },

  stopStreaming: () => {
    const { abortController } = get();
    if (abortController) {
      abortController.abort();
      set({ isStreaming: false, abortController: null });
    }
  },

  setCurrentDesign: (design) => set({ currentDesign: design }),

  setShowOutOfCredits: (show) => set({ showOutOfCredits: show }),

  clearCurrentSession: () => {
    set({
      currentSession: null,
      messages: [],
      currentDesign: null,
      streamingContent: '',
      isStreaming: false,
      abortController: null,
      lastUsage: null,
    });
  },
}));
