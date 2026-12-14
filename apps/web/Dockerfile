# Web (TanStack Start, base do Lovable). Imagens com versão fixa; execução sem root.
FROM oven/bun:1.3.5-alpine AS dependencies
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile

# Opt-in local: preserva o estágio final compilado e mantém dependências no Linux.
FROM dependencies AS development
RUN chown -R bun:bun /app
USER bun
COPY --chown=bun:bun . .
EXPOSE 3000
CMD ["bun", "run", "dev", "--host", "0.0.0.0", "--port", "3000", "--strictPort"]

FROM dependencies AS build
COPY . .
ENV NITRO_PRESET=node-server
RUN bun run build

FROM node:22.12.0-alpine3.21
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
WORKDIR /app
COPY --from=build --chown=node:node /app/.output ./.output
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --retries=5 \
  CMD wget -qO /dev/null http://127.0.0.1:3000/ || exit 1
CMD ["node", ".output/server/index.mjs"]
