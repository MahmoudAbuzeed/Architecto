import { describe, expect, it } from 'vitest';
import axios, { AxiosError } from 'axios';
import { CANCELLED_REQUEST_CODE, getApiErrorMessage, isCancelledRequest } from './api-error';

describe('isCancelledRequest', () => {
  it('recognises an axios CanceledError', () => {
    const err = new axios.CanceledError('canceled');
    expect(axios.isCancel(err)).toBe(true);
    expect(isCancelledRequest(err)).toBe(true);
  });

  it('recognises a raw fetch AbortError', () => {
    const err = new DOMException('The operation was aborted.', 'AbortError');
    expect(isCancelledRequest(err)).toBe(true);
  });

  it('does not flag a real network failure', () => {
    const err = new AxiosError('Network Error', AxiosError.ERR_NETWORK);
    expect(isCancelledRequest(err)).toBe(false);
  });

  it('does not flag null / plain errors', () => {
    expect(isCancelledRequest(null)).toBe(false);
    expect(isCancelledRequest(new Error('boom'))).toBe(false);
  });
});

describe('getApiErrorMessage', () => {
  it('labels a cancelled request as cancelled, not as a network error', () => {
    const info = getApiErrorMessage(new axios.CanceledError('canceled'));
    expect(info.code).toBe(CANCELLED_REQUEST_CODE);
    expect(info.status).toBeUndefined();
    expect(info.message).not.toMatch(/network/i);
  });

  it('still labels a response-less axios failure as a network error', () => {
    const info = getApiErrorMessage(new AxiosError('Network Error', AxiosError.ERR_NETWORK));
    expect(info.message).toBe('Network error. Please check your connection.');
    expect(info.status).toBeUndefined();
  });

  it('prefers the server message when a response exists', () => {
    const info = getApiErrorMessage({
      response: { status: 400, data: { message: ['a is required', 'b is required'] } },
    });
    expect(info.status).toBe(400);
    expect(info.message).toBe('a is required; b is required');
  });
});
