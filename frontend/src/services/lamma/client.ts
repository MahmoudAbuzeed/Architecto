import axios, { type InternalAxiosRequestConfig } from 'axios';
import api from '../api';
import { toast } from '../../lib/toast';
import { getApiErrorMessage, isCancelledRequest } from '../../lib/api-error';

/**
 * Lamma's API. In development Vite proxies `/lamma-api` to a local Lamma
 * backend; a build sets VITE_LAMMA_API_URL to the deployed one.
 */
export const LAMMA_API_URL =
  (import.meta.env.VITE_LAMMA_API_URL as string | undefined) || '/lamma-api';

/** Mint a new token this long before the current one expires. */
const RENEW_BEFORE_MS = 60_000;

interface MintedToken {
  token: string;
  expiresAt: string;
}

let current: { token: string; expiresAt: number } | null = null;
let minting: Promise<string> | null = null;

/** Raised when Architecto will not hand out a Lamma token (not an admin, offline). */
export class LammaAccessError extends Error {
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'LammaAccessError';
    this.status = status;
  }
}

/**
 * A token Architecto signs for its admins, accepted by Lamma's admin routes.
 * Kept in memory only and minted once for every caller waiting on it.
 */
export function lammaToken(): Promise<string> {
  if (current && current.expiresAt - Date.now() > RENEW_BEFORE_MS) {
    return Promise.resolve(current.token);
  }
  if (!minting) {
    minting = api
      .post<MintedToken>('/admin/lamma/token', undefined, {
        suppressErrorToast: true,
      })
      .then(({ data }) => {
        current = { token: data.token, expiresAt: Date.parse(data.expiresAt) };
        return data.token;
      })
      .catch((error: unknown) => {
        const info = getApiErrorMessage(error);
        throw new LammaAccessError(info.message, info.status);
      })
      .finally(() => {
        minting = null;
      });
  }
  return minting;
}

export function forgetLammaToken(): void {
  current = null;
}

type RetriableConfig = InternalAxiosRequestConfig & { _lammaRetried?: boolean };

const lamma = axios.create({
  baseURL: LAMMA_API_URL,
  headers: { 'Content-Type': 'application/json', 'Accept-Language': 'en' },
});

lamma.interceptors.request.use(async (config) => {
  config.headers.Authorization = `Bearer ${await lammaToken()}`;
  return config;
});

lamma.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (isCancelledRequest(error)) return Promise.reject(error);
    if (error instanceof LammaAccessError) {
      toast.error(`Lamma admin is unavailable: ${error.message}`);
      return Promise.reject(error);
    }
    const config = (error as { config?: RetriableConfig }).config;
    const info = getApiErrorMessage(error);
    // Lamma's own 401 never signs anyone out of Architecto: mint once more.
    if (info.status === 401 && config && !config._lammaRetried) {
      config._lammaRetried = true;
      forgetLammaToken();
      return lamma(config);
    }
    if (!config?.suppressErrorToast && info.status !== 404) {
      toast.error(
        info.status === undefined
          ? 'Cannot reach the Lamma server.'
          : info.status === 429
            ? 'Too many requests to Lamma — please slow down.'
            : info.message,
      );
    }
    return Promise.reject(error);
  },
);

export default lamma;

/** For tests: start from no token. */
export function resetLammaClient(): void {
  current = null;
  minting = null;
}
