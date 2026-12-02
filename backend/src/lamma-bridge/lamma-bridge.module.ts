import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { jwtModuleOptions } from '../auth/jwt-options';
import { LammaBridgeController } from './lamma-bridge.controller';
import { LammaBridgeService } from './lamma-bridge.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: jwtModuleOptions,
    }),
  ],
  controllers: [LammaBridgeController],
  providers: [LammaBridgeService],
})
export class LammaBridgeModule {}
