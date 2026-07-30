import { ConflictException } from '@nestjs/common';

/**
 * Thrown when the daily rep was already completed today. The
 * AllExceptionsFilter only forwards message/code/error, so no grading payload
 * rides along — clients handle this code by re-fetching /rep/home, whose
 * dailyRep.attempt carries the full existing grading.
 */
export const REP_ALREADY_COMPLETED_CODE = 'REP_ALREADY_COMPLETED';

export class RepAlreadyCompletedException extends ConflictException {
  constructor() {
    super({
      statusCode: 409,
      error: 'Rep Already Completed',
      code: REP_ALREADY_COMPLETED_CODE,
      message: "Today's rep is already done. Same time tomorrow?",
    });
  }
}

export const FOLLOW_UP_ALREADY_ANSWERED_CODE = 'FOLLOW_UP_ALREADY_ANSWERED';

export class FollowUpAlreadyAnsweredException extends ConflictException {
  constructor() {
    super({
      statusCode: 409,
      error: 'Follow-up Already Answered',
      code: FOLLOW_UP_ALREADY_ANSWERED_CODE,
      message: 'You already redeemed yourself on this one.',
    });
  }
}

export const PROBE_ALREADY_ANSWERED_CODE = 'PROBE_ALREADY_ANSWERED';

export class ProbeAlreadyAnsweredException extends ConflictException {
  constructor() {
    super({
      statusCode: 409,
      error: 'Probe Already Answered',
      code: PROBE_ALREADY_ANSWERED_CODE,
      message:
        'That probe was already answered — re-fetch /rep/home for the latest session state.',
    });
  }
}

export const REP_SESSION_COMPLETE_CODE = 'REP_SESSION_COMPLETE';

export class RepSessionCompleteException extends ConflictException {
  constructor() {
    super({
      statusCode: 409,
      error: 'Rep Session Complete',
      code: REP_SESSION_COMPLETE_CODE,
      message: 'This session is already wrapped up — nothing left to probe.',
    });
  }
}

export const REP_SESSION_EXPIRED_CODE = 'REP_SESSION_EXPIRED';

/**
 * Thrown when a probe lands on a session past its 24h TTL; the service lazily
 * finalizes the attempt first, so `final` reflects the frozen result. Note the
 * AllExceptionsFilter forwards only message/code/error — like
 * REP_ALREADY_COMPLETED, clients should branch on the code and re-fetch
 * /rep/home, whose attempt.session carries finalScore/finalVerdict.
 */
export class RepSessionExpiredException extends ConflictException {
  constructor(final: {
    score: number;
    scoreLabel: string;
    verdict: string | null;
  }) {
    super({
      statusCode: 409,
      error: 'Rep Session Expired',
      code: REP_SESSION_EXPIRED_CODE,
      message:
        'This session expired — your first answer was kept as the final score.',
      final,
    });
  }
}
