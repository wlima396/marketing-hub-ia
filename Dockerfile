FROM node:24-bookworm-slim@sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --include=dev
COPY . .
RUN npm run build && chmod -R a+rX dist

FROM nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03
USER 0:0
# Use the upstream APK signing key already present in the pinned image.
RUN apk --no-network del nginx-module-geoip nginx-module-image-filter nginx-module-njs nginx-module-xslt \
    && apk --no-cache add --repository '@nginx https://nginx.org/packages/alpine/v3.24/main' 'nginx@nginx=1.30.9-r1' \
    && apk --no-cache upgrade --repository '@nginx https://nginx.org/packages/alpine/v3.24/main'
COPY --chmod=0644 deploy/nginx/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist/ /srv/marketing-hub/
USER 101:101
EXPOSE 8080
ENTRYPOINT ["nginx", "-g", "daemon off;"]
