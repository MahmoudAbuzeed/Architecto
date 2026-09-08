import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axios, { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';

const toastMock = vi.hoisted(() => ({
  error: vi.fn(),
  success: vi.fn(),
  info: vi.fn(),
}));
vi.mock('../lib/toast', () => ({ toast: toastMock }));

import api from './api';

/**
 * The response interceptor is the app-wide error safety net. These tests pin
 * the one distinction it must get right for response-less errors: a request
 * the client itself cancelled (AbortController) is silent, while a genuine
 * network failure still toasts.
 */
describe('api response interceptor — cancellation vs network errors', () => {
  let adapter: AxiosAdapter;
  const originalAdapter = api.defaults.adapter;

  beforeEach(() => {
    toastMock.error.mockClear();
    toastMock.info.mockClear();
    api.defaults.adapter = (config) => adapter(config);
  });

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
  });

  it('does not toast when the adapter reports a mid-flight cancellation', async () => {
    // Mirrors what the xhr/fetch adapters do when `signal` fires mid-request.
    adapter = () => Promise.reject(new axios.CanceledError('canceled'));

    const p = api.post('/tts/synthesize', { text: 'hi' }, { responseType: 'blob' });

    await expect(p).rejects.toSatisfy((e: unknown) => axios.isCancel(e));
    expect(toastMock.error).not.toHaveBeenCalled();
    expect(toastMock.info).not.toHaveBeenCalled();
  });

  it('does not toast when the request is aborted before dispatch', async () => {
    adapter = () => new Promise(() => {}); // never reached — axios throws first
    const controller = new AbortController();
    controller.abort();

    const p = api.get('/anything', { signal: controller.signal });

    await expect(p).rejects.toSatisfy((e: unknown) => axios.isCancel(e));
    expect(toastMock.error).not.toHaveBeenCalled();
  });

  it('still toasts a genuine network failure (no response, not cancelled)', async () => {
    adapter = (config: InternalAxiosRequestConfig) =>
      Promise.reject(new AxiosError('Network Error', AxiosError.ERR_NETWORK, config));

    await expect(api.get('/anything')).rejects.toBeInstanceOf(AxiosError);
    expect(toastMock.error).toHaveBeenCalledWith('Network error. Please check your connection.');
  });

  it('honours suppressErrorToast for a genuine network failure', async () => {
    adapter = (config: InternalAxiosRequestConfig) =>
      Promise.reject(new AxiosError('Network Error', AxiosError.ERR_NETWORK, config));

    await expect(api.get('/anything', { suppressErrorToast: true })).rejects.toBeInstanceOf(
      AxiosError,
    );
    expect(toastMock.error).not.toHaveBeenCalled();
  });
});
