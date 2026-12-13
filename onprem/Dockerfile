FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 poppler-utils \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY server.mjs pilot_engine.py index.html robots.txt archive-index.json ./
COPY onprem ./onprem

ENV PORT=8796
ENV HOST=0.0.0.0
ENV DATA_DIR=/data
ENV TEMPLATES_DIR=/templates
ENV PRANA_ONPREM=1

EXPOSE 8796
CMD ["node", "/app/server.mjs"]
