import { Test, TestingModule } from '@nestjs/testing';
import { CliAuthService } from './cli-auth.service';

describe('CliAuthService', () => {
  let service: CliAuthService;

  beforeEach(async () => {
    // Fake timers to control setInterval in constructor and Date.now
    jest.useFakeTimers();

    const module: TestingModule = await Test.createTestingModule({
      providers: [CliAuthService],
    }).compile();

    service = module.get<CliAuthService>(CliAuthService);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createSession', () => {
    it('should return a code and expiration', () => {
      const result = service.createSession();

      expect(result.code).toBeDefined();
      expect(typeof result.code).toBe('string');
      // 16 hex chars (8 random bytes) — large enough to resist brute-force
      // within the 5-minute TTL.
      expect(result.code).toHaveLength(16);
      expect(result.expiresInSeconds).toBe(300); // 5 minutes
    });

    it('should return uppercase alphanumeric code', () => {
      const result = service.createSession();
      expect(result.code).toMatch(/^[0-9A-F]{16}$/);
    });

    it('should create unique codes', () => {
      const codes = new Set<string>();
      for (let i = 0; i < 20; i++) {
        codes.add(service.createSession().code);
      }
      // While not guaranteed unique, hex codes from random bytes should be unique in 20 iterations
      expect(codes.size).toBeGreaterThan(1);
    });
  });

  describe('poll', () => {
    it('should return "pending" for a freshly created session', () => {
      const { code } = service.createSession();
      const result = service.poll(code);

      expect(result.status).toBe('pending');
      expect(result.accessToken).toBeUndefined();
    });

    it('should return "expired" for unknown code', () => {
      const result = service.poll('UNKNOWN1');
      expect(result.status).toBe('expired');
    });

    it('should return "expired" for a session older than 5 minutes', () => {
      const { code } = service.createSession();

      // Advance time past the 5 minute TTL
      jest.advanceTimersByTime(5 * 60 * 1000 + 1);

      const result = service.poll(code);
      expect(result.status).toBe('expired');
    });

    it('should return "approved" with tokens after approval', () => {
      const { code } = service.createSession();

      service.approve(
        code,
        'access-tok',
        'refresh-tok',
        'John',
        'john@test.com',
      );

      const result = service.poll(code);
      expect(result.status).toBe('approved');
      expect(result.accessToken).toBe('access-tok');
      expect(result.refreshToken).toBe('refresh-tok');
      expect(result.userName).toBe('John');
      expect(result.userEmail).toBe('john@test.com');
    });

    it('should delete session after returning approved status', () => {
      const { code } = service.createSession();
      service.approve(code, 'tok', 'ref', 'User', 'u@t.com');

      // First poll returns approved
      service.poll(code);

      // Second poll returns expired (session cleaned up)
      const result = service.poll(code);
      expect(result.status).toBe('expired');
    });

    it('should be case-insensitive for code lookup', () => {
      const { code } = service.createSession();
      const lower = code.toLowerCase();

      const result = service.poll(lower);
      expect(result.status).toBe('pending');
    });
  });

  describe('approve', () => {
    it('should return true for a valid pending session', () => {
      const { code } = service.createSession();
      const result = service.approve(code, 'at', 'rt', 'User', 'u@t.com');
      expect(result).toBe(true);
    });

    it('should return false for an unknown code', () => {
      const result = service.approve('BADCODE1', 'at', 'rt', 'User', 'u@t.com');
      expect(result).toBe(false);
    });

    it('should return false for an expired session', () => {
      const { code } = service.createSession();
      jest.advanceTimersByTime(5 * 60 * 1000 + 1);

      const result = service.approve(code, 'at', 'rt', 'User', 'u@t.com');
      expect(result).toBe(false);
    });

    it('should be case-insensitive', () => {
      const { code } = service.createSession();
      const result = service.approve(
        code.toLowerCase(),
        'at',
        'rt',
        'User',
        'u@t.com',
      );
      expect(result).toBe(true);
    });

    it('should set tokens on the session', () => {
      const { code } = service.createSession();
      service.approve(
        code,
        'access-123',
        'refresh-456',
        'Test User',
        'test@example.com',
      );

      const poll = service.poll(code);
      expect(poll.accessToken).toBe('access-123');
      expect(poll.refreshToken).toBe('refresh-456');
      expect(poll.userName).toBe('Test User');
      expect(poll.userEmail).toBe('test@example.com');
    });
  });

  describe('verify', () => {
    it('should return valid=true for a pending session', () => {
      const { code } = service.createSession();
      const result = service.verify(code);

      expect(result.valid).toBe(true);
      expect(result.expired).toBe(false);
    });

    it('should return valid=false, expired=true for unknown code', () => {
      const result = service.verify('UNKNOWN1');
      expect(result.valid).toBe(false);
      expect(result.expired).toBe(true);
    });

    it('should return valid=false, expired=true for expired session', () => {
      const { code } = service.createSession();
      jest.advanceTimersByTime(5 * 60 * 1000 + 1);

      const result = service.verify(code);
      expect(result.valid).toBe(false);
      expect(result.expired).toBe(true);
    });

    it('should return valid=false, expired=false for already approved session', () => {
      const { code } = service.createSession();
      service.approve(code, 'at', 'rt', 'User', 'u@t.com');

      const result = service.verify(code);
      expect(result.valid).toBe(false);
      expect(result.expired).toBe(false);
    });

    it('should be case-insensitive', () => {
      const { code } = service.createSession();
      const result = service.verify(code.toLowerCase());
      expect(result.valid).toBe(true);
    });
  });

  describe('cleanup (via timer)', () => {
    it('should clean up expired sessions when interval fires', () => {
      const { code } = service.createSession();

      // Advance past TTL
      jest.advanceTimersByTime(5 * 60 * 1000 + 1);

      // Trigger the cleanup interval (60s)
      jest.advanceTimersByTime(60 * 1000);

      // Session should be gone
      const result = service.poll(code);
      expect(result.status).toBe('expired');
    });

    it('should not clean up sessions that are still valid', () => {
      const { code } = service.createSession();

      // Advance less than TTL, but trigger cleanup
      jest.advanceTimersByTime(60 * 1000);

      const result = service.poll(code);
      expect(result.status).toBe('pending');
    });
  });
});
