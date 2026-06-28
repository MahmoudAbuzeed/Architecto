import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json, urlencoded } from 'express';
import type { Request, Response } from 'express';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { initSentry } from './sentry';

initSentry();

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));

  // Security headers
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          frameAncestors: ["'none'"], // explicit clickjacking protection
          scriptSrc: ["'self'"],
          workerSrc: ["'self'", 'blob:'],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'"],
        },
      },
      crossOriginEmbedderPolicy: false, // Allow embedding for SSE
    }),
  );

  // Allow large payloads for codebase analysis reports (~2MB).
  // The `verify` callback stores the raw body for webhook signature verification
  // without consuming the stream before the JSON parser can read it.
  app.use(
    json({
      limit: '2mb',
      verify: (req: Request, _res: Response, buf: Buffer) => {
        (req as Request & { rawBody: Buffer }).rawBody = buf;
      },
    }),
  );
  app.use(urlencoded({ extended: true, limit: '2mb' }));

  const configService = app.get(ConfigService);

  app.setGlobalPrefix('api');

  // OpenAPI spec — served at /api/docs (HTML UI) and /api/docs-json (JSON).
  // Referenced by /.well-known/api-catalog (RFC 9727).
  const issuer = configService.get<string>(
    'OAUTH_ISSUER',
    'https://www.archeticto.com',
  );
  const openApiConfig = new DocumentBuilder()
    .setTitle('Architecto API')
    .setDescription(
      'AI-powered system design learning, interviews, and architecture generation.',
    )
    .setVersion('1.0')
    .setContact('Architecto', `${issuer}/contact`, 'support@archeticto.com')
    .setLicense('Proprietary', `${issuer}/terms`)
    .addServer(`${issuer}/api`, 'Production')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'bearer',
    )
    .addOAuth2(
      {
        type: 'oauth2',
        description:
          'OAuth 2.0 with device-authorization grant (RFC 8628). Device flow is initiated at `/api/auth/cli/code` and tokens are exchanged at `/api/oauth/token`. Refresh-token grant is also supported. Discovery metadata: /.well-known/oauth-authorization-server',
        flows: {},
      },
      'oauth2',
    )
    .build();
  const document = SwaggerModule.createDocument(app, openApiConfig);
  SwaggerModule.setup('api/docs', app, document, {
    jsonDocumentUrl: 'api/docs-json',
    swaggerOptions: { persistAuthorization: true },
  });

  app.useGlobalFilters(new AllExceptionsFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.enableCors({
    origin: configService.get<string>('FRONTEND_URL', 'http://localhost:5173'),
    credentials: true,
  });

  const port = configService.get<number>('PORT', 3000);
  await app.listen(port, '0.0.0.0');
  app.get(Logger).log(`Server running on http://0.0.0.0:${port}`);
}
void bootstrap();
