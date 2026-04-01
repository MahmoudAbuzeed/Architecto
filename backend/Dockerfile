# Use Debian so Prisma engine works (Alpine has OpenSSL compatibility issues)
FROM node:20-bookworm-slim AS base

# Install dependencies
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Build
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

# Production image
FROM base AS runner
RUN apt-get update -y && apt-get install -y openssl libssl3 ca-certificates curl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/prisma ./prisma
# src/ is required by seed scripts (seed-topics, seed-questions etc. import TS config files)
COPY --from=builder /app/src ./src
COPY --from=builder /app/tsconfig.json ./
COPY --from=builder /app/tsconfig.seed.json ./
RUN npx prisma generate

# Nest build outputs to dist/src/ when rootDir is inferred in Docker
RUN test -f ./dist/src/main.js || test -f ./dist/main.js || (echo "Missing main.js - dist contents:" && ls -laR ./dist 2>/dev/null || true && exit 1)

COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

# Run as non-root user for security
RUN groupadd -r appuser && useradd -r -g appuser -d /app appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 3000
# Entrypoint: migrate deploy in prod, db push when PRISMA_USE_DB_PUSH=true (local Docker)
CMD ["./docker-entrypoint.sh"]
