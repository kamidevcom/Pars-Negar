# Lean Next.js production image for Liara Docker platform.
# Alpine final image is materially smaller than the previous ~430MB Next platform image.

# Use Liara's Docker Hub mirror so builds don't depend on docker.io access.
FROM docker-mirror.liara.ir/node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm config set registry https://package-mirror.liara.ir/repository/npm/ \
  && npm ci \
  || (npm config set registry https://registry.npmjs.org/ && npm ci)

FROM docker-mirror.liara.ir/node:22-alpine AS builder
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

FROM docker-mirror.liara.ir/node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
RUN addgroup -g 1001 -S nodejs \
  && adduser -S nextjs -u 1001

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
