import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { json, urlencoded } from 'express';
import type { Request, Response, NextFunction } from 'express';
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
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false, // Allow embedding for SSE
  }));

  // Allow large payloads for codebase analysis reports (~2MB).
  // The `verify` callback stores the raw body for webhook signature verification
  // without consuming the stream before the JSON parser can read it.
  app.use(json({
    limit: '2mb',
    verify: (req: Request, _res: Response, buf: Buffer) => {
      (req as Request & { rawBody: Buffer }).rawBody = buf;
    },
  }));
  app.use(urlencoded({ extended: true, limit: '2mb' }));

  const configService = app.get(ConfigService);

  app.setGlobalPrefix('api');

  app.useGlobalFilters(new AllExceptionsFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.enableCors({
    origin: configService.get('FRONTEND_URL', 'http://localhost:5173'),
    credentials: true,
  });

  const port = configService.get('PORT', 3000);
  await app.listen(port, '0.0.0.0');
  app.get(Logger).log(`Server running on http://0.0.0.0:${port}`);
}
bootstrap();
