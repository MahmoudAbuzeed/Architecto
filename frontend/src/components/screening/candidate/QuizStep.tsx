import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ChevronRight, FileQuestion, Loader2, Send } from 'lucide-react';
import type { QuizContent, QuizQuestion } from '../editors/types';

interface Props {
  content: QuizContent;
  onSubmit: (submission: { answers: Record<string, unknown> }) => Promise<void>;
  submitting: boolean;
}

export function QuizStep({ content, onSubmit, submitting }: Props) {
  const questions = content.questions ?? [];
  const [answers, setAnswers] = useState<Record<string, unknown>>({});

  const handleSubmit = () => onSubmit({ answers });

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center text-center py-10 px-4">
        <div className="mx-auto mb-4 size-12 rounded-full bg-muted grid place-items-center">
          <FileQuestion className="h-6 w-6 text-muted-foreground" strokeWidth={1.5} />
        </div>
        <h3 className="text-base font-semibold mb-1.5">No questions available</h3>
        <p className="text-sm text-muted-foreground max-w-sm mb-6">
          This step has no questions to answer. You can continue to the next step.
        </p>
        <Button onClick={() => onSubmit({ answers: {} })} disabled={submitting} className="gap-2">
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
          Continue to next step
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {content.instructions && (
        <p className="text-sm text-muted-foreground">{content.instructions}</p>
      )}
      <ol className="space-y-5 list-decimal list-inside">
        {questions.map((q, idx) => (
          <QuestionItem
            key={q.id ?? idx}
            question={q}
            index={idx}
            value={answers[q.id ?? String(idx)]}
            onChange={(v) => setAnswers((prev) => ({ ...prev, [q.id ?? String(idx)]: v }))}
          />
        ))}
      </ol>
      <div className="flex justify-end pt-4 border-t">
        <Button onClick={handleSubmit} disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
          Submit answers
        </Button>
      </div>
    </div>
  );
}

function QuestionItem({
  question, index, value, onChange,
}: {
  question: QuizQuestion;
  index: number;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  return (
    <li className="rounded-lg border p-4">
      <p className="font-medium">{question.text}</p>
      {question.type === 'mcq' && question.options && (
        <div className="mt-3 space-y-1.5">
          {question.options.map((opt, i) => (
            <label key={i} className="flex items-center gap-2 text-sm cursor-pointer rounded px-2 py-1 hover:bg-muted/50">
              <input
                type="radio"
                name={`q-${question.id ?? index}`}
                checked={value === i}
                onChange={() => onChange(i)}
              />
              <span>{String.fromCharCode(65 + i)}.</span>
              <span>{opt}</span>
            </label>
          ))}
        </div>
      )}
      {question.type === 'open' && (
        <div className="mt-3 space-y-1">
          <Label className="text-xs text-muted-foreground">Your answer</Label>
          <Textarea
            rows={5}
            value={(value as string) ?? ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Type your answer here…"
          />
        </div>
      )}
    </li>
  );
}
