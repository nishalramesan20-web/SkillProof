FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY *.mjs *.json ./
COPY public ./public
RUN mkdir -p /app/data && chown node:node /app/data
ENV HOST=0.0.0.0 PORT=3000 SECURE_COOKIE=1 SKILLPROOF_DATA_DIR=/app/data
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]
