import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  LAMMA_ADMIN_AUDIENCE,
  LAMMA_ADMIN_TOKEN_TYPE,
} from '../auth/scoped-token';

/** Short, so an admin who loses `isAdmin` here loses Lamma within minutes. */
export const LAMMA_ADMIN_TOKEN_TTL_SECONDS = 15 * 60;

export interface LammaAdmin {
  id: string;
  email: string;
  name: string | null;
}

@Injectable()
export class LammaBridgeService {
  constructor(private readonly jwtService: JwtService) {}

  async issueAdminToken(admin: LammaAdmin) {
    const token = await this.jwtService.signAsync(
      {
        sub: admin.id,
        email: admin.email,
        name: admin.name ?? admin.email,
        typ: LAMMA_ADMIN_TOKEN_TYPE,
      },
      {
        audience: LAMMA_ADMIN_AUDIENCE,
        expiresIn: LAMMA_ADMIN_TOKEN_TTL_SECONDS,
      },
    );
    const expiresAt = new Date(
      Date.now() + LAMMA_ADMIN_TOKEN_TTL_SECONDS * 1000,
    ).toISOString();
    return { token, expiresAt };
  }
}
