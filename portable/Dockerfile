FROM node:22-alpine
ARG BUILD_VERSION=dev
ARG BUILD_ARCH
LABEL io.hass.type="addon" io.hass.name="Panalume Custom" io.hass.version="$BUILD_VERSION" io.hass.arch="$BUILD_ARCH"
WORKDIR /app
ENV NODE_ENV=production PORT=8099 DATA_DIR=/data PANALUME_REQUIRE_LOGIN=1
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY dist/ ./dist/
COPY server/ ./server/
CMD ["node", "server/index.js"]
