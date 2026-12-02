import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { useIsDark } from '@/hooks/useIsDark';
import type { QuizDoc } from '@/types/lamma';
import { useEditor } from './editor-context';
import { parseDocJson } from './json-doc';

/**
 * The raw document. Text that parses into a document of the same format
 * replaces the form's copy as you type; anything else waits with its error.
 */
export default function JsonEditor() {
  const { doc, update, readOnly } = useEditor();
  const dark = useIsDark();
  const [text, setText] = useState(() => JSON.stringify(doc, null, 2));
  const [error, setError] = useState<string | null>(null);

  const onChange = (value: string | undefined) => {
    const next = value ?? '';
    setText(next);
    const parsed = parseDocJson(next, doc.format);
    if (!parsed.doc) {
      setError(parsed.error);
      return;
    }
    setError(null);
    const replacement: QuizDoc = parsed.doc;
    update(() => replacement);
  };

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        The document as Lamma stores it (contracts/schemas/quiz-document.schema.json). Valid edits
        apply to the form at once.
      </p>
      {error && <p className="text-xs text-destructive">{error}</p>}
      <div className="overflow-hidden rounded-md border border-border">
        <Editor
          height="65vh"
          language="json"
          theme={dark ? 'vs-dark' : 'light'}
          value={text}
          onChange={onChange}
          options={{
            readOnly,
            minimap: { enabled: false },
            fontSize: 13,
            wordWrap: 'on',
            scrollBeyondLastLine: false,
            tabSize: 2,
          }}
        />
      </div>
    </div>
  );
}
