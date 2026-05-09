import {
  BadRequestException,
  Body,
  Controller,
  Header,
  HttpCode,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { CliAuthService } from './cli-auth.service';

// OAuth 2.0 token endpoint — supports device_code (RFC 8628) and refresh_token.
// Authorization code and client credentials grants are intentionally not implemented.
@ApiTags('oauth')
@SkipThrottle()
@Controller('oauth')
export class OauthController {
  constructor(
    private readonly authService: AuthService,
    private readonly cliAuth: CliAuthService,
  ) {}

  @Post('token')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  @Header('Pragma', 'no-cache')
  @ApiOperation({
    summary: 'OAuth 2.0 token endpoint',
    description:
      'Supported grant_types: `urn:ietf:params:oauth:grant-type:device_code` and `refresh_token`. Request body is application/x-www-form-urlencoded per RFC 6749; application/json is also accepted.',
  })
  async token(@Body() body: Record<string, string | undefined>) {
    const grantType = body.grant_type;
    if (!grantType) {
      throw new BadRequestException({
        error: 'invalid_request',
        error_description: 'grant_type is required',
      });
    }

    if (grantType === 'urn:ietf:params:oauth:grant-type:device_code') {
      const deviceCode = body.device_code;
      if (!deviceCode) {
        throw new BadRequestException({
          error: 'invalid_request',
          error_description: 'device_code is required',
        });
      }
      const result = this.cliAuth.poll(deviceCode);
      if (result.status === 'pending') {
        throw new BadRequestException({
          error: 'authorization_pending',
          error_description: 'User has not yet approved the device code.',
        });
      }
      if (result.status === 'expired') {
        throw new BadRequestException({
          error: 'expired_token',
          error_description: 'Device code has expired.',
        });
      }
      return this.tokenResponse(result.accessToken!, result.refreshToken!);
    }

    if (grantType === 'refresh_token') {
      const refreshToken = body.refresh_token;
      if (!refreshToken) {
        throw new BadRequestException({
          error: 'invalid_request',
          error_description: 'refresh_token is required',
        });
      }
      const result = await this.authService.refreshToken(refreshToken);
      return this.tokenResponse(result.accessToken, result.refreshToken);
    }

    throw new BadRequestException({
      error: 'unsupported_grant_type',
      error_description: `grant_type "${grantType}" is not supported`,
    });
  }

  private tokenResponse(accessToken: string, refreshToken: string) {
    return {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: 6 * 60 * 60,
      refresh_token: refreshToken,
      scope: 'openid profile email',
    };
  }
}
