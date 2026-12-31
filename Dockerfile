# --- build the site

FROM node:26.15.1-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e AS build

WORKDIR /website

COPY package-lock.json package.json ./

RUN npm ci

COPY . .

RUN npm run build

# --- serve the static files

FROM caddy:2.11.9-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0

COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /website/build/client /srv

RUN adduser -D -u 1234 worker
USER worker

EXPOSE 8080
