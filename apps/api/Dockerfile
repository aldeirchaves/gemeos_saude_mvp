# Build
FROM node:22.12.0-alpine3.21 AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencies AS development
RUN chown -R node:node /app
USER node
COPY --chown=node:node tsconfig.json tsconfig.build.json vitest.config.ts dev.sh ./
COPY --chown=node:node src ./src
COPY --chown=node:node test ./test
EXPOSE 3000
CMD ["sh", "dev.sh"]

FROM dependencies AS build
COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npm run build && npm prune --omit=dev

# Execução (sem root)
FROM node:22.12.0-alpine3.21
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node package.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "dist/main.js"]
