FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force

COPY index.js LICENSE README.md ./
COPY lib/ ./lib/
COPY modules/ ./modules/

USER node

ENTRYPOINT ["node", "index.js"]
