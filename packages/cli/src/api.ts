import fetch from './fetch.js';
import { getToken, getApiUrl } from './auth.js';
import type { ProjectReport } from './scanner.js';

export interface SubmitResult {
  sessionId: string;
  reportId: string;
  overallScore?: number | null;
  scores?: Record<string, number | null> | null;
}

export async function submitReport(report: ProjectReport): Promise<SubmitResult> {
  const token = getToken();
  if (!token) {
    throw new Error('Not authenticated. Run `architecto-cli login` first.');
  }

  const apiUrl = getApiUrl();
  const response = await fetch(`${apiUrl}/analyze/report`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(report),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Authentication expired. Run `architecto-cli login` again.');
    }
    const body = await response.text();
    throw new Error(`Failed to submit report (${response.status}): ${body}`);
  }

  return response.json() as Promise<SubmitResult>;
}

export async function whoami(): Promise<{ email: string; name: string }> {
  const token = getToken();
  if (!token) {
    throw new Error('Not authenticated. Run `architecto-cli login` first.');
  }

  const apiUrl = getApiUrl();
  const response = await fetch(`${apiUrl}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch user info. Token may be expired.');
  }

  return response.json() as Promise<{ email: string; name: string }>;
}

// ─── CLI Device Auth Flow ───────────────────────────────────────────

export interface CliCodeResponse {
  code: string;
  expiresInSeconds: number;
}

export interface PollResponse {
  status: 'pending' | 'approved' | 'expired';
  accessToken?: string;
  refreshToken?: string;
  userName?: string;
  userEmail?: string;
}

/**
 * Request a new CLI auth code from the backend.
 */
export async function createCliCode(apiUrl: string): Promise<CliCodeResponse> {
  const response = await fetch(`${apiUrl}/auth/cli/code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Failed to create auth code (${response.status})`);
  }

  return response.json() as Promise<CliCodeResponse>;
}

/**
 * Poll the backend to check if the user has approved the CLI session.
 */
export async function pollCliCode(apiUrl: string, code: string): Promise<PollResponse> {
  const response = await fetch(`${apiUrl}/auth/cli/poll/${code}`);

  if (!response.ok) {
    throw new Error(`Failed to poll auth status (${response.status})`);
  }

  return response.json() as Promise<PollResponse>;
}
