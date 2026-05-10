import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WhiteboardPermission, TeamRole, Prisma } from '@prisma/client';

@Injectable()
export class WhiteboardService {
  private readonly logger = new Logger(WhiteboardService.name);

  constructor(private prisma: PrismaService) {}

  async createWhiteboard(teamId: string, userId: string, title: string) {
    await this.assertTeamMember(teamId, userId);

    const whiteboard = await this.prisma.teamWhiteboard.create({
      data: {
        teamId,
        title,
        createdBy: userId,
        access: {
          create: { userId, permission: WhiteboardPermission.EDIT },
        },
      },
      include: { access: true },
    });

    return whiteboard;
  }

  async getTeamWhiteboards(teamId: string, userId: string) {
    await this.assertTeamMember(teamId, userId);

    return this.prisma.teamWhiteboard.findMany({
      where: { teamId },
      orderBy: { updatedAt: 'desc' },
      include: {
        access: {
          include: {
            whiteboard: false,
          },
        },
      },
    });
  }

  async getWhiteboard(whiteboardId: string, userId: string) {
    const whiteboard = await this.prisma.teamWhiteboard.findUnique({
      where: { id: whiteboardId },
      include: { access: true },
    });

    if (!whiteboard) {
      throw new NotFoundException('Whiteboard not found');
    }

    // Check team membership
    await this.assertTeamMember(whiteboard.teamId, userId);

    return whiteboard;
  }

  async updateWhiteboard(whiteboardId: string, userId: string, title: string) {
    await this.getWhiteboard(whiteboardId, userId);
    await this.assertWhiteboardPermission(
      whiteboardId,
      userId,
      WhiteboardPermission.EDIT,
    );

    return this.prisma.teamWhiteboard.update({
      where: { id: whiteboardId },
      data: { title, updatedBy: userId },
    });
  }

  async saveWhiteboardData(whiteboardId: string, userId: string, data: object) {
    await this.assertWhiteboardPermission(
      whiteboardId,
      userId,
      WhiteboardPermission.EDIT,
    );

    return this.prisma.teamWhiteboard.update({
      where: { id: whiteboardId },
      data: { data: data as Prisma.InputJsonValue, updatedBy: userId },
    });
  }

  async deleteWhiteboard(whiteboardId: string, userId: string) {
    const whiteboard = await this.prisma.teamWhiteboard.findUnique({
      where: { id: whiteboardId },
    });
    if (!whiteboard) throw new NotFoundException('Whiteboard not found');

    // Only team owner/admin or whiteboard creator can delete
    const member = await this.assertTeamMember(whiteboard.teamId, userId);
    if (
      whiteboard.createdBy !== userId &&
      member.role !== TeamRole.OWNER &&
      member.role !== TeamRole.ADMIN
    ) {
      throw new ForbiddenException(
        'Only the creator or team admins can delete whiteboards',
      );
    }

    await this.prisma.teamWhiteboard.delete({ where: { id: whiteboardId } });
    return { message: 'Whiteboard deleted' };
  }

  /**
   * Exclusive edit: only one user can have EDIT at a time.
   * When granting EDIT to someone, the current editor is demoted to VIEW.
   * Returns both the new editor and the demoted user (if any).
   */
  async setAccess(
    whiteboardId: string,
    userId: string,
    targetUserId: string,
    permission: WhiteboardPermission,
  ) {
    const whiteboard = await this.prisma.teamWhiteboard.findUnique({
      where: { id: whiteboardId },
    });
    if (!whiteboard) throw new NotFoundException('Whiteboard not found');

    // Only creator or team admin can manage access
    const member = await this.assertTeamMember(whiteboard.teamId, userId);
    if (
      whiteboard.createdBy !== userId &&
      member.role !== TeamRole.OWNER &&
      member.role !== TeamRole.ADMIN
    ) {
      throw new ForbiddenException('Insufficient permissions to manage access');
    }

    // Verify target is a team member
    await this.assertTeamMember(whiteboard.teamId, targetUserId);

    let demotedUserId: string | null = null;

    if (permission === WhiteboardPermission.EDIT) {
      // Find the current editor and demote them to VIEW
      const currentEditor = await this.prisma.whiteboardAccess.findFirst({
        where: { whiteboardId, permission: WhiteboardPermission.EDIT },
      });

      if (currentEditor && currentEditor.userId !== targetUserId) {
        await this.prisma.whiteboardAccess.update({
          where: { id: currentEditor.id },
          data: { permission: WhiteboardPermission.VIEW },
        });
        demotedUserId = currentEditor.userId;
      }
    }

    const access = await this.prisma.whiteboardAccess.upsert({
      where: {
        whiteboardId_userId: { whiteboardId, userId: targetUserId },
      },
      create: { whiteboardId, userId: targetUserId, permission },
      update: { permission },
    });

    return { access, demotedUserId };
  }

  async revokeAccess(
    whiteboardId: string,
    userId: string,
    targetUserId: string,
  ) {
    const whiteboard = await this.prisma.teamWhiteboard.findUnique({
      where: { id: whiteboardId },
    });
    if (!whiteboard) throw new NotFoundException('Whiteboard not found');

    const member = await this.assertTeamMember(whiteboard.teamId, userId);
    if (
      whiteboard.createdBy !== userId &&
      member.role !== TeamRole.OWNER &&
      member.role !== TeamRole.ADMIN
    ) {
      throw new ForbiddenException('Insufficient permissions');
    }

    await this.prisma.whiteboardAccess.deleteMany({
      where: { whiteboardId, userId: targetUserId },
    });
    return { message: 'Access revoked' };
  }

  /** Returns the userId who currently holds EDIT permission, or null */
  async getCurrentEditor(whiteboardId: string): Promise<string | null> {
    const editor = await this.prisma.whiteboardAccess.findFirst({
      where: { whiteboardId, permission: WhiteboardPermission.EDIT },
    });
    return editor?.userId ?? null;
  }

  async checkPermission(
    whiteboardId: string,
    userId: string,
  ): Promise<WhiteboardPermission | null> {
    // Check explicit access first
    const access = await this.prisma.whiteboardAccess.findUnique({
      where: { whiteboardId_userId: { whiteboardId, userId } },
    });
    if (access) return access.permission;

    // Team members without explicit access get VIEW by default
    const whiteboard = await this.prisma.teamWhiteboard.findUnique({
      where: { id: whiteboardId },
      select: { teamId: true },
    });
    if (!whiteboard) return null;

    const member = await this.prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId: whiteboard.teamId, userId } },
    });
    return member ? WhiteboardPermission.VIEW : null;
  }

  private async assertWhiteboardPermission(
    whiteboardId: string,
    userId: string,
    requiredPermission: WhiteboardPermission,
  ) {
    const permission = await this.checkPermission(whiteboardId, userId);
    if (!permission) {
      throw new ForbiddenException('No access to this whiteboard');
    }
    const levels = { VIEW: 0, COMMENT: 1, EDIT: 2 };
    if (levels[permission] < levels[requiredPermission]) {
      throw new ForbiddenException(`Requires ${requiredPermission} permission`);
    }
    return permission;
  }

  async getUserBasicInfo(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, avatarUrl: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async isWhiteboardAdmin(
    whiteboardId: string,
    userId: string,
  ): Promise<boolean> {
    const whiteboard = await this.prisma.teamWhiteboard.findUnique({
      where: { id: whiteboardId },
      select: { createdBy: true, teamId: true },
    });
    if (!whiteboard) return false;
    if (whiteboard.createdBy === userId) return true;
    const member = await this.prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId: whiteboard.teamId, userId } },
    });
    return member?.role === 'OWNER' || member?.role === 'ADMIN';
  }

  async getWhiteboardTeamMembers(whiteboardId: string, userId: string) {
    const whiteboard = await this.getWhiteboard(whiteboardId, userId);
    const members = await this.prisma.teamMember.findMany({
      where: { teamId: whiteboard.teamId },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
      },
    });
    const accessList = await this.prisma.whiteboardAccess.findMany({
      where: { whiteboardId },
    });
    const accessMap = new Map(accessList.map((a) => [a.userId, a.permission]));
    return members.map((m) => ({
      userId: m.userId,
      name: m.user.name,
      email: m.user.email,
      avatarUrl: m.user.avatarUrl,
      role: m.role,
      whiteboardPermission: accessMap.get(m.userId) || 'VIEW',
      isCreator: whiteboard.createdBy === m.userId,
    }));
  }

  private async assertTeamMember(teamId: string, userId: string) {
    const member = await this.prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId } },
    });
    if (!member) throw new ForbiddenException('Not a member of this team');
    return member;
  }
}
