import { generateKeyPairSync } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import {
  LammaBridgeService,
  LAMMA_ADMIN_TOKEN_TTL_SECONDS,
} from './lamma-bridge.service';
import { isScopedToken } from '../auth/scoped-token';

describe('LammaBridgeService', () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  const jwt = new JwtService({
    privateKey,
    publicKey,
    signOptions: {
      algorithm: 'RS256',
      issuer: 'https://www.archeticto.com',
      keyid: 'architecto-default',
    },
    verifyOptions: { algorithms: ['RS256'] },
  });
  const service = new LammaBridgeService(jwt);

  it('signs a Lamma admin token for the Lamma audience only', async () => {
    const { token, expiresAt } = await service.issueAdminToken({
      id: 'u1',
      email: 'admin@example.com',
      name: 'Admin',
    });
    const claims = jwt.verify<Record<string, unknown>>(token, {
      audience: 'lamma-admin',
    });
    expect(claims).toMatchObject({
      sub: 'u1',
      email: 'admin@example.com',
      name: 'Admin',
      typ: 'lamma_admin',
      aud: 'lamma-admin',
      iss: 'https://www.archeticto.com',
    });
    expect((claims.exp as number) - (claims.iat as number)).toBe(
      LAMMA_ADMIN_TOKEN_TTL_SECONDS,
    );
    expect(Date.parse(expiresAt)).toBeGreaterThan(Date.now());
    expect(isScopedToken(claims)).toBe(true);
  });

  it('names the admin by email when the account has no name', async () => {
    const { token } = await service.issueAdminToken({
      id: 'u2',
      email: 'noname@example.com',
      name: null,
    });
    expect(jwt.decode<{ name: string }>(token).name).toBe('noname@example.com');
  });
});

describe('isScopedToken', () => {
  it('tells an Architecto session from a token for another service', () => {
    expect(isScopedToken({ sub: 'u1', email: 'a@b.c' })).toBe(false);
    expect(isScopedToken({ sub: 'u1', typ: 'lamma_admin' })).toBe(true);
    expect(isScopedToken({ sub: 'u1', aud: 'anything' })).toBe(true);
    expect(isScopedToken(null)).toBe(false);
  });
});
