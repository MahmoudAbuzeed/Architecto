import { Controller, Get, Header } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { SkipThrottle } from '@nestjs/throttler';

// Advertised scopes. Scope enforcement is scaffolded but not yet checked in guards;
// this is the authoritative list for the discovery documents.
const SUPPORTED_SCOPES = [
  'openid',
  'profile',
  'email',
  'gallery:read',
  'analyze:report',
  'offline_access',
];

const SUPPORTED_GRANT_TYPES = [
  'urn:ietf:params:oauth:grant-type:device_code',
  'refresh_token',
];

@ApiTags('discovery')
@SkipThrottle()
@Controller('auth/discovery')
export class DiscoveryController {
  constructor(private readonly config: ConfigService) {}

  @Get('oauth-authorization-server')
  @Header('Cache-Control', 'public, max-age=300')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({
    summary: 'OAuth 2.0 Authorization Server Metadata (RFC 8414)',
  })
  authorizationServer() {
    const issuer = this.config.get<string>('OAUTH_ISSUER');
    return {
      issuer,
      token_endpoint: `${issuer}/api/oauth/token`,
      device_authorization_endpoint: `${issuer}/api/auth/cli/code`,
      jwks_uri: `${issuer}/.well-known/jwks.json`,
      scopes_supported: SUPPORTED_SCOPES,
      response_types_supported: [] as string[],
      grant_types_supported: SUPPORTED_GRANT_TYPES,
      token_endpoint_auth_methods_supported: ['none'],
      service_documentation: `${issuer}/api/docs`,
      op_policy_uri: `${issuer}/privacy`,
      op_tos_uri: `${issuer}/terms`,
    };
  }

  @Get('openid-configuration')
  @Header('Cache-Control', 'public, max-age=300')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({
    summary: 'OIDC-shaped discovery document',
    description:
      'Mirrors the OAuth AS metadata so tools that fetch /.well-known/openid-configuration get a valid response. This service is a pure OAuth 2.0 AS — ID tokens are not issued.',
  })
  openidConfiguration() {
    const issuer = this.config.get<string>('OAUTH_ISSUER');
    return {
      issuer,
      token_endpoint: `${issuer}/api/oauth/token`,
      device_authorization_endpoint: `${issuer}/api/auth/cli/code`,
      jwks_uri: `${issuer}/.well-known/jwks.json`,
      scopes_supported: SUPPORTED_SCOPES,
      grant_types_supported: SUPPORTED_GRANT_TYPES,
      response_types_supported: [] as string[],
      subject_types_supported: ['public'],
      id_token_signing_alg_values_supported: ['RS256'],
      token_endpoint_auth_methods_supported: ['none'],
      service_documentation: `${issuer}/api/docs`,
    };
  }

  @Get('oauth-protected-resource')
  @Header('Cache-Control', 'public, max-age=300')
  @Header('Access-Control-Allow-Origin', '*')
  @ApiOperation({ summary: 'OAuth 2.0 Protected Resource Metadata (RFC 9728)' })
  protectedResource() {
    const issuer = this.config.get<string>('OAUTH_ISSUER');
    return {
      resource: `${issuer}/api`,
      authorization_servers: [issuer],
      scopes_supported: SUPPORTED_SCOPES,
      bearer_methods_supported: ['header'],
      resource_documentation: `${issuer}/api/docs`,
      resource_policy_uri: `${issuer}/privacy`,
      resource_tos_uri: `${issuer}/terms`,
    };
  }
}
