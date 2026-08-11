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
  // Native mobile Google Sign-In audiences (POST /api/auth/google/mobile)
  GOOGLE_IOS_CLIENT_ID: Joi.string().optional().allow(''),
  GOOGLE_ANDROID_CLIENT_ID: Joi.string().optional().allow(''),
  GOOGLE_TTS_API_KEY: Joi.string().optional().allow(''),

  // Sign in with Apple — accepted `aud` values for native mobile identity tokens
  // (POST /api/auth/apple/mobile). At least one must be set or Apple login 401s
  // with "Apple sign-in is not configured". For native iOS this is the app bundle id.
  APPLE_CLIENT_ID: Joi.string().optional().allow(''),
  APPLE_BUNDLE_ID: Joi.string().optional().allow(''),

  // Anti-abuse
  // Server-side pepper mixed into email/IP hashes so the durable identity
  // tombstone can't be reversed if the DB leaks. Optional in dev (empty pepper is
  // still deterministic); MUST be set in prod (Secrets Manager architecto/prod).
  IDENTITY_HASH_PEPPER: Joi.string().optional().allow(''),
  // Cloudflare Turnstile secret (server-side siteverify). Optional → CAPTCHA is a
  // no-op until set + the `signup_captcha` flag is enabled.
  TURNSTILE_SECRET: Joi.string().optional().allow(''),
  // Self-hosted proof-of-work signup challenge (no third party). Setting this
  // secret + the `signup_pow` flag activates it. SIGNUP_POW_DIFFICULTY tunes cost.
  SIGNUP_POW_HMAC_SECRET: Joi.string().optional().allow(''),
  SIGNUP_POW_DIFFICULTY: Joi.number().optional(),
  // Max successful signups per client IP per rolling 24h (0/blank → default 5).
  MAX_SIGNUPS_PER_IP_24H: Joi.number().optional(),
  // Lifetime cap on GRANTED referral bonuses per referrer (0/blank → default 20).
  MAX_REFERRAL_BONUSES: Joi.number().optional(),
  // Days of free Pro granted to each side per successful referral (default 7).
  REFERRAL_BONUS_DAYS: Joi.number().optional(),
}).options({ allowUnknown: true });
