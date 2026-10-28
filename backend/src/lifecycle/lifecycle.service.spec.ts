import { LifecycleService } from './lifecycle.service';
import { cohortWhere, daysBetween, LIFECYCLE_WINDOWS } from './dormant-cohorts';

type AnyFn = jest.Mock;

function makeService() {
  const prisma = {
    user: {
      findMany: jest.fn() as AnyFn,
      updateMany: jest.fn() as AnyFn,
      count: jest.fn() as AnyFn,
      findUnique: jest.fn() as AnyFn,
    },
  };
  const mail = {
    sendActivationCheckinEmail: jest.fn().mockResolvedValue(undefined),
    sendWinbackCheckinEmail: jest.fn().mockResolvedValue(undefined),
  };
  const flags = { isExplicitlyEnabled: jest.fn().mockReturnValue(true) };
  const service = new LifecycleService(
    prisma as never,
    mail as never,
    flags as never,
  );
  return { service, prisma, mail, flags };
}

// 10:30 UTC — users on UTC are at their send hour; Cairo (UTC+2 in Oct) is at 12.
const NOW = new Date('2026-10-24T10:30:00Z');

function user(over: Record<string, unknown> = {}) {
  return {
    id: 'u1',
    email: 'ann@example.com',
    name: 'Ann Lee',
    timezone: 'UTC',
    createdAt: new Date('2026-10-20T09:00:00Z'),
    lastLoginAt: null,
    signupSource: null,
    learningRemindersEnabled: true,
    emailUnsubscribeToken: 'tok-1',
    activationCheckinSentAt: null,
    winbackCheckinSentAt: null,
    subscription: null,
    _count: { sessions: 0 },
    sessions: [],
    repAttempts: [],
    ...over,
  };
}

describe('cohortWhere', () => {
  it('never-activated: ≥3d old, no sessions, no reps; sending adds opt-in + unsent + max age', () => {
    const list = cohortWhere('never-activated', NOW, { forSending: false });
    expect(list.sessions).toEqual({ none: {} });
    expect(list.repAttempts).toEqual({ none: {} });
    expect(list.isAdmin).toBe(false);
    expect((list.createdAt as { lte: Date }).lte.toISOString()).toBe('2026-10-21T10:30:00.000Z');
    expect((list.createdAt as { gte?: Date }).gte).toBeUndefined();
    expect(list.activationCheckinSentAt).toBeUndefined();

    const send = cohortWhere('never-activated', NOW, { forSending: true });
    expect((send.createdAt as { gte: Date }).gte.toISOString()).toBe('2026-09-24T10:30:00.000Z');
    expect(send.learningRemindersEnabled).toBe(true);
    expect(send.activationCheckinSentAt).toBeNull();
  });

  it('went-quiet: activated, idle ≥14d; sending additionally requires activity within 90d', () => {
    const list = cohortWhere('went-quiet', NOW, { forSending: false });
    expect(Array.isArray(list.AND)).toBe(true);
    expect((list.AND as unknown[]).length).toBe(4);
    const send = cohortWhere('went-quiet', NOW, { forSending: true });
    expect((send.AND as unknown[]).length).toBe(5);
    expect(send.winbackCheckinSentAt).toBeNull();
  });
});

describe('LifecycleService.runCheckins', () => {
  it('sends only at the local send hour, claiming the stamp before sending', async () => {
    const { service, prisma, mail } = makeService();
    prisma.user.findMany
      .mockResolvedValueOnce([
        user({ id: 'utc', timezone: 'UTC' }),
        user({ id: 'cairo', timezone: 'Africa/Cairo', email: 'c@example.com' }),
        user({ id: 'badtz', timezone: 'Not/AZone', email: 'b@example.com' }),
      ])
      .mockResolvedValueOnce([]);
    prisma.user.updateMany.mockResolvedValue({ count: 1 });

    const res = await service.runCheckins(NOW);

    expect(res['never-activated']).toEqual({
      candidates: 3,
      sent: 2, // UTC + invalid tz (falls back to UTC); Cairo is at 12:30
      notLocalHour: 1,
      alreadyClaimed: 0,
      failed: 0,
    });
    expect(prisma.user.updateMany).toHaveBeenCalledWith({
      where: { id: 'utc', activationCheckinSentAt: null },
      data: { activationCheckinSentAt: NOW },
    });
    expect(mail.sendActivationCheckinEmail).toHaveBeenCalledTimes(2);
    expect(mail.sendActivationCheckinEmail).toHaveBeenCalledWith({
      to: 'ann@example.com',
      name: 'Ann Lee',
      unsubscribeToken: 'tok-1',
      daysSinceSignup: 4,
    });
    // claim happens before send
    const claimOrder = prisma.user.updateMany.mock.invocationCallOrder[0];
    const sendOrder = mail.sendActivationCheckinEmail.mock.invocationCallOrder[0];
    expect(claimOrder).toBeLessThan(sendOrder);
  });

  it('does not send when another instance already claimed the stamp', async () => {
    const { service, prisma, mail } = makeService();
    prisma.user.findMany.mockResolvedValueOnce([user()]).mockResolvedValueOnce([]);
    prisma.user.updateMany.mockResolvedValue({ count: 0 });

    const res = await service.runCheckins(NOW);

    expect(res['never-activated'].alreadyClaimed).toBe(1);
    expect(mail.sendActivationCheckinEmail).not.toHaveBeenCalled();
  });

  it('went-quiet: days quiet is measured from the most recent activity signal', async () => {
    const { service, prisma, mail } = makeService();
    prisma.user.findMany.mockResolvedValueOnce([]).mockResolvedValueOnce([
      user({
        id: 'q',
        createdAt: new Date('2026-08-01T00:00:00Z'),
        lastLoginAt: new Date('2026-09-20T00:00:00Z'),
        sessions: [{ createdAt: new Date('2026-10-04T10:00:00Z') }], // newest signal → 20d
        repAttempts: [{ createdAt: new Date('2026-09-01T00:00:00Z') }],
        _count: { sessions: 7 },
      }),
    ]);
    prisma.user.updateMany.mockResolvedValue({ count: 1 });

    const res = await service.runCheckins(NOW);

    expect(res['went-quiet'].sent).toBe(1);
    expect(prisma.user.updateMany).toHaveBeenCalledWith({
      where: { id: 'q', winbackCheckinSentAt: null },
      data: { winbackCheckinSentAt: NOW },
    });
    expect(mail.sendWinbackCheckinEmail).toHaveBeenCalledWith(
      expect.objectContaining({ daysQuiet: 20, sessionCount: 7 }),
    );
  });

  it('a failed send is counted, logged and NOT retried (stamp stays)', async () => {
    const { service, prisma, mail } = makeService();
    prisma.user.findMany.mockResolvedValueOnce([user()]).mockResolvedValueOnce([]);
    prisma.user.updateMany.mockResolvedValue({ count: 1 });
    mail.sendActivationCheckinEmail.mockRejectedValueOnce(new Error('smtp down'));

    const res = await service.runCheckins(NOW);

    expect(res['never-activated']).toMatchObject({ sent: 0, failed: 1 });
    expect(prisma.user.updateMany).toHaveBeenCalledTimes(1);
  });
});

describe('LifecycleService.sendPreviewTo', () => {
  it('emails the admin with the cohort template and stamps nothing', async () => {
    const { service, prisma, mail } = makeService();
    prisma.user.findUnique.mockResolvedValue({
      email: 'admin@example.com',
      name: 'Mahmoud A',
      emailUnsubscribeToken: 'adm',
    });
    const r = await service.sendPreviewTo('admin-id', 'went-quiet');
    expect(r).toEqual({ cohort: 'went-quiet', sentTo: 'admin@example.com' });
    expect(mail.sendWinbackCheckinEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'admin@example.com',
        daysQuiet: LIFECYCLE_WINDOWS.quiet.minDays,
      }),
    );
    expect(prisma.user.updateMany).not.toHaveBeenCalled();
  });
});

describe('daysBetween', () => {
  it('floors and never goes negative', () => {
    expect(daysBetween(new Date('2026-10-20T09:00:00Z'), NOW)).toBe(4);
    expect(daysBetween(NOW, new Date('2026-10-20T09:00:00Z'))).toBe(0);
  });
});
