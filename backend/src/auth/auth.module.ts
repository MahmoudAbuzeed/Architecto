import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { CliAuthService } from './cli-auth.service';
import { AuthController } from './auth.controller';
import { JwksController } from './jwks.controller';
import { DiscoveryController } from './discovery.controller';
import { OauthController } from './oauth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { GoogleStrategy } from './strategies/google.strategy';
import { GoogleIdTokenVerifier } from './google-id-token.verifier';
import { AppleIdTokenVerifier } from './apple-id-token.verifier';
import { TurnstileService } from '../common/captcha/turnstile.service';
import { PowService } from '../common/captcha/pow.service';
import { AntiAbuseCronService } from './anti-abuse-cron.service';
import { CreditsModule } from '../credits/credits.module';
import { UploadModule } from '../upload/upload.module';
import { SubscriptionModule } from '../subscription/subscription.module';
import { decodePem } from './jwt-keys.util';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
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
      },
    }),
    CreditsModule,
    UploadModule,
    SubscriptionModule,
  ],
  controllers: [
    AuthController,
    JwksController,
    DiscoveryController,
    OauthController,
  ],
  providers: [
    AuthService,
    CliAuthService,
    JwtStrategy,
    GoogleStrategy,
    GoogleIdTokenVerifier,
    AppleIdTokenVerifier,
    TurnstileService,
    PowService,
    AntiAbuseCronService,
  ],
  exports: [AuthService],
})
export class AuthModule {}
