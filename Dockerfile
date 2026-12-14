FROM node:22-bookworm-slim

# Install Python 3 and yt-dlp for live TikTok video, profile, and photo slideshow extraction
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    ca-certificates \
  && pip3 install --no-cache-dir --break-system-packages yt-dlp \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/*

# Ensure `python` command points to python3
RUN ln -sf /usr/bin/python3 /usr/bin/python

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

ENV NODE_ENV=production
ENV PORT=7860
ENV HOSTNAME=0.0.0.0
EXPOSE 7860

CMD ["sh", "-c", "npx next start -H 0.0.0.0 -p ${PORT:-7860}"]
