# 🚀 DEPLOYMENT GUIDE — Auto Marketing Tool

> **Phiên bản:** 1.0  
> **Cập nhật:** 05/03/2026

---

## 1. Deployment Overview

### Environments

| Environment | Mục đích | URL |
|---|---|---|
| **Development** | Local development | `localhost:3000/3001` |
| **Staging** | Testing trước production | `staging.automarketing.vn` |
| **Production** | Live | `automarketing.vn` |

### Architecture Tổng Quan

```
                    ┌──────────────────┐
                    │   Cloudflare     │
                    │   DNS + CDN      │
                    └────────┬─────────┘
                             │
                    ┌────────▼─────────┐
                    │   Nginx          │
                    │   Reverse Proxy  │
                    │   + SSL (Let's   │
                    │     Encrypt)     │
                    └────────┬─────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
     ┌────────▼──────┐ ┌────▼────┐ ┌───────▼───────┐
     │ Next.js       │ │ NestJS  │ │ NestJS Worker │
     │ (Frontend)    │ │ (API)   │ │ (BullMQ Jobs) │
     │ :3000         │ │ :3001   │ │               │
     └───────────────┘ └────┬────┘ └───────┬───────┘
                            │              │
              ┌─────────────┼──────────────┼────────┐
              │             │              │        │
     ┌────────▼──┐  ┌──────▼──┐  ┌───────▼──┐ ┌───▼──┐
     │PostgreSQL │  │  Redis  │  │  MinIO   │ │FFmpeg│
     │  :5432    │  │  :6379  │  │  :9000   │ │      │
     └───────────┘  └─────────┘  └──────────┘ └──────┘
```

---

## 2. Docker Setup

### 2.1 Dockerfile — Backend

```dockerfile
# backend/Dockerfile
FROM node:20-alpine AS base
RUN apk add --no-cache ffmpeg
RUN npm install -g pnpm

# Dependencies
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
COPY prisma ./prisma/
RUN pnpm install --frozen-lockfile
RUN pnpm prisma generate

# Build
FROM base AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

# Production
FROM base AS production
WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/package.json ./

EXPOSE 3001
CMD ["node", "dist/main.js"]
```

### 2.2 Dockerfile — Frontend

```dockerfile
# frontend/Dockerfile
FROM node:20-alpine AS base
RUN npm install -g pnpm

# Dependencies
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Build
FROM base AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN pnpm build

# Production
FROM base AS production
WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

EXPOSE 3000
CMD ["node", "server.js"]
```

### 2.3 Docker Compose — Production

```yaml
# docker-compose.yml
version: '3.8'

services:
  # ===== Frontend =====
  frontend:
    build:
      context: ./frontend
      args:
        NEXT_PUBLIC_API_URL: ${API_URL}
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    restart: unless-stopped
    depends_on:
      - backend

  # ===== Backend API =====
  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_HOST=redis
      - REDIS_PORT=6379
      - JWT_SECRET=${JWT_SECRET}
      - JWT_REFRESH_SECRET=${JWT_REFRESH_SECRET}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - S3_ENDPOINT=http://minio:9000
      - S3_BUCKET=${S3_BUCKET}
      - S3_ACCESS_KEY=${S3_ACCESS_KEY}
      - S3_SECRET_KEY=${S3_SECRET_KEY}
    restart: unless-stopped
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy

  # ===== Background Worker =====
  worker:
    build: ./backend
    command: ["node", "dist/worker.js"]
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_HOST=redis
    restart: unless-stopped
    depends_on:
      - backend

  # ===== PostgreSQL =====
  postgres:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_DB: auto_marketing
      POSTGRES_USER: ${DB_USER:-postgres}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5
    restart: unless-stopped

  # ===== Redis =====
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    command: redis-server --appendonly yes --requirepass ${REDIS_PASSWORD:-}
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5
    restart: unless-stopped

  # ===== MinIO (S3-compatible) =====
  minio:
    image: minio/minio
    ports:
      - "9000:9000"
      - "9001:9001"
    environment:
      MINIO_ROOT_USER: ${S3_ACCESS_KEY}
      MINIO_ROOT_PASSWORD: ${S3_SECRET_KEY}
    volumes:
      - minio_data:/data
    command: server /data --console-address ":9001"
    restart: unless-stopped

  # ===== Nginx =====
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./nginx/ssl:/etc/nginx/ssl
      - certbot_data:/var/www/certbot
    depends_on:
      - frontend
      - backend
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
  minio_data:
  certbot_data:
```

### 2.4 Docker Compose — Development

```yaml
# docker-compose.dev.yml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_DB: auto_marketing
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - dev_postgres:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  minio:
    image: minio/minio
    ports:
      - "9000:9000"
      - "9001:9001"
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    volumes:
      - dev_minio:/data
    command: server /data --console-address ":9001"

volumes:
  dev_postgres:
  dev_minio:
```

---

## 3. Nginx Configuration

```nginx
# nginx/nginx.conf

upstream frontend {
    server frontend:3000;
}

upstream backend {
    server backend:3001;
}

server {
    listen 80;
    server_name automarketing.vn www.automarketing.vn;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name automarketing.vn www.automarketing.vn;

    ssl_certificate     /etc/nginx/ssl/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/privkey.pem;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Strict-Transport-Security "max-age=31536000" always;

    # API proxy
    location /api/ {
        proxy_pass http://backend/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # File upload limit
        client_max_body_size 100M;
    }

    # WebSocket proxy
    location /ws {
        proxy_pass http://backend/ws;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 86400;
    }

    # Frontend proxy
    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 4. CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'

      - run: pnpm install
      - run: pnpm lint
      - run: pnpm test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Deploy to server
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /opt/auto-marketing
            git pull origin main
            docker compose build
            docker compose up -d
            docker compose exec backend npx prisma migrate deploy
```

---

## 5. Production Checklist

### Bảo mật
- [ ] Đổi `JWT_SECRET` và `JWT_REFRESH_SECRET` thành chuỗi ngẫu nhiên dài
- [ ] Đặt `REDIS_PASSWORD`
- [ ] Đổi PostgreSQL password mạnh
- [ ] Enable SSL/HTTPS
- [ ] Cấu hình CORS chỉ cho domain production
- [ ] Enable Rate Limiting
- [ ] Mã hóa social media tokens (AES-256)
- [ ] Setup Sentry cho error tracking

### Database
- [ ] Chạy `prisma migrate deploy` (không dùng `dev` ở production)
- [ ] Enable PostgreSQL RLS policies
- [ ] Setup database backup tự động (daily)
- [ ] Cấu hình connection pooling (PgBouncer nếu cần)

### Monitoring
- [ ] Setup Sentry (error tracking)
- [ ] Setup Grafana + Prometheus (metrics)
- [ ] Setup uptime monitoring (UptimeRobot / BetterStack)
- [ ] Setup log aggregation (Loki / ELK)
- [ ] Cấu hình alert (Telegram / Email) khi có lỗi

### Performance
- [ ] Enable Redis caching cho queries phổ biến
- [ ] Cấu hình image optimization (Sharp + WebP)
- [ ] Enable Gzip compression trong Nginx
- [ ] Setup CDN cho static assets (Cloudflare)

### Backup
- [ ] PostgreSQL: Daily backup → S3
- [ ] Redis: RDB snapshot
- [ ] Media files: S3 cross-region replication (nếu cần)
- [ ] Env files: Backup riêng (KHÔNG commit vào git)

---

## 6. Monitoring & Logging

### Sentry Setup

```typescript
// backend/src/main.ts
import * as Sentry from '@sentry/nestjs';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
});
```

### Health Check Endpoint

```
GET /health

Response:
{
  "status": "ok",
  "uptime": 86400,
  "database": "connected",
  "redis": "connected",
  "version": "1.0.0"
}
```

### Key Metrics to Monitor

| Metric | Alert threshold |
|---|---|
| API Response Time (P95) | > 500ms |
| Error Rate | > 1% |
| CPU Usage | > 80% |
| Memory Usage | > 85% |
| Disk Usage | > 90% |
| Database Connections | > 80% pool |
| BullMQ Queue Size | > 1000 jobs |
| Failed Posts | > 5 in 1 hour |

---

## 7. Scaling Strategies

### Horizontal Scaling (khi cần)

```
Phase 1 (0-50 DN):
  1 VPS (4 vCPU, 8GB RAM) → chạy all-in-one Docker Compose

Phase 2 (50-200 DN):
  VPS 1: Frontend + Backend API
  VPS 2: Workers + Video Processing
  Managed DB: PostgreSQL (AWS RDS / DigitalOcean)
  Managed Redis: Redis Cloud

Phase 3 (200+ DN):
  Kubernetes / AWS ECS
  Auto-scaling backend instances
  Read replicas cho database
  CDN cho media
```

---

## 8. Troubleshooting

| Vấn đề | Giải pháp |
|---|---|
| Database connection refused | Kiểm tra PostgreSQL đang chạy, `DATABASE_URL` đúng |
| Redis timeout | Kiểm tra Redis đang chạy, `REDIS_HOST` đúng |
| Facebook token expired | Chạy refresh token flow, kiểm tra Facebook App status |
| Video processing stuck | Kiểm tra FFmpeg installed, BullMQ worker running |
| AI credit hết | Kiểm tra API key balance, nâng gói hoặc mua thêm |
| File upload fail | Kiểm tra MinIO/S3 running, bucket exists, permissions |

---

*Xem thêm: [Architecture](ARCHITECTURE.md) | [Development Guide](DEVELOPMENT_GUIDE.md)*
