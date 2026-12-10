# mrchikoo.com marketing site (Next.js, output: "standalone") for Cloud Run service `mrchikoo-web`.
# Build context is this web/ folder (see web/cloudbuild.yaml).

# ---------- 1. install dependencies ----------
FROM node:22-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---------- 2. build ----------
FROM node:22-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* values are baked into the browser bundle at BUILD time
# (Cloud Run runtime env vars do not reach it). Empty = no Google Analytics.
ARG NEXT_PUBLIC_GA_ID=""
ENV NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID
# App service URL for the fallback proxy in next.config.ts (read at build time).
ARG APP_ORIGIN="https://learn.mrchikoo.com"
ENV APP_ORIGIN=$APP_ORIGIN

# Also runs the `postbuild` script (link checker) if package.json defines one.
RUN npm run build

# Collect everything the server needs into one flat folder (/out) with server.js at its top.
# Next normally writes .next/standalone/server.js, but if it detects a parent "workspace root"
# (e.g. another lockfile higher up) it nests the app, e.g. .next/standalone/web/server.js.
# Handle both layouts: find the shallowest server.js and lift its folder to the top.
# content/ is copied because MDX is read at runtime (process.cwd()/content, e.g. opengraph-image routes).
RUN set -eu; \
    SERVER_JS="$(find .next/standalone -name server.js -not -path '*/node_modules/*' -not -path '*/.next/server/*' \
      | awk '{ print gsub("/", "/"), $0 }' | sort -n | head -n 1 | cut -d' ' -f2-)"; \
    if [ -z "$SERVER_JS" ]; then echo "ERROR: server.js not found in .next/standalone (is output: 'standalone' set?)"; exit 1; fi; \
    APP_DIR="$(dirname "$SERVER_JS")"; \
    echo "Next standalone server found at: $SERVER_JS"; \
    mkdir -p /out; \
    cp -a .next/standalone/. /out/; \
    if [ "$APP_DIR" != ".next/standalone" ]; then \
      SUB="${APP_DIR#.next/standalone/}"; \
      cp -a "/out/$SUB/." /out/; \
      rm -rf "/out/$SUB"; \
    fi; \
    mkdir -p /out/.next; \
    cp -a .next/static /out/.next/static; \
    if [ -d public ]; then cp -a public /out/public; fi; \
    cp -a content /out/content; \
    test -f /out/server.js

# ---------- 3. run ----------
FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=8080 \
    HOSTNAME=0.0.0.0

COPY --from=build --chown=node:node /out ./
USER node

EXPOSE 8080
# server.js chdir()s to its own folder (/app), so process.cwd()/content resolves to /app/content.
CMD ["node", "server.js"]
