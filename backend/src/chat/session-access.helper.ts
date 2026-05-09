import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface SessionAccessOptions {
  /**
   * If true, only the session owner is allowed; team membership is not enough.
   * Use for destructive operations (delete, transfer ownership).
   * Defaults to false (owner OR team member).
   */
  ownerOnly?: boolean;
}

/**
 * Throws NotFoundException if the session does not exist.
 * Throws ForbiddenException if the user is neither the owner nor a member of
 * a team that has been granted access to the session.
 *
 * Replaces 30+ lines of duplicated ownership/team-access logic across
 * chat.service.ts and other services that gate access to a DesignSession.
 */
export async function assertSessionAccess(
  prisma: PrismaService,
  sessionId: string,
  userId: string,
  opts: SessionAccessOptions = {},
): Promise<void> {
  const session = await prisma.designSession.findUnique({
    where: { id: sessionId },
    select: { userId: true },
  });

  if (!session) {
    throw new NotFoundException('Session not found');
  }

  if (session.userId === userId) return;

  if (opts.ownerOnly) {
    throw new ForbiddenException('Access denied');
  }

  const teamAccess = await prisma.teamSession.findFirst({
    where: {
      sessionId,
      team: { members: { some: { userId } } },
    },
    select: { id: true },
  });

  if (!teamAccess) {
    throw new ForbiddenException('Access denied');
  }
}
