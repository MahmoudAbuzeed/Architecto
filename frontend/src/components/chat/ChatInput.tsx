import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Square, Paperclip, X, Mic, MicOff } from 'lucide-react';
import { useSpeechToText } from '@/hooks/useSpeechToText';
import { StarBorder } from '@/components/animations/StarBorder';
import { log } from '@/lib/log';

// Mirrors the backend SendMessageDto cap (MAX_MESSAGE_CONTENT_LENGTH). Prevents
// composing an over-limit message that the server would reject with a 400.
const MAX_MESSAGE_LENGTH = 20_000;

// Mirrors the backend upload guardrails (MAX_UPLOAD_BYTES / ALLOWED_UPLOAD_MIME)
// so we reject early with a friendly message instead of a failed request.
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_UPLOAD_MIME = /^image\/(jpeg|png|gif|webp)$/;

interface UploadedFile {
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
}

interface ChatInputProps {
  onSend: (message: string, attachmentUrls?: string[]) => void;
  onStop?: () => void;
  isStreaming: boolean;
  disabled?: boolean;
  placeholder?: string;
  onUpload?: (file: File) => Promise<UploadedFile>;
  showAttachButton?: boolean;
  showMicButton?: boolean;
  speechLang?: string;
  /** Voice conversation mode: auto-send after silence, parent can trigger mic start */
  voiceMode?: boolean;
  /** Called when mic starts/stops — parent uses this to know listening state */
  onListeningChange?: (listening: boolean) => void;
  /** When true, auto-start the mic (set by parent after TTS finishes) */
  triggerMic?: boolean;
}

export function ChatInput({
  onSend,
  onStop,
  isStreaming,
  disabled,
  placeholder = 'Type your message...',
  onUpload,
  showAttachButton = false,
  showMicButton = false,
  speechLang = 'en-US',
  voiceMode = false,
  onListeningChange,
  triggerMic = false,
}: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<UploadedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const autoSendTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { isListening, transcript, interimTranscript, isSupported, error: speechError, start: startListening, stop: stopListening, toggle } = useSpeechToText({
    lang: speechLang,
  });

  // Notify parent of listening state changes
  useEffect(() => {
    onListeningChange?.(isListening);
  }, [isListening, onListeningChange]);

  // Append finalized transcript to the message
  useEffect(() => {
    if (transcript) {
      setMessage((prev) => {
        const separator = prev && !prev.endsWith(' ') ? ' ' : '';
        return prev + separator + transcript;
      });
    }
  }, [transcript]);

  // Voice mode: auto-send after 2s of silence once we have text
  useEffect(() => {
    if (!voiceMode || !isListening) return;

    // Clear previous timer
    if (autoSendTimerRef.current) {
      clearTimeout(autoSendTimerRef.current);
      autoSendTimerRef.current = null;
    }

    // When we get a final transcript, start a silence timer
    if (transcript) {
      autoSendTimerRef.current = setTimeout(() => {
        // Build the full message from current state
        setMessage((current) => {
          const fullMsg = current.trim();
          if (fullMsg) {
            stopListening();
            onSend(fullMsg);
            return '';
          }
          return current;
        });
      }, 1800); // 1.8 seconds of silence
    }

    return () => {
      if (autoSendTimerRef.current) {
        clearTimeout(autoSendTimerRef.current);
      }
    };
  }, [voiceMode, isListening, transcript, stopListening, onSend]);

  // Stop listening when streaming starts
  useEffect(() => {
    if (isStreaming && isListening) {
      stopListening();
    }
  }, [isStreaming, isListening, stopListening]);

  // Parent triggers mic start (after TTS finishes speaking)
  useEffect(() => {
    if (triggerMic && voiceMode && !isListening && !isStreaming && !disabled) {
      startListening();
    }
  }, [triggerMic, voiceMode, isListening, isStreaming, disabled, startListening]);

  useEffect(() => {
    if (!isStreaming && !voiceMode && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isStreaming, voiceMode]);

  const handleSubmit = useCallback(() => {
    if ((message.trim() || pendingAttachments.length > 0) && !isStreaming && !disabled) {
      if (isListening) stopListening();
      const urls = pendingAttachments.map((a) => a.url);
      onSend(message.trim(), urls.length > 0 ? urls : undefined);
      setMessage('');
      setPendingAttachments([]);
    }
  }, [message, pendingAttachments, isStreaming, disabled, isListening, stopListening, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !onUpload) return;

    setUploadError(null);
    // Validate up front so we reject locally instead of on a failed request.
    for (const file of Array.from(files)) {
      if (!ALLOWED_UPLOAD_MIME.test(file.type)) {
        setUploadError('Only JPEG, PNG, GIF, or WebP images are allowed.');
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        setUploadError('Images must be 5 MB or smaller.');
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
    }

    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const uploaded = await onUpload(file);
        setPendingAttachments((prev) => [...prev, uploaded]);
      }
    } catch (err) {
      log.error('Upload failed', err);
      setUploadError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (index: number) => {
    setPendingAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="border-t bg-background p-2 sm:p-4">
      {uploadError && (
        <div className="mb-2 max-w-4xl mx-auto text-xs text-destructive">
          {uploadError}
        </div>
      )}
      {pendingAttachments.length > 0 && (
        <div className="flex gap-2 flex-wrap mb-2 max-w-4xl mx-auto">
          {pendingAttachments.map((att, i) => (
            <div key={i} className="relative group">
              {att.mimeType.startsWith('image/') ? (
                <img
                  src={att.url}
                  alt={att.fileName}
                  className="h-16 w-16 object-cover rounded-lg border"
                />
              ) : (
                <div className="h-16 w-16 flex items-center justify-center rounded-lg border bg-muted text-xs text-center p-1">
                  {att.fileName}
                </div>
              )}
              <button
                onClick={() => removeAttachment(i)}
                className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2 items-end max-w-4xl mx-auto">
        {showAttachButton && onUpload && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileSelect}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              disabled={isStreaming || disabled || uploading}
              className="shrink-0"
              title="Attach image"
            >
              <Paperclip className="h-4 w-4" />
            </Button>
          </>
        )}
        <div className="relative flex-1">
          <Textarea
            ref={textareaRef}
            dir="auto"
            value={isListening && interimTranscript ? message + (message && !message.endsWith(' ') ? ' ' : '') + interimTranscript : message}
            onChange={(e) => { if (!isListening) setMessage(e.target.value); }}
            onKeyDown={handleKeyDown}
            placeholder={voiceMode && isListening ? 'Speak now...' : isListening ? 'Listening...' : uploading ? 'Uploading...' : placeholder}
            disabled={isStreaming || disabled || uploading}
            maxLength={MAX_MESSAGE_LENGTH}
            className={`min-h-[44px] max-h-[200px] resize-none ${isListening ? 'border-red-400 ring-1 ring-red-400/30' : ''}`}
            rows={1}
          />
          {isListening && (
            <span className="absolute top-1 right-2 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
            </span>
          )}
        </div>
        {showMicButton && isSupported && !isStreaming && (
          <Button
            variant={isListening ? 'destructive' : 'ghost'}
            size="icon"
            onClick={toggle}
            disabled={disabled || uploading}
            className="shrink-0"
            title={isListening ? 'Stop recording' : 'Start voice input'}
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </Button>
        )}
        {isStreaming ? (
          <Button
            variant="destructive"
            size="icon"
            onClick={onStop}
            className="shrink-0"
          >
            <Square className="h-4 w-4" />
          </Button>
        ) : (message.trim().length > 0 || pendingAttachments.length > 0) && !disabled && !uploading ? (
          // Primed: a message is ready to send — light the send button with a
          // StarBorder sweep (static tinted ring under reduced motion) so "ready"
          // reads as state, not decoration. Clears the moment it's sent/empty.
          <StarBorder rounded="rounded-md" className="shrink-0">
            <Button size="icon" onClick={handleSubmit} className="shrink-0">
              <Send className="h-4 w-4" />
            </Button>
          </StarBorder>
        ) : (
          <Button
            size="icon"
            onClick={handleSubmit}
            disabled
            className="shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground text-center mt-2">
        {voiceMode && isListening
          ? 'Speak your answer — auto-sends after you pause'
          : 'Press Enter to send, Shift+Enter for new line'}
      </p>
      {speechError && (
        <p className="text-xs text-destructive text-center mt-1">
          {speechError}
        </p>
      )}
    </div>
  );
}
