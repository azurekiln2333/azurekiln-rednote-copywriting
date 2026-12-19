ARG NODE_VERSION=24

# Stage 1: build the Vue client (vite build -> client/dist)
FROM node:${NODE_VERSION}-bookworm-slim AS console
WORKDIR /build
COPY client/package.json client/package-lock.json* ./client/
RUN npm ci --prefix client --no-audit --no-fund || npm install --prefix client --no-audit --no-fund
COPY client/ ./client/
RUN npm run build --prefix client

# Stage 2: runtime — Express server serving the built client
FROM node:${NODE_VERSION}-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3001

COPY server/package.json server/package-lock.json* ./
RUN npm ci --omit=dev --no-audit --no-fund || npm install --omit=dev --no-audit --no-fund
COPY server/src/ ./src/
COPY --from=console /build/client/dist/ ./client/dist/

RUN mkdir -p /app/data && chown -R node:node /app/data && chmod 0700 /app/data

USER node:node
EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || '3001') + '/api/health', { signal: AbortSignal.timeout(4000) }).then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "src/index.js"]
