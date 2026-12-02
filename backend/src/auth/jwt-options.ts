import type { ConfigService } from '@nestjs/config';
import type { JwtModuleOptions } from '@nestjs/jwt';
import { decodePem } from './jwt-keys.util';

/** Signing setup shared by every module that signs Architecto JWTs. */
export function jwtModuleOptions(
  configService: ConfigService,
): JwtModuleOptions {
  const privatePem = decodePem(
    configService.get('JWT_PRIVATE_KEY'),
    'JWT_PRIVATE_KEY',
  );
  const publicPem = decodePem(
    configService.get('JWT_PUBLIC_KEY'),
    'JWT_PUBLIC_KEY',
  );
  const issuer = configService.get<string>('OAUTH_ISSUER');
  const keyid = configService.get<string>('JWT_KEY_ID');
  return {
    privateKey: privatePem,
    publicKey: publicPem,
    signOptions: {
      algorithm: 'RS256',
      expiresIn: configService.get('JWT_EXPIRATION', '6h'),
      issuer,
      keyid,
    },
    verifyOptions: {
      algorithms: ['RS256'],
      issuer,
    },
  };
}
