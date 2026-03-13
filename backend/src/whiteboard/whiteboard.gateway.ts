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

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

@WebSocketGateway({
  namespace: '/whiteboard',
  cors: { origin: true, credentials: true },
})
export class WhiteboardGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WhiteboardGateway.name);

  constructor(
    private jwtService: JwtService,
    private whiteboardService: WhiteboardService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace('Bearer ', '');
      if (!token) {
        client.disconnect();
        return;
      }
      const payload = this.jwtService.verify(token);
      client.userId = payload.sub;
      this.logger.debug(`Client connected: ${client.id} (user: ${client.userId})`);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    this.logger.debug(`Client disconnected: ${client.id}`);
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

    const room = `wb:${data.whiteboardId}`;
    await client.join(room);

    // Notify others
    client.to(room).emit('user-joined', {
      userId: client.userId,
      permission,
    });

    // Send current whiteboard data
    const whiteboard = await this.whiteboardService.getWhiteboard(
      data.whiteboardId,
      client.userId,
    );

    client.emit('whiteboard-state', {
      data: whiteboard.data,
      permission,
    });
  }

  @SubscribeMessage('scene-update')
  async handleSceneUpdate(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { whiteboardId: string; elements: unknown; appState?: unknown },
  ) {
    if (!client.userId) return;

    const permission = await this.whiteboardService.checkPermission(
      data.whiteboardId,
      client.userId,
    );
    if (permission !== WhiteboardPermission.EDIT) return;

    const room = `wb:${data.whiteboardId}`;
    client.to(room).emit('scene-update', {
      elements: data.elements,
      appState: data.appState,
      userId: client.userId,
    });

    // Debounced save handled client-side; this saves immediately on explicit save
  }

  @SubscribeMessage('save-whiteboard')
  async handleSave(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { whiteboardId: string; elements: unknown; appState?: unknown },
  ) {
    if (!client.userId) return;

    try {
      await this.whiteboardService.saveWhiteboardData(
        data.whiteboardId,
        client.userId,
        { elements: data.elements, appState: data.appState },
      );
      client.emit('save-confirmed', { whiteboardId: data.whiteboardId });
    } catch (e) {
      client.emit('error', { message: 'Failed to save whiteboard' });
    }
  }

  @SubscribeMessage('cursor-update')
  handleCursorUpdate(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { whiteboardId: string; cursor: { x: number; y: number } },
  ) {
    if (!client.userId) return;
    const room = `wb:${data.whiteboardId}`;
    client.to(room).emit('cursor-update', {
      userId: client.userId,
      cursor: data.cursor,
    });
  }

  @SubscribeMessage('leave-whiteboard')
  async handleLeave(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { whiteboardId: string },
  ) {
    const room = `wb:${data.whiteboardId}`;
    await client.leave(room);
    client.to(room).emit('user-left', { userId: client.userId });
  }
}
