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
