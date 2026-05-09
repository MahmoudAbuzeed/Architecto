import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { WhiteboardService } from './whiteboard.service';
import { WhiteboardController } from './whiteboard.controller';
import { WhiteboardGateway } from './whiteboard.gateway';
import { decodePem } from '../auth/jwt-keys.util';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const publicPem = decodePem(
          configService.get('JWT_PUBLIC_KEY'),
          'JWT_PUBLIC_KEY',
        );
        const issuer = configService.get<string>('OAUTH_ISSUER');
        return {
          publicKey: publicPem,
          verifyOptions: { algorithms: ['RS256'], issuer },
        };
      },
    }),
  ],
  controllers: [WhiteboardController],
  providers: [WhiteboardService, WhiteboardGateway],
})
export class WhiteboardModule {}
