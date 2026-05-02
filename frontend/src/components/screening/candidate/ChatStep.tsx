import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send } from 'lucide-react';
import { screeningService } from '@/services/screening.service';
import type { ChatContent } from '../editors/types';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface Props {
  content: ChatContent;
  token: string;
  onSubmit: (submission: { transcript: ChatMessage[] }) => Promise<void>;
  submitting: boolean;
}

export function ChatStep({ content, token, onSubmit, submitting }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    content.openingPrompt ? [{ role: 'assistant', content: content.openingPrompt }] : [],
  );
  const [draft, setDraft] = useState('');
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  async function send() {
    const text = draft.trim();
    if (!text || streaming) return;
    setMessages((prev) => [...prev, { role: 'user', content: text }, { role: 'assistant', content: '' }]);
    setDraft('');
    setStreaming(true);
    try {
      await screeningService.streamChatMessage(token, text, (chunk) => {
        setMessages((prev) => {
          const next = prev.slice();
          next[next.length - 1] = { role: 'assistant', content: next[next.length - 1].content + chunk };
          return next;
        });
      });
    } catch {
      setMessages((prev) => [...prev.slice(0, -1), { role: 'assistant', content: '(connection error)' }]);
    } finally {
      setStreaming(false);
    }
  }

  return (
    <div className="space-y-4">
      <div ref={scrollRef} className="h-[440px] overflow-y-auto rounded-md border bg-muted/20 p-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'text-right' : ''}>
            <div className={`inline-block max-w-[80%] rounded-lg px-3 py-2 text-sm ${m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-background border'}`}>
              {m.content || <span className="opacity-50 italic">…</span>}
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Textarea
          rows={2}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              send();
            }
          }}
          placeholder="Type your response (Cmd/Ctrl+Enter to send)…"
          disabled={streaming || submitting}
        />
        <div className="flex flex-col gap-2">
          <Button onClick={send} disabled={streaming || submitting || !draft.trim()}>
            {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => onSubmit({ transcript: messages })} disabled={streaming || submitting}>
            {submitting ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Send className="h-3 w-3 mr-1" />}
            Finish
          </Button>
        </div>
      </div>
    </div>
  );
}
