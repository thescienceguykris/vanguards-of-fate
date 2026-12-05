# Static site served by unprivileged nginx on port 8080.
FROM node:22-alpine@sha256:4e5e4d771c83a7427bf92fa7706b43a3bb0e0374ff2583319a4af2e46e05e694 AS validate
WORKDIR /src
COPY scripts/ scripts/
COPY site/ site/
RUN node scripts/validate.mjs site/data/deck.json

FROM nginxinc/nginx-unprivileged:1.27-alpine@sha256:65e3e85dbaed8ba248841d9d58a899b6197106c23cb0ff1a132b7bfe0547e4c0
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=validate /src/site/ /usr/share/nginx/html/
EXPOSE 8080
