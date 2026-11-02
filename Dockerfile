# Lean Next.js production image for Liara Docker platform.
# Multi-stage: only standalone server + static + public ship in the final layer.

FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm config set registry https://package-mirror.liara.ir/repository/npm/ \
  && npm ci \
  || (npm config set registry https://registry.npmjs.org/ && npm ci)

FROM node:22-bookworm-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ARG DATABASE_URL
ARG SUBMISSION_HASH_SECRET
ARG ADMIN_PASSWORD
ARG ADMIN_SESSION_SECRET
ENV DATABASE_URL=$DATABASE_URL
ENV SUBMISSION_HASH_SECRET=$SUBMISSION_HASH_SECRET
ENV ADMIN_PASSWORD=$ADMIN_PASSWORD
ENV ADMIN_SESSION_SECRET=$ADMIN_SESSION_SECRET
RUN npm run build

FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
RUN groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
