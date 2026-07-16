import { lazy, Suspense, type Ref } from 'react';
import { CodingWorkspace } from '@/components/code/CodingWorkspace';
import { InterviewResultPanel } from '@/components/interview/InterviewResultPanel';
import type { WhiteboardHandle } from '@/components/interview/InterviewWhiteboard';
import { Badge } from '@/components/ui/badge';
import type { InterviewResult } from '@/types';
import { Loader2, Trophy, Code2, PenTool, MessageSquare } from 'lucide-react';

const InterviewWhiteboard = lazy(() =>
  import('@/components/interview/InterviewWhiteboard').then((m) => ({
    default: m.InterviewWhiteboard,
  })),
);

interface CodingQuestionInfo {
  questionId: string | null;
  starterCode?: Record<string, string>;
  functionSignature?: string | null;
  constraints?: string | null;
  examples?: { input: string; output: string; explanation?: string }[];
}

interface InterviewRightPanelProps {
  sessionId: string;
  interviewResult: InterviewResult | null;
  isCodingInterview: boolean;
  isWhiteboardInterview: boolean;
  codingQuestionInfo: CodingQuestionInfo | null;
  whiteboardRef: Ref<WhiteboardHandle>;
}

export function InterviewRightPanel({
  sessionId,
  interviewResult,
  isCodingInterview,
  isWhiteboardInterview,
  codingQuestionInfo,
  whiteboardRef,
}: InterviewRightPanelProps) {
  if (interviewResult?.completedAt) {
    return (
      <>
        <div className="flex items-center gap-2 px-3 py-1.5 border-b bg-emerald-500/5 shrink-0">
          <Trophy className="h-3.5 w-3.5 text-yellow-500" />
          <span className="text-xs font-medium text-foreground">Interview Results</span>
          <Badge
            variant="outline"
            className="text-[10px] ml-auto bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
          >
            Completed
          </Badge>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
          <InterviewResultPanel result={interviewResult} />
        </div>
      </>
    );
  }

  if (isCodingInterview && codingQuestionInfo) {
    return (
      <>
        <div className="flex items-center gap-2 px-3 py-1.5 border-b bg-blue-500/5 shrink-0">
          <Code2 className="h-3.5 w-3.5 text-blue-500" />
          <span className="text-xs font-medium text-foreground">Code Editor</span>
          <span className="text-[10px] text-muted-foreground/60 hidden sm:inline">
            — Write and test your solution
          </span>
        </div>
        <div className="flex-1 min-h-0">
          <CodingWorkspace
            questionId={codingQuestionInfo.questionId}
            sessionId={sessionId}
            starterCode={codingQuestionInfo.starterCode}
            functionSignature={codingQuestionInfo.functionSignature}
            constraints={codingQuestionInfo.constraints}
            examples={codingQuestionInfo.examples}
          />
        </div>
      </>
    );
  }

  if (isWhiteboardInterview) {
    return (
      <>
        <div className="flex items-center gap-2 px-3 py-1.5 border-b bg-muted/30 shrink-0">
          <PenTool className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs font-medium text-muted-foreground">Whiteboard</span>
          <span className="text-[10px] text-muted-foreground/60 hidden sm:inline">
            — Draw your architecture diagrams here
          </span>
        </div>
        <div className="flex-1 min-h-0">
          <Suspense
            fallback={
              <div className="flex items-center justify-center h-full">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            }
          >
            <InterviewWhiteboard ref={whiteboardRef} sessionId={sessionId} />
          </Suspense>
        </div>
      </>
    );
  }

  // Safety fallback. A conversational interview (QA, product, agile, behavioral,
  // most engineering topics) is neither coding nor whiteboard — SessionPage
  // renders those full-width in the chat, so this panel normally isn't shown for
  // them. Never render a bare infinite spinner here: unmapped categories used to
  // fall through to one, leaving the panel "stuck loading" forever.
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-2 px-6 text-center">
      <MessageSquare className="h-5 w-5 text-muted-foreground/60" />
      <p className="text-xs text-muted-foreground">
        This interview happens in the conversation on the left.
      </p>
    </div>
  );
}
