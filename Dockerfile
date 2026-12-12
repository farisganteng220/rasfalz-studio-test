# Server bot Telegram (long polling) + API notifikasi/berita.
# Butuh host yang menjalankan proses Node terus-menerus: Railway, Render, Fly.io, atau VPS.
FROM node:22-alpine

WORKDIR /app

# Server tidak memakai dependency apa pun, jadi cukup satu file.
COPY server/index.mjs ./server/index.mjs

# Data disimpan di volume persisten yang di-mount ke /data.
ENV NODE_ENV=production \
    PORT=8787 \
    NOTIFICATIONS_FILE=/data/notifications.json \
    NEWS_FILE=/data/news.json

RUN mkdir -p /data

EXPOSE 8787

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/health" || exit 1

CMD ["node", "server/index.mjs"]
