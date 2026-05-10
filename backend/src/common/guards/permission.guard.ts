import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service';

export const REQUIRED_PERMISSION_KEY = 'requiredPermission';

type AuthenticatedRequest = Request & {
  user?: { id: string; role?: string };
};

export function RequirePermission(permission: string) {
  return (
    target: object,
    _propertyKey?: string | symbol,
    descriptor?: PropertyDescriptor,
  ) => {
    Reflect.defineMetadata(
      REQUIRED_PERMISSION_KEY,
      permission,
      (descriptor?.value as object | undefined) ?? target,
    );
  };
}

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermission = this.reflector.get<string>(
      REQUIRED_PERMISSION_KEY,
      context.getHandler(),
    );
    if (!requiredPermission) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.user;
    if (!user) throw new ForbiddenException('Not authenticated');

    // Super admins bypass permission checks
    if (user.role === 'SUPER_ADMIN') return true;

    // Get teamId from params or body
    const params = request.params as
      | { teamId?: string; id?: string }
      | undefined;
    const body = request.body as { teamId?: string } | undefined;
    const teamId = params?.teamId ?? params?.id ?? body?.teamId;
    if (!teamId) return true; // No team context, allow

    // Check if user's role in this team has the required permission
    const membership = await this.prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId: user.id } },
    });
    if (!membership) throw new ForbiddenException('Not a team member');

    // OWNER has all permissions
    if (membership.role === 'OWNER') return true;

    // Check RolePermission table
    const hasPermission = await this.prisma.rolePermission.findFirst({
      where: {
        teamId,
        role: membership.role,
        permission: { name: requiredPermission },
      },
    });

    if (!hasPermission) {
      throw new ForbiddenException(`Missing permission: ${requiredPermission}`);
    }

    return true;
  }
}
