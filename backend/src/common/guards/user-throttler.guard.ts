import { Injectable, ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Request } from 'express';

@Injectable()
export class UserThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Request): Promise<string> {
    // Use authenticated userId if available, fall back to IP
    const user = req['user'] as { id?: string } | undefined;
    if (user?.id) {
      return user.id;
    }
    return req.ip ?? req.socket.remoteAddress ?? 'unknown';
  }
}
