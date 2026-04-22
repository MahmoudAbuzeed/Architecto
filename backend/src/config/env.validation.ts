import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  // Database
  DATABASE_URL: Joi.string().uri().required(),

  // JWT (RS256 asymmetric — PEM keys, base64-encoded in env)
  JWT_PRIVATE_KEY: Joi.string().required(),
  JWT_PUBLIC_KEY: Joi.string().required(),
  JWT_KEY_ID: Joi.string().default('architecto-default'),
  JWT_EXPIRATION: Joi.string().default('6h'),
  JWT_REFRESH_EXPIRATION: Joi.string().default('7d'),

  // Legacy HS256 secret — kept optional during transition; remove after rollout.
  JWT_SECRET: Joi.string().min(16).optional().allow(''),

  // OAuth / OIDC
  OAUTH_ISSUER: Joi.string().uri().default('https://www.archeticto.com'),

  // AI
  ANTHROPIC_API_KEY: Joi.string().required(),

  // Server
  PORT: Joi.number().default(3000),
  FRONTEND_URL: Joi.string().uri().default('http://localhost:5173'),
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),

  // Lemon Squeezy (optional in dev)
  LEMONSQUEEZY_API_KEY: Joi.string().optional().allow(''),
  LEMONSQUEEZY_STORE_ID: Joi.string().optional().allow(''),
  LEMONSQUEEZY_WEBHOOK_SECRET: Joi.string().optional().allow(''),

  // SMTP (optional in dev)
  SMTP_HOST: Joi.string().optional().allow(''),
  SMTP_PORT: Joi.number().optional(),
  SMTP_SECURE: Joi.boolean().optional(),
  SMTP_USER: Joi.string().optional().allow(''),
  SMTP_PASS: Joi.string().optional().allow(''),
  MAIL_FROM: Joi.string().optional().allow(''),
  MAIL_FROM_NAME: Joi.string().optional().allow(''),

  // AWS S3 (optional in dev)
  AWS_REGION: Joi.string().optional().allow(''),
  AWS_ACCESS_KEY_ID: Joi.string().optional().allow(''),
  AWS_SECRET_ACCESS_KEY: Joi.string().optional().allow(''),
  AWS_S3_BUCKET: Joi.string().optional().allow(''),
  AWS_CLOUDFRONT_URL: Joi.string().optional().allow(''),

  // Google
  GOOGLE_CLIENT_ID: Joi.string().optional().allow(''),
  GOOGLE_CLIENT_SECRET: Joi.string().optional().allow(''),
  GOOGLE_TTS_API_KEY: Joi.string().optional().allow(''),
}).options({ allowUnknown: true });
