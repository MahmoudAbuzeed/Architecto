import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';
import { WhiteboardService } from './whiteboard.service';
import { WhiteboardPermission } from '@prisma/client';
import { isScopedToken } from '../auth/scoped-token';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  data: { whiteboardId?: string } & Record<string, unknown>;
}

interface ActiveUser {
  userId: string;
  socketId: string;
  name: string;
  avatarUrl: string | null;
  permission: string;
  color: string;
}

const CURSOR_COLORS = [
  '#FF6B6B',
  '#4ECDC4',
  '#45B7D1',
  '#96CEB4',
  '#FFEAA7',
  '#DDA0DD',
  '#98D8C8',
  '#F7DC6F',
  '#BB8FCE',
  '#85C1E9',
  '#F8C471',
  '#82E0AA',
];

@WebSocketGateway({
  namespace: '/whiteboard',
  cors: { origin: true, credentials: true },
})
export class WhiteboardGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WhiteboardGateway.name);
  // Map<roomId, Map<userId, ActiveUser>>
  private rooms = new Map<string, Map<string, ActiveUser>>();

  /** In-memory permission cache to avoid DB hits on every scene/cursor event */
  private permissionCache = new Map<
    string,
    { permission: string; expiresAt: number }
  >();
  private static PERMISSION_CACHE_TTL = 10_000; // 10s

  private getCachedPermission(
    whiteboardId: string,
    userId: string,
  ): string | null {
    const key = `${whiteboardId}:${userId}`;
    const cached = this.permissionCache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.permission;
    }
    this.permissionCache.delete(key);
    return null;
  }

  private setCachedPermission(
    whiteboardId: string,
    userId: string,
    permission: string,
  ) {
    const key = `${whiteboardId}:${userId}`;
    this.permissionCache.set(key, {
      permission,
      expiresAt: Date.now() + WhiteboardGateway.PERMISSION_CACHE_TTL,
    });
  }

  private clearCachedPermission(whiteboardId: string, userId: string) {
    this.permissionCache.delete(`${whiteboardId}:${userId}`);
  }

  constructor(
    private jwtService: JwtService,
    private whiteboardService: WhiteboardService,
  ) {}

  handleConnection(client: AuthenticatedSocket) {
    try {
      const auth = client.handshake.auth as { token?: string } | undefined;
      const headerAuth = client.handshake.headers?.authorization;
      const token: string | undefined =
        auth?.token ?? headerAuth?.replace('Bearer ', '');
      if (!token) {
        client.disconnect();
        return;
      }
      const payload = this.jwtService.verify<{ sub: string }>(token);
      if (isScopedToken(payload)) {
        client.disconnect();
        return;
      }
      client.userId = payload.sub;
      this.logger.debug(
        `Client connected: ${client.id} (user: ${client.userId})`,
      );
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    this.logger.debug(`Client disconnected: ${client.id}`);
    const whiteboardId = client.data?.whiteboardId;
    if (whiteboardId && client.userId) {
      this.removeUserFromRoom(whiteboardId, client.userId);
    }
  }

  @SubscribeMessage('join-whiteboard')
  async handleJoin(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { whiteboardId: string },
  ) {
    if (!client.userId) return;

    const permission = await this.whiteboardService.checkPermission(
      data.whiteboardId,
      client.userId,
    );
    if (!permission) {
      client.emit('error', { message: 'No access to this whiteboard' });
      return;
    }

    // Cache the permission so scene-update/cursor events skip DB lookups
    this.setCachedPermission(data.whiteboardId, client.userId, permission);

    const room = `wb:${data.whiteboardId}`;
    await client.join(room);
    client.data.whiteboardId = data.whiteboardId;

    // Fetch user info and assign color
    let userInfo: { id: string; name: string; avatarUrl: string | null };
    try {
      userInfo = await this.whiteboardService.getUserBasicInfo(client.userId);
    } catch {
      userInfo = { id: client.userId, name: 'Unknown', avatarUrl: null };
    }

    if (!this.rooms.has(room)) {
      this.rooms.set(room, new Map());
    }
    const roomUsers = this.rooms.get(room)!;
    const colorIndex = roomUsers.size % CURSOR_COLORS.length;

    const activeUser: ActiveUser = {
      userId: client.userId,
      socketId: client.id,
      name: userInfo.name,
      avatarUrl: userInfo.avatarUrl,
      permission,
      color: CURSOR_COLORS[colorIndex],
    };
    roomUsers.set(client.userId, activeUser);

    // Send current whiteboard data + active users list to the joining client
    const whiteboard = await this.whiteboardService.getWhiteboard(
      data.whiteboardId,
      client.userId,
    );

    client.emit('whiteboard-state', {
      data: whiteboard.data,
      permission,
      createdBy: whiteboard.createdBy,
    });

    client.emit('active-users', Array.from(roomUsers.values()));

    // Notify others in the room
    client.to(room).emit('user-joined', activeUser);
  }

  @SubscribeMessage('scene-update')
  async handleSceneUpdate(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody()
    data: {
      whiteboardId: string;
      elements: unknown;
      files?: unknown;
      appState?: unknown;
    },
  ) {
    if (!client.userId) return;

    // Use cached permission (populated on join) — falls back to DB if cache expired
    let permission = this.getCachedPermission(data.whiteboardId, client.userId);
    if (!permission) {
      permission = await this.whiteboardService.checkPermission(
        data.whiteboardId,
        client.userId,
      );
      if (permission) {
        this.setCachedPermission(data.whiteboardId, client.userId, permission);
      }
    }
    if (permission !== WhiteboardPermission.EDIT) return;

    const room = `wb:${data.whiteboardId}`;
    client.to(room).emit('scene-update', {
      elements: data.elements,
      files: data.files,
      appState: data.appState,
      userId: client.userId,
    });
  }

  @SubscribeMessage('save-whiteboard')
  async handleSave(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody()
    data: {
      whiteboardId: string;
      elements: unknown;
      appState?: unknown;
      files?: unknown;
    },
  ) {
    if (!client.userId) return;

    try {
      await this.whiteboardService.saveWhiteboardData(
        data.whiteboardId,
        client.userId,
        { elements: data.elements, appState: data.appState, files: data.files },
      );
      client.emit('save-confirmed', { whiteboardId: data.whiteboardId });
    } catch {
      client.emit('error', { message: 'Failed to save whiteboard' });
    }
  }

  @SubscribeMessage('cursor-update')
  handleCursorUpdate(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody()
    data: { whiteboardId: string; cursor: { x: number; y: number } },
  ) {
    if (!client.userId) return;
    const room = `wb:${data.whiteboardId}`;

    // Enrich with user info from rooms map (no DB call)
    const roomUsers = this.rooms.get(room);
    const user = roomUsers?.get(client.userId);

    client.to(room).emit('cursor-update', {
      userId: client.userId,
      name: user?.name || 'Unknown',
      color: user?.color || CURSOR_COLORS[0],
      cursor: data.cursor,
    });
  }

  @SubscribeMessage('permission-changed')
  async handlePermissionChanged(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody()
    data: { whiteboardId: string; targetUserId: string; permission: string },
  ) {
    if (!client.userId) return;

    // Verify the sender is admin/creator
    const isAdmin = await this.whiteboardService.isWhiteboardAdmin(
      data.whiteboardId,
      client.userId,
    );
    if (!isAdmin) {
      client.emit('error', { message: 'Insufficient permissions' });
      return;
    }

    const room = `wb:${data.whiteboardId}`;
    const roomUsers = this.rooms.get(room);

    // If granting EDIT, find and demote the current editor
    if (data.permission === 'EDIT') {
      // Find who currently has EDIT in the room
      if (roomUsers) {
        for (const [userId, user] of roomUsers) {
          if (user.permission === 'EDIT' && userId !== data.targetUserId) {
            user.permission = 'VIEW';
            this.clearCachedPermission(data.whiteboardId, userId);
            // Notify the demoted user
            this.server.to(room).emit('permission-changed', {
              targetUserId: userId,
              permission: 'VIEW',
              changedBy: client.userId,
            });
          }
        }
      }
    }

    // Invalidate permission cache for the target user
    this.clearCachedPermission(data.whiteboardId, data.targetUserId);

    // Update rooms map if target user is currently in room
    if (roomUsers?.has(data.targetUserId)) {
      const user = roomUsers.get(data.targetUserId)!;
      user.permission = data.permission;
    }

    // Broadcast the new permission to everyone in the room
    this.server.to(room).emit('permission-changed', {
      targetUserId: data.targetUserId,
      permission: data.permission,
      changedBy: client.userId,
    });
  }

  @SubscribeMessage('leave-whiteboard')
  async handleLeave(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { whiteboardId: string },
  ) {
    const room = `wb:${data.whiteboardId}`;
    await client.leave(room);
    client.data.whiteboardId = undefined;

    if (client.userId) {
      this.removeUserFromRoom(data.whiteboardId, client.userId);
    }
  }

  private removeUserFromRoom(whiteboardId: string, userId: string) {
    const room = `wb:${whiteboardId}`;
    const roomUsers = this.rooms.get(room);
    if (roomUsers) {
      roomUsers.delete(userId);
      if (roomUsers.size === 0) {
        this.rooms.delete(room);
      }
    }
    this.clearCachedPermission(whiteboardId, userId);
    this.server.to(room).emit('user-left', { userId });
  }
}
