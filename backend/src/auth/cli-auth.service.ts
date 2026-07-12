import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';

interface PendingCliSession {
  code: string;
  createdAt: number;
  /** Set once the user approves in the browser */
  accessToken?: string;
  refreshToken?: string;
  userName?: string;
  userEmail?: string;
}

/** CLI auth sessions expire after 5 minutes */
const SESSION_TTL_MS = 5 * 60 * 1000;

/** Clean up old sessions every 60 seconds */
const CLEANUP_INTERVAL_MS = 60 * 1000;

@Injectable()
export class CliAuthService {
  private readonly logger = new Logger(CliAuthService.name);
  private sessions = new Map<string, PendingCliSession>();

  constructor() {
    // Periodically clean up expired sessions
    setInterval(() => this.cleanup(), CLEANUP_INTERVAL_MS);
  }

  /**
   * Create a new CLI auth session. Returns a short user-friendly code.
   */
  createSession(): { code: string; expiresInSeconds: number } {
    // 16 hex chars (8 random bytes) — a large enough space that the code can't be
    // brute-forced within the 5-minute TTL, while still displayable for approval.
    const code = crypto.randomBytes(8).toString('hex').toUpperCase();

    this.sessions.set(code, {
      code,
      createdAt: Date.now(),
    });

    this.logger.log(`CLI auth session created: ${code}`);

    return {
      code,
      expiresInSeconds: Math.floor(SESSION_TTL_MS / 1000),
    };
  }

  /**
   * Check if a CLI session has been approved (called by CLI polling).
   */
  poll(code: string): {
    status: 'pending' | 'approved' | 'expired';
    accessToken?: string;
    refreshToken?: string;
    userName?: string;
    userEmail?: string;
  } {
    const session = this.sessions.get(code.toUpperCase());

    if (!session) {
      return { status: 'expired' };
    }

    if (Date.now() - session.createdAt > SESSION_TTL_MS) {
      this.sessions.delete(code.toUpperCase());
      return { status: 'expired' };
    }

    if (session.accessToken) {
      // Approved — return tokens and clean up
      const result = {
        status: 'approved' as const,
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
        userName: session.userName,
        userEmail: session.userEmail,
      };
      this.sessions.delete(code.toUpperCase());
      return result;
    }

    return { status: 'pending' };
  }

  /**
   * Approve a CLI session (called by the web frontend after user confirms).
   * Returns true if the session was found and approved.
   */
  approve(
    code: string,
    accessToken: string,
    refreshToken: string,
    userName: string,
    userEmail: string,
  ): boolean {
    const session = this.sessions.get(code.toUpperCase());

    if (!session) {
      return false;
    }

    if (Date.now() - session.createdAt > SESSION_TTL_MS) {
      this.sessions.delete(code.toUpperCase());
      return false;
    }

    session.accessToken = accessToken;
    session.refreshToken = refreshToken;
    session.userName = userName;
    session.userEmail = userEmail;

    this.logger.log(`CLI auth session approved: ${code} for ${userEmail}`);
    return true;
  }

  /**
   * Verify that a code exists and is still pending (used by the approve page).
   */
  verify(code: string): { valid: boolean; expired: boolean } {
    const session = this.sessions.get(code.toUpperCase());

    if (!session) {
      return { valid: false, expired: true };
    }

    if (Date.now() - session.createdAt > SESSION_TTL_MS) {
      this.sessions.delete(code.toUpperCase());
      return { valid: false, expired: true };
    }

    if (session.accessToken) {
      // Already approved
      return { valid: false, expired: false };
    }

    return { valid: true, expired: false };
  }

  private cleanup() {
    const now = Date.now();
    let cleaned = 0;
    for (const [code, session] of this.sessions) {
      if (now - session.createdAt > SESSION_TTL_MS) {
        this.sessions.delete(code);
        cleaned++;
      }
    }
    if (cleaned > 0) {
      this.logger.debug(`Cleaned up ${cleaned} expired CLI auth sessions`);
    }
  }
}
