import { ForbiddenException } from '@nestjs/common';

/**
 * Thrown when a user tries to start a topic that is still curriculum-locked for
 * them (skill assessment not done, topic above their level, or prerequisites
 * not met). The catalogue (getTopics) already marks these as `locked` and the
 * UI hides them, but a topic can still be reached via other paths — search
 * results, deep links, a direct POST — so the same rules are enforced here.
 *
 * Carries a distinct `code` so the client can explain *why* it's locked instead
 * of showing the "Upgrade to Pro" prompt: this is a progression gate, not a
 * paywall.
 */
export const TOPIC_LOCKED_CODE = 'TOPIC_LOCKED';

export class TopicLockedException extends ForbiddenException {
  constructor(
    message = 'This topic is locked. Keep progressing to unlock it.',
  ) {
    super({
      statusCode: 403,
      error: 'Topic Locked',
      code: TOPIC_LOCKED_CODE,
      message,
    });
  }
}
