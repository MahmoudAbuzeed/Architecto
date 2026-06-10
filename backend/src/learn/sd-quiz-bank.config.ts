import { SD_BEGINNER_QUIZZES } from './sd-quiz-bank-beginner.config';
import { SD_INTERMEDIATE_QUIZZES } from './sd-quiz-bank-intermediate.config';
import { SD_ADVANCED_QUIZZES } from './sd-quiz-bank-advanced.config';

/**
 * Curated quiz bank for the SYSTEM_DESIGN flagship track.
 *
 * One quiz (5 questions) per topic, written against the topic's learning
 * objectives. Seeded into LearnQuiz/LearnQuizQuestion by
 * prisma/seed-sd-quizzes.ts; full-track coverage is enforced by
 * learn-config-validation.ts so a new topic without a quiz fails CI.
 */
export interface SdQuizQuestion {
  question: string;
  type: 'MCQ' | 'TRUE_FALSE';
  options: string[];
  correctAnswer: string;
  explanation: string;
  order: number;
}

export interface SdTopicQuiz {
  topicSlug: string;
  /** Lesson phase after which the quiz is offered (matches LearnQuiz.phase). */
  phase: number;
  questions: SdQuizQuestion[];
}

export const SD_QUIZ_BANK: SdTopicQuiz[] = [
  ...SD_BEGINNER_QUIZZES,
  ...SD_INTERMEDIATE_QUIZZES,
  ...SD_ADVANCED_QUIZZES,
];
