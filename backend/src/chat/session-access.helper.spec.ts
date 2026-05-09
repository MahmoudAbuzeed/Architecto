import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { assertSessionAccess } from './session-access.helper';

describe('assertSessionAccess', () => {
  const sessionId = 'session-1';
  const userId = 'user-1';
  const otherUserId = 'user-2';

  interface PrismaMocks {
    prisma: PrismaService;
    findUnique: jest.Mock;
    findFirst: jest.Mock;
  }

  const buildPrisma = (overrides: {
    sessionOwner?: string | null;
    hasTeamAccess?: boolean;
  }): PrismaMocks => {
    const findUnique = jest.fn(() =>
      Promise.resolve(
        overrides.sessionOwner === null
          ? null
          : { userId: overrides.sessionOwner ?? userId },
      ),
    );
    const findFirst = jest.fn(() =>
      Promise.resolve(
        overrides.hasTeamAccess ? { id: 'team-session-1' } : null,
      ),
    );
    const prisma = {
      designSession: { findUnique },
      teamSession: { findFirst },
    } as unknown as PrismaService;
    return { prisma, findUnique, findFirst };
  };

  it('passes when the user owns the session', async () => {
    const { prisma } = buildPrisma({ sessionOwner: userId });
    await expect(
      assertSessionAccess(prisma, sessionId, userId),
    ).resolves.toBeUndefined();
  });

  it('throws NotFoundException when the session does not exist', async () => {
    const { prisma } = buildPrisma({ sessionOwner: null });
    await expect(
      assertSessionAccess(prisma, sessionId, userId),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('passes when a non-owner has team access', async () => {
    const { prisma } = buildPrisma({
      sessionOwner: otherUserId,
      hasTeamAccess: true,
    });
    await expect(
      assertSessionAccess(prisma, sessionId, userId),
    ).resolves.toBeUndefined();
  });

  it('throws ForbiddenException when a non-owner has no team access', async () => {
    const { prisma } = buildPrisma({
      sessionOwner: otherUserId,
      hasTeamAccess: false,
    });
    await expect(
      assertSessionAccess(prisma, sessionId, userId),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('throws ForbiddenException for team members when ownerOnly is set', async () => {
    const { prisma } = buildPrisma({
      sessionOwner: otherUserId,
      hasTeamAccess: true,
    });
    await expect(
      assertSessionAccess(prisma, sessionId, userId, { ownerOnly: true }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('does not query teamSession when the user is the owner (no extra round trip)', async () => {
    const { prisma, findFirst } = buildPrisma({
      sessionOwner: userId,
      hasTeamAccess: true,
    });
    await assertSessionAccess(prisma, sessionId, userId);
    expect(findFirst).not.toHaveBeenCalled();
  });

  it('does not query teamSession when ownerOnly is set', async () => {
    const { prisma, findFirst } = buildPrisma({
      sessionOwner: otherUserId,
      hasTeamAccess: true,
    });
    await expect(
      assertSessionAccess(prisma, sessionId, userId, { ownerOnly: true }),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(findFirst).not.toHaveBeenCalled();
  });
});
