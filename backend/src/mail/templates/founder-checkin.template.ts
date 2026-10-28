import { escapeHtml } from '../mail-layout';
import type { PlainTemplate } from './types';

/**
 * Founder check-in emails for dormant users. Modeled on the "founder asks why"
 * pattern: short, plain, one question with four numbered answers, reply-able.
 * The goal is a reply (which lands in FOUNDER_REPLY_TO), not a click.
 *
 * Two cohorts (see lifecycle/dormant-cohorts.ts):
 *   - activation: signed up, never started a lesson/design/rep
 *   - winback:    did use it, then went quiet
 *
 * `text` is the source of truth; `bodyHtml` is the same paragraphs as <p>s.
 * No marketing voice, no model/provider names (see marketing feedback memory).
 */

interface FounderCheckinBase {
  name: string;
  founderName: string;
  frontendUrl: string;
}

export interface ActivationCheckinInput extends FounderCheckinBase {
  daysSinceSignup: number;
}

export interface WinbackCheckinInput extends FounderCheckinBase {
  daysQuiet: number;
  sessionCount: number;
}

/** "Mahmoud Abuzeed" → "Mahmoud"; empty/odd names → "there". */
export function firstName(name: string | null | undefined): string {
  const first = (name ?? '').trim().split(/\s+/)[0] ?? '';
  return first.length > 0 && first.length <= 30 ? first : 'there';
}

function linkify(escaped: string): string {
  // Trailing sentence punctuation stays outside the link ("…/learn, pick…").
  return escaped.replace(/https?:\/\/[^\s<]+/g, (match) => {
    const url = match.replace(/[.,;:!?)]+$/, '');
    const tail = match.slice(url.length);
    return `<a href="${url}" style="color:#4f46e5;text-decoration:underline">${url}</a>${tail}`;
  });
}

function renderPlain(subject: string, paragraphs: string[]): PlainTemplate {
  return {
    subject,
    text: paragraphs.join('\n\n'),
    bodyHtml: paragraphs
      .map(
        (p) =>
          `<p style="margin:0 0 18px">${linkify(escapeHtml(p)).replace(/\n/g, '<br>')}</p>`,
      )
      .join('\n'),
  };
}

function signature(founderName: string): string {
  return `${founderName}\nFounder of Architecto`;
}

export function activationCheckinTemplate(
  input: ActivationCheckinInput,
): PlainTemplate {
  const first = firstName(input.name);
  const days = Math.max(1, Math.floor(input.daysSinceSignup));
  const when = days === 1 ? 'yesterday' : `${days} days ago`;
  return renderPlain('quick question about Architecto', [
    `Hey ${first}, ${input.founderName} here, founder of Architecto.`,
    `You signed up ${when} but haven't started a lesson or a design yet, and I'd genuinely like to know why. Not to guilt you into anything: your answer decides what I fix next.`,
    'Was it one of these?',
    [
      "1. You didn't know where to start",
      '2. The app felt confusing',
      "3. You weren't sure what's actually free",
      "4. You just haven't had time yet",
    ].join('\n'),
    'Reply with a number (or a sentence, even better). I read every answer.',
    `And if the answer is "didn't know where to start": open ${input.frontendUrl}/learn and pick any topic. Architecto teaches it on a whiteboard, then lets you build it. Your free lessons are still on your account.`,
    signature(input.founderName),
  ]);
}

export function winbackCheckinTemplate(
  input: WinbackCheckinInput,
): PlainTemplate {
  const first = firstName(input.name);
  const days = Math.max(1, Math.floor(input.daysQuiet));
  const sessions = Math.max(1, input.sessionCount);
  const tried =
    sessions === 1
      ? 'You tried Architecto once'
      : `You used Architecto ${sessions} times`;
  return renderPlain('did Architecto stop being useful?', [
    `Hey ${first}, ${input.founderName} here, founder of Architecto.`,
    `${tried}, then went quiet about ${days} days ago. I'd like to know what happened. Not a sales pitch: your answer decides what I fix next.`,
    'Was it one of these?',
    [
      '1. You got what you needed (tell me what it was!)',
      '2. Something was confusing or broken',
      '3. You hit a daily limit or a paywall',
      '4. Life got busy',
    ].join('\n'),
    'Reply with a number (or a sentence, even better). I read every answer.',
    `Your progress is exactly where you left it: ${input.frontendUrl}/learn`,
    signature(input.founderName),
  ]);
}
