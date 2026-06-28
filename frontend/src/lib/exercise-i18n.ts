/**
 * Localized UI chrome for inline learning exercises (InteractiveBlock).
 *
 * The AI generates the *content* (question, options, explanation) in the
 * learner's chosen language, but the surrounding chrome — labels, buttons,
 * score lines, the playful wrong-answer lead-in — used to be hardcoded
 * English. In an Arabic (or any non-English) lesson that English leaked
 * straight into the card. This module localizes that chrome.
 *
 * Scope: English + Arabic today. All Arabic variants (MSA + every dialect)
 * share one Modern-Standard-Arabic chrome set — UI chrome in فصحى reads
 * correctly to every Arabic speaker, and per-dialect button labels would be
 * noise. Languages without an entry fall back to English (unchanged behavior,
 * no regression) and can be added incrementally.
 */

import { isArabic } from './languages';

export interface ExerciseStrings {
  // ── Section labels ──
  quickCheck: string;
  wordBank: string;
  dragToOrder: string;
  codeChallenge: string;
  scenarioChallenge: string;
  debugChallenge: string;
  // ── Buttons ──
  continue: string;
  tryAgain: string;
  retry: string;
  edit: string;
  shareAndContinue: string;
  checkAnswers: string;
  checkOrder: string;
  checkForBugs: string;
  submitSolution: string;
  nextDecision: string;
  seeResults: string;
  showHint: string;
  hideHint: string;
  hint: string;
  showHints: string;
  hideHints: string;
  // ── Misc inline ──
  pick: string;
  editBelow: string;
  expected: string;
  missed: string;
  // ── Dynamic ──
  difficulty: (d: 'easy' | 'medium' | 'hard') => string;
  correctXp: (xp: number) => string;
  theAnswerIs: (answer: string) => string;
  fillPerfect: (slots: number, xp: number) => string;
  fillPartial: (correct: number, total: number, answers: string) => string;
  orderPerfect: string;
  orderCorrect: (order: string) => string;
  scenarioAllOptimal: (n: number) => string;
  scenarioPartial: (correct: number, total: number) => string;
  stepOf: (cur: number, total: number) => string;
  linesSelected: (n: number) => string;
  bugsToFind: (n: number) => string;
  foundBugs: (found: number, total: number) => string;
  falsePositives: (n: number) => string;
  bugsPerfect: string;
  codeSubmitted: string;
  hintXofY: (i: number, total: number) => string;
  lineLabel: (n: number) => string;
  hintN: (i: number) => string;
}

/** Encouraging, never-mean wrong-answer lead-ins, per language. */
export const WRONG_ANSWER_QUIPS_AR: string[] = [
  'تخمين جريء، لكنه غير صحيح.',
  'ليست هي — لكنك لن تنساها بعد اليوم.',
  'قريب، مثل الاتساق المُتدرّج (eventual consistency).',
  'حتى البيئة الإنتاجية تفشل أحيانًا.',
  'حدس جيد، لكنه الفرع الخطأ.',
];

const EN: ExerciseStrings = {
  quickCheck: 'Quick Check',
  wordBank: 'Word Bank',
  dragToOrder: 'Drag to Order',
  codeChallenge: 'Code Challenge',
  scenarioChallenge: 'Scenario Challenge',
  debugChallenge: 'Debug Challenge',
  continue: 'Continue',
  tryAgain: 'Try Again',
  retry: 'Retry',
  edit: 'Edit',
  shareAndContinue: 'Share & Continue',
  checkAnswers: 'Check Answers',
  checkOrder: 'Check Order',
  checkForBugs: 'Check for Bugs',
  submitSolution: 'Submit Solution',
  nextDecision: 'Next Decision',
  seeResults: 'See Results',
  showHint: 'Show hint',
  hideHint: 'Hide hint',
  hint: 'Hint',
  showHints: 'Show hints',
  hideHints: 'Hide hints',
  pick: 'Pick:',
  editBelow: 'Edit below',
  expected: 'Expected:',
  missed: 'missed',
  difficulty: (d) => d,
  correctXp: (xp) => `Correct! +${xp} XP ⚡`,
  theAnswerIs: (answer) => `The answer is "${answer}"`,
  fillPerfect: (slots, xp) => `Perfect! All ${slots} slots correct! +${xp} XP ⚡`,
  fillPartial: (correct, total, answers) => `${correct}/${total} correct. Answers: ${answers}`,
  orderPerfect: 'Perfect order! +10 XP ⚡',
  orderCorrect: (order) => `Correct order: ${order}`,
  scenarioAllOptimal: (n) => `All ${n} decisions optimal! +10 XP ⚡`,
  scenarioPartial: (correct, total) => `${correct}/${total} optimal decisions. Good thinking!`,
  stepOf: (cur, total) => `Step ${cur}/${total}`,
  linesSelected: (n) => `${n} line${n !== 1 ? 's' : ''} selected`,
  bugsToFind: (n) => `Click on lines you think contain bugs (${n} bugs to find)`,
  foundBugs: (found, total) => `Found ${found}/${total} bugs`,
  falsePositives: (n) => ` (${n} false positive${n > 1 ? 's' : ''})`,
  bugsPerfect: ' — Perfect! +15 XP ⚡',
  codeSubmitted: 'Submitted! +15 XP ⚡ Share your solution with the tutor by continuing the conversation.',
  hintXofY: (i, total) => `Hint ${i}/${total}`,
  lineLabel: (n) => `Line ${n}:`,
  hintN: (i) => `Hint ${i}:`,
};

const AR: ExerciseStrings = {
  quickCheck: 'اختبار سريع',
  wordBank: 'بنك الكلمات',
  dragToOrder: 'رتّب بالسحب',
  codeChallenge: 'تحدٍّ برمجي',
  scenarioChallenge: 'تحدّي سيناريو',
  debugChallenge: 'تحدّي تصحيح الأخطاء',
  continue: 'متابعة',
  tryAgain: 'حاول مرة أخرى',
  retry: 'أعد المحاولة',
  edit: 'تعديل',
  shareAndContinue: 'شارك وتابع',
  checkAnswers: 'تحقّق من الإجابات',
  checkOrder: 'تحقّق من الترتيب',
  checkForBugs: 'ابحث عن الأخطاء',
  submitSolution: 'أرسِل الحل',
  nextDecision: 'القرار التالي',
  seeResults: 'اعرض النتائج',
  showHint: 'أظهِر التلميح',
  hideHint: 'أخفِ التلميح',
  hint: 'تلميح',
  showHints: 'أظهِر التلميحات',
  hideHints: 'أخفِ التلميحات',
  pick: 'اختر:',
  editBelow: 'عدّل بالأسفل',
  expected: 'المتوقّع:',
  missed: 'فائت',
  difficulty: (d) => (d === 'easy' ? 'سهل' : d === 'hard' ? 'صعب' : 'متوسط'),
  correctXp: (xp) => `إجابة صحيحة! +${xp} نقطة خبرة ⚡`,
  theAnswerIs: (answer) => `الإجابة الصحيحة هي: «${answer}»`,
  fillPerfect: (slots, xp) => `ممتاز! جميع الفراغات الـ${slots} صحيحة! +${xp} نقطة خبرة ⚡`,
  fillPartial: (correct, total, answers) => `${correct}/${total} صحيحة. الإجابات: ${answers}`,
  orderPerfect: 'ترتيب مثالي! +10 نقاط خبرة ⚡',
  orderCorrect: (order) => `الترتيب الصحيح: ${order}`,
  scenarioAllOptimal: (n) => `جميع القرارات الـ${n} مثالية! +10 نقاط خبرة ⚡`,
  scenarioPartial: (correct, total) => `${correct}/${total} قرارات مثالية. تفكير جيّد!`,
  stepOf: (cur, total) => `الخطوة ${cur}/${total}`,
  linesSelected: (n) => `${n} سطر محدّد`,
  bugsToFind: (n) => `اضغط على الأسطر التي تظنّ أنها تحتوي على أخطاء (${n} أخطاء لإيجادها)`,
  foundBugs: (found, total) => `وجدت ${found}/${total} أخطاء`,
  falsePositives: (n) => ` (${n} إنذار خاطئ)`,
  bugsPerfect: ' — ممتاز! +15 نقطة خبرة ⚡',
  codeSubmitted: 'تم الإرسال! +15 نقطة خبرة ⚡ شارك حلّك مع المعلّم بمتابعة المحادثة.',
  hintXofY: (i, total) => `تلميح ${i}/${total}`,
  lineLabel: (n) => `السطر ${n}:`,
  hintN: (i) => `تلميح ${i}:`,
};

/** Resolve the exercise chrome strings + wrong-answer quip pool for a language. */
export function getExerciseStrings(lang?: string): {
  s: ExerciseStrings;
  wrongQuips: string[] | null;
} {
  if (lang && isArabic(lang)) {
    return { s: AR, wrongQuips: WRONG_ANSWER_QUIPS_AR };
  }
  return { s: EN, wrongQuips: null };
}
