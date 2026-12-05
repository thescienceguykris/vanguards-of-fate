# Static site served by unprivileged nginx on port 8080.
FROM node:22-alpine AS validate
WORKDIR /src
COPY scripts/ scripts/
COPY site/ site/
RUN node scripts/validate.mjs site/data/deck.json

FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=validate /src/site/ /usr/share/nginx/html/
EXPOSE 8080
