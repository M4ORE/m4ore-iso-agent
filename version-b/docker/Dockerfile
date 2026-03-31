FROM node:22-slim

WORKDIR /app

# Copy shared knowledge base
COPY shared/ /app/shared/

# Copy version-b application
COPY version-b/package.json version-b/package-lock.json /app/version-b/
WORKDIR /app/version-b
RUN npm ci --omit=dev

COPY version-b/ /app/version-b/

# Create data directories
RUN mkdir -p /app/version-b/data/db /app/version-b/data/uploads /app/version-b/data/reports

EXPOSE 3000

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000
ENV SQLITE_PATH=/app/version-b/data/db/metrics.sqlite

CMD ["npx", "tsx", "src/server.ts"]
