import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { HrOnlyBadge } from './HrOnlyBadge';
import type { QuizContent, QuizQuestion } from './types';

interface Props {
  content: QuizContent;
  onChange: (next: QuizContent) => void;
}

export function QuizEditor({ content, onChange }: Props) {
  const questions = content.questions ?? [];

  const setQuestion = (i: number, patch: Partial<QuizQuestion>) => {
    const next = questions.slice();
    next[i] = { ...next[i], ...patch };
    onChange({ ...content, questions: next });
  };
  const removeQuestion = (i: number) =>
    onChange({ ...content, questions: questions.filter((_, idx) => idx !== i) });
  const addQuestion = () =>
    onChange({
      ...content,
      questions: [
        ...questions,
        { type: 'mcq', text: '', options: ['', ''], correctAnswer: 0 },
      ],
    });

  const setOption = (qi: number, oi: number, value: string) => {
    const q = questions[qi];
    const opts = (q.options ?? []).slice();
    opts[oi] = value;
    setQuestion(qi, { options: opts });
  };
  const addOption = (qi: number) => {
    const opts = [...(questions[qi].options ?? []), ''];
    setQuestion(qi, { options: opts });
  };
  const removeOption = (qi: number, oi: number) => {
    const q = questions[qi];
    const opts = (q.options ?? []).filter((_, idx) => idx !== oi);
    let correct = q.correctAnswer ?? 0;
    if (correct === oi) correct = 0;
    else if (correct > oi) correct -= 1;
    setQuestion(qi, { options: opts, correctAnswer: correct });
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Instructions to the candidate</Label>
        <Textarea
          rows={2}
          value={content.instructions ?? ''}
          onChange={(e) => onChange({ ...content, instructions: e.target.value })}
          placeholder="e.g. Answer every question. You may revisit any question before submitting."
          className="text-[11px]"
        />
      </div>

      <div className="flex items-end gap-3">
        <div className="space-y-1 w-32">
          <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
            Passing score % <HrOnlyBadge />
          </Label>
          <Input
            type="number"
            min={0}
            max={100}
            value={content.passingScore ?? ''}
            onChange={(e) => {
              const v = e.target.value;
              onChange({ ...content, passingScore: v === '' ? undefined : Number(v) });
            }}
            className="h-7 text-[11px]"
          />
        </div>
        <p className="text-[11px] text-muted-foreground pb-1.5">
          {questions.length} question{questions.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="space-y-3">
        {questions.map((q, qi) => (
          <div key={qi} className="rounded-md border p-3 space-y-2 bg-muted/20">
            <div className="flex items-start gap-2">
              <div className="flex items-center gap-1 mt-1 text-[10px] text-muted-foreground shrink-0">
                <GripVertical className="h-3 w-3" />
                Q{qi + 1}
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <select
                    value={q.type}
                    onChange={(e) => setQuestion(qi, { type: e.target.value as 'mcq' | 'open' })}
                    className="h-7 rounded-md border border-input bg-background px-2 text-[11px]"
                  >
                    <option value="mcq">Multiple choice</option>
                    <option value="open">Open-ended</option>
                  </select>
                  <Input
                    type="number"
                    min={0}
                    placeholder="Weight"
                    value={q.weight ?? ''}
                    onChange={(e) => {
                      const v = e.target.value;
                      setQuestion(qi, { weight: v === '' ? undefined : Number(v) });
                    }}
                    className="h-7 w-20 text-[11px]"
                  />
                </div>
                <Textarea
                  rows={2}
                  value={q.text}
                  onChange={(e) => setQuestion(qi, { text: e.target.value })}
                  placeholder="Question text…"
                  className="text-[11px]"
                />

                {q.type === 'mcq' && (
                  <div className="space-y-1.5">
                    <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
                      Options <HrOnlyBadge label="correct hidden from candidate" />
                    </Label>
                    {(q.options ?? []).map((opt, oi) => (
                      <div key={oi} className="flex items-center gap-1.5">
                        <input
                          type="radio"
                          name={`correct-${qi}`}
                          checked={q.correctAnswer === oi}
                          onChange={() => setQuestion(qi, { correctAnswer: oi })}
                          aria-label={`Mark option ${String.fromCharCode(65 + oi)} correct`}
                        />
                        <span className="text-[11px] w-5 text-muted-foreground">
                          {String.fromCharCode(65 + oi)}.
                        </span>
                        <Input
                          value={opt}
                          onChange={(e) => setOption(qi, oi, e.target.value)}
                          placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                          className="h-7 text-[11px] flex-1"
                        />
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          onClick={() => removeOption(qi, oi)}
                          disabled={(q.options ?? []).length <= 2}
                          aria-label="Remove option"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-7 text-[11px]"
                      onClick={() => addOption(qi)}
                    >
                      <Plus className="h-3 w-3 mr-1" /> Add option
                    </Button>
                  </div>
                )}

                {q.type === 'open' && (
                  <div className="space-y-2">
                    <div className="space-y-1">
                      <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
                        Model answer <HrOnlyBadge />
                      </Label>
                      <Textarea
                        rows={2}
                        value={q.modelAnswer ?? ''}
                        onChange={(e) => setQuestion(qi, { modelAnswer: e.target.value })}
                        placeholder="Reference answer the reviewer compares against."
                        className="text-[11px]"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
                        Expected keywords <HrOnlyBadge />
                      </Label>
                      <Input
                        value={(q.expectedKeywords ?? []).join(', ')}
                        onChange={(e) =>
                          setQuestion(qi, {
                            expectedKeywords: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        placeholder="comma, separated, keywords"
                        className="h-7 text-[11px]"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground flex items-center gap-1">
                    Explanation <HrOnlyBadge label="shown after submit" />
                  </Label>
                  <Textarea
                    rows={2}
                    value={q.explanation ?? ''}
                    onChange={(e) => setQuestion(qi, { explanation: e.target.value })}
                    placeholder="Why this answer is correct (optional)."
                    className="text-[11px]"
                  />
                </div>
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                onClick={() => removeQuestion(qi)}
                aria-label="Delete question"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
        <Button type="button" size="sm" variant="outline" className="h-8 text-[11px]" onClick={addQuestion}>
          <Plus className="h-3.5 w-3.5 mr-1" /> Add question
        </Button>
      </div>
    </div>
  );
}
