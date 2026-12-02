FROM node:24-bookworm-slim

WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

COPY server.mjs ./
COPY data/cities.tsv.gz ./data/
COPY lib/ ./lib/
COPY public/ ./public/
COPY vendor/ ./vendor/

USER node
EXPOSE 3000
CMD ["node", "server.mjs"]
