FROM node:24-alpine AS build
WORKDIR /app

COPY package*.json .
RUN npm ci

COPY . .
RUN npm run build



FROM node:24-alpine AS migrate
WORKDIR /app

COPY prisma ./prisma
COPY prisma.config.ts ./

RUN npm init -y \
  && npm install --no-save prisma@7.7.0 dotenv@16.4.5 \
  && npm cache clean --force


CMD ["npx", "prisma", "migrate", "deploy", "--schema=./prisma/schema.prisma"]




FROM node:24-alpine AS app
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json .
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/dist ./dist
COPY --from=build /app/src/generated ./src/generated

EXPOSE 4000   

RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser
CMD ["node", "dist/src/main.js"]