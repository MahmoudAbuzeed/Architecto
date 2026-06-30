import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LearnChallengePanel } from '@/components/learn/LearnChallengePanel';
import { QuizCard } from '@/components/learn/QuizCard';
import { SkillTree } from '@/components/learn/SkillTree';
import { FlashcardDeck } from '@/components/learn/FlashcardDeck';
import type { Flashcard } from '@/components/learn/FlashcardDeck';
import type { LearningTopic, LearnChallenge, QuizWithQuestions } from '@/types';
import { BookOpen, Target, CheckCircle } from 'lucide-react';
import { archieCopy } from '@/lib/archie-copy';

export type LearnSidebarTab =
  | 'objectives'
  | 'challenges'
  | 'quiz'
  | 'skilltree'
  | 'flashcards';

interface LearnSidebarProps {
  topicInfo: LearningTopic;
  categoryTopics: LearningTopic[];
  learnChallenges: LearnChallenge[];
  learnQuiz: QuizWithQuestions | null;
  flashcards: Flashcard[];
  /** True once the flashcards request settled — distinguishes "loading" from "none exist". */
  flashcardsLoaded?: boolean;
  activeTab: LearnSidebarTab;
  onTabChange: (tab: LearnSidebarTab) => void;
  onChallengeAccepted: (challengeId: string, xp: number, totalTestCases: number) => void;
  onQuizCompleted: (score: number, total: number) => void;
  className?: string;
}

export function LearnSidebar({
  topicInfo,
  categoryTopics,
  learnChallenges,
  learnQuiz,
  flashcards,
  flashcardsLoaded,
  activeTab,
  onTabChange,
  onChallengeAccepted,
  onQuizCompleted,
  className,
}: LearnSidebarProps) {
  return (
    <div
      className={`shrink-0 overflow-y-auto border-l bg-muted/20 flex flex-col min-h-0 ${className ?? 'w-80'}`}
    >
      <Tabs
        value={activeTab}
        onValueChange={(v) => onTabChange(v as LearnSidebarTab)}
        className="flex flex-col flex-1 min-h-0"
      >
        <TabsList className="w-full rounded-none border-b h-9 shrink-0 gap-0">
          <TabsTrigger value="objectives" className="flex-1 text-[10px] h-8 px-1">
            Goals
          </TabsTrigger>
          {learnChallenges.length > 0 && (
            <TabsTrigger value="challenges" className="flex-1 text-[10px] h-8 px-1">
              Code{' '}
              {learnChallenges.filter((c) => c.userSubmission?.status === 'ACCEPTED')
                .length > 0 && <span className="ml-0.5 text-green-500">✓</span>}
            </TabsTrigger>
          )}
          {learnQuiz && (
            <TabsTrigger value="quiz" className="flex-1 text-[10px] h-8 px-1">
              Quiz {learnQuiz.userAttempt && <span className="ml-0.5 text-green-500">✓</span>}
            </TabsTrigger>
          )}
          <TabsTrigger value="skilltree" className="flex-1 text-[10px] h-8 px-1">
            🌳 Tree
          </TabsTrigger>
          <TabsTrigger value="flashcards" className="flex-1 text-[10px] h-8 px-1">
            🃏 Cards
          </TabsTrigger>
        </TabsList>

        <TabsContent value="objectives" className="flex-1 overflow-y-auto p-4 mt-0">
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-sm flex items-center gap-2 mb-1">
                <BookOpen className="h-4 w-4 text-primary" />
                {topicInfo.title}
              </h3>
              <p className="text-xs text-muted-foreground">{topicInfo.description}</p>
            </div>
            <div>
              <h4 className="text-xs font-medium uppercase text-muted-foreground mb-2 flex items-center gap-1.5">
                <Target className="h-3.5 w-3.5" />
                Learning Objectives
              </h4>
              <ul className="space-y-2">
                {topicInfo.learningObjectives.map((obj, i) => (
                  <li
                    key={i}
                    className="text-xs text-muted-foreground flex items-start gap-2"
                  >
                    <CheckCircle className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0 mt-0.5" />
                    {obj}
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-2 border-t">
              <p className="text-xs text-muted-foreground">
                Estimated time: {topicInfo.estimatedMinutes} minutes
              </p>
            </div>
          </div>
        </TabsContent>

        {learnChallenges.length > 0 && (
          <TabsContent
            value="challenges"
            className="flex-1 overflow-y-auto p-3 mt-0 space-y-3"
          >
            {learnChallenges.map((challenge) => (
              <LearnChallengePanel
                key={challenge.id}
                challenge={challenge}
                onSolved={(xp) =>
                  onChallengeAccepted(challenge.id, xp, challenge.testCases.length)
                }
              />
            ))}
          </TabsContent>
        )}

        {learnQuiz && (
          <TabsContent value="quiz" className="flex-1 overflow-y-auto p-3 mt-0">
            <QuizCard
              quiz={learnQuiz}
              onComplete={(result) => onQuizCompleted(result.score, result.total)}
            />
          </TabsContent>
        )}

        <TabsContent
          value="skilltree"
          className="flex-1 min-h-0 mt-0 p-0 flex flex-col"
          style={{ overflow: 'hidden' }}
        >
          {categoryTopics.length > 0 ? (
            <SkillTree
              topics={categoryTopics}
              currentSlug={topicInfo.slug}
              categoryName={topicInfo.category
                .replace(/_/g, ' ')
                .replace(/\b\w/g, (c) => c.toUpperCase())}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-xs text-muted-foreground p-4 text-center">
              Loading skill tree...
            </div>
          )}
        </TabsContent>

        <TabsContent
          value="flashcards"
          className="flex-1 min-h-0 mt-0 p-0"
          style={{ overflow: 'hidden' }}
        >
          {flashcards.length > 0 ? (
            <FlashcardDeck
              cards={flashcards}
              title={`${topicInfo.title} Flashcards`}
            />
          ) : flashcardsLoaded ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-2">
              <span className="text-3xl">🃏</span>
              <p className="text-sm font-medium">{archieCopy('flashcardsEmpty')}</p>
              <p className="text-xs text-muted-foreground">
                Ask the tutor in the chat for a quick review quiz instead.
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-2">
              <span className="text-3xl">🃏</span>
              <p className="text-sm font-medium">{archieCopy('flashcardsLoading')}</p>
              <p className="text-xs text-muted-foreground">
                AI-generated flashcards for this topic are loading.
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
