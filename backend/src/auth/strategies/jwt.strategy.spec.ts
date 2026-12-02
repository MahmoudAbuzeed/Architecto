import { generateKeyPairSync } from 'crypto';
import { UnauthorizedException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './jwt.strategy';
import type { PrismaService } from '../../prisma/prisma.service';

describe('JwtStrategy', () => {
  const { publicKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  const config = {
    get: (key: string) =>
      key === 'JWT_PUBLIC_KEY'
        ? publicKey
        : key === 'OAUTH_ISSUER'
          ? 'https://www.archeticto.com'
          : undefined,
  } as unknown as ConfigService;
  const findUnique = jest.fn();
  const prisma = { user: { findUnique } } as unknown as PrismaService;
  const strategy = new JwtStrategy(config, prisma);

  beforeEach(() => findUnique.mockReset());

  it('refuses a Lamma admin token as an Architecto session', async () => {
    await expect(
      strategy.validate({
        sub: 'u1',
        email: 'a@b.c',
        typ: 'lamma_admin',
        aud: 'lamma-admin',
      } as never),
    ).rejects.toThrow(UnauthorizedException);
    expect(findUnique).not.toHaveBeenCalled();
  });

  it('accepts an Architecto session token', async () => {
    findUnique.mockResolvedValue({
      id: 'u1',
      email: 'a@b.c',
      name: 'A',
      isAdmin: true,
      isBanned: false,
      banReason: null,
      isEmailVerified: true,
    });
    await expect(
      strategy.validate({ sub: 'u1', email: 'a@b.c' }),
    ).resolves.toMatchObject({ id: 'u1', isAdmin: true });
  });
});
