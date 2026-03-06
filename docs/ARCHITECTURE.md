# 🏗 ARCHITECTURE — Auto Marketing Tool

> **Phiên bản:** 1.0  
> **Cập nhật:** 05/03/2026

---

## 1. High-Level Architecture

```
┌───────────────────────────────────────────────────────────────────┐
│                           CLIENT LAYER                             │
│                                                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐│
│  │ Web App      │  │ Mobile App   │  │ External APIs            ││
│  │ (Next.js)    │  │ (Phase 3)    │  │ (White-label, Phase 3)   ││
│  └──────┬───────┘  └──────┬───────┘  └───────────┬──────────────┘│
└─────────┼─────────────────┼──────────────────────┼───────────────┘
          │                 │                      │
          └─────────────────┼──────────────────────┘
                            │
                     ┌──────▼───────┐
                     │ API Gateway  │  (REST + WebSocket)
                     │ (Kong/Nginx) │
                     └──────┬───────┘
                            │
┌───────────────────────────▼───────────────────────────────────────┐
│                         BACKEND LAYER                              │
│                        (NestJS / Node.js)                          │
│                                                                    │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │                    API Services                              │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │   │
│  │  │ Auth &   │ │ Pipeline │ │ Content  │ │ Social Media │  │   │
│  │  │ Tenant   │ │ Service  │ │ Service  │ │ Service      │  │   │
│  │  │ Service  │ │          │ │          │ │              │  │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │   │
│  │  │Analytics │ │ Brand    │ │ Template │ │ Billing      │  │   │
│  │  │ Service  │ │ Service  │ │ Service  │ │ Service      │  │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │   │
│  └────────────────────────────────────────────────────────────┘   │
│                                                                    │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │                    AI Services                               │   │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────────────┐   │   │
│  │  │ Text Gen   │  │ Image Gen  │  │ Video Gen          │   │   │
│  │  │ GPT/Gemini │  │ DALL-E/Flux│  │ Runway/Kling+FFmpeg│   │   │
│  │  └────────────┘  └────────────┘  └────────────────────┘   │   │
│  │  ┌────────────┐  ┌────────────┐                           │   │
│  │  │ TTS Service│  │ Analysis   │                           │   │
│  │  │ ElevenLabs │  │ Service    │                           │   │
│  │  └────────────┘  └────────────┘                           │   │
│  └────────────────────────────────────────────────────────────┘   │
│                                                                    │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │                  Background Workers                          │   │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────────────┐   │   │
│  │  │ Post       │  │ Analytics  │  │ Notification       │   │   │
│  │  │ Scheduler  │  │ Collector  │  │ Worker             │   │   │
│  │  └────────────┘  └────────────┘  └────────────────────┘   │   │
│  │  ┌────────────┐  ┌────────────┐                           │   │
│  │  │ Video      │  │ AI Credit  │                           │   │
│  │  │ Processor  │  │ Tracker    │                           │   │
│  │  └────────────┘  └────────────┘                           │   │
│  └────────────────────────────────────────────────────────────┘   │
└───────────────────────────┬───────────────────────────────────────┘
                            │
┌───────────────────────────▼───────────────────────────────────────┐
│                         DATA LAYER                                 │
│                                                                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐ │
│  │PostgreSQL│  │  Redis   │  │ S3/MinIO │  │ BullMQ (Redis)   │ │
│  │ Main DB  │  │  Cache   │  │  Media   │  │ Job Queue        │ │
│  │ + RLS    │  │+ Session │  │ Storage  │  │                  │ │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────────┘ │
└───────────────────────────────────────────────────────────────────┘
```

---

## 2. Tech Stack Chi Tiết

### 2.1 Frontend

| Công nghệ | Phiên bản | Vai trò |
|---|---|---|
| **Next.js** | 15.x | Framework React, SSR/SSG, App Router |
| **TypeScript** | 5.x | Type safety |
| **Shadcn/ui** | Latest | Component library (Radix-based) |
| **Tailwind CSS** | 4.x | Utility-first styling |
| **TanStack Query** | 5.x | Server state management |
| **Zustand** | 5.x | Client state management |
| **React Hook Form** | 7.x | Form handling |
| **Zod** | 3.x | Schema validation |
| **date-fns** | 3.x | Date manipulation |
| **Recharts** | 2.x | Charts & analytics visualization |
| **DnD Kit** | 6.x | Drag & drop (calendar, pipeline editor) |
| **Tiptap** | 2.x | Rich text editor cho content |

### 2.2 Backend

| Công nghệ | Phiên bản | Vai trò |
|---|---|---|
| **NestJS** | 10.x | Backend framework, modular architecture |
| **TypeScript** | 5.x | Type safety |
| **Prisma** | 5.x | ORM + migrations + type-safe queries |
| **Passport.js** | 0.7.x | Authentication strategies |
| **BullMQ** | 5.x | Job queue (post scheduling, video processing) |
| **fluent-ffmpeg** | 2.x | FFmpeg wrapper cho video processing |
| **Sharp** | 0.33.x | Image processing (resize, watermark) |
| **Multer** | 1.x | File upload handling |
| **class-validator** | 0.14.x | DTO validation |
| **Swagger** | (via NestJS) | API documentation |

### 2.3 Infrastructure

| Công nghệ | Vai trò |
|---|---|
| **PostgreSQL 16** | Primary database (RLS support) |
| **Redis 7** | Cache, sessions, BullMQ backend |
| **AWS S3 / MinIO** | Media storage (images, videos) |
| **Docker + Docker Compose** | Containerization |
| **Nginx** | Reverse proxy, SSL termination |
| **GitHub Actions** | CI/CD pipeline |
| **Sentry** | Error tracking |
| **Grafana + Prometheus** | Metrics & monitoring |

---

## 3. NestJS Backend Modules

```
backend/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   │
│   ├── common/                        # Shared utilities
│   │   ├── decorators/                # Custom decorators
│   │   │   ├── tenant.decorator.ts    # @CurrentTenant()
│   │   │   └── roles.decorator.ts     # @Roles()
│   │   ├── guards/                    # Auth & role guards
│   │   │   ├── jwt-auth.guard.ts
│   │   │   ├── roles.guard.ts
│   │   │   └── tenant.guard.ts
│   │   ├── interceptors/
│   │   │   └── tenant.interceptor.ts  # Auto-inject tenant_id
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts
│   │   └── pipes/
│   │       └── validation.pipe.ts
│   │
│   ├── modules/
│   │   ├── auth/                      # 🔐 Authentication
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── strategies/
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   ├── google.strategy.ts
│   │   │   │   └── local.strategy.ts
│   │   │   └── dto/
│   │   │       ├── login.dto.ts
│   │   │       └── register.dto.ts
│   │   │
│   │   ├── tenants/                   # 🏢 Multi-tenant
│   │   │   ├── tenants.module.ts
│   │   │   ├── tenants.controller.ts
│   │   │   ├── tenants.service.ts
│   │   │   └── dto/
│   │   │
│   │   ├── users/                     # 👥 User management
│   │   │   ├── users.module.ts
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   └── dto/
│   │   │
│   │   ├── brand/                     # 🎨 Brand Kit
│   │   │   ├── brand.module.ts
│   │   │   ├── brand.controller.ts
│   │   │   ├── brand.service.ts
│   │   │   └── dto/
│   │   │
│   │   ├── pipelines/                 # 📋 Pipeline management
│   │   │   ├── pipelines.module.ts
│   │   │   ├── pipelines.controller.ts
│   │   │   ├── pipelines.service.ts
│   │   │   └── dto/
│   │   │
│   │   ├── content/                   # 📝 Content (posts)
│   │   │   ├── content.module.ts
│   │   │   ├── content.controller.ts
│   │   │   ├── content.service.ts
│   │   │   └── dto/
│   │   │
│   │   ├── social/                    # 📱 Social media connections
│   │   │   ├── social.module.ts
│   │   │   ├── social.controller.ts
│   │   │   ├── social.service.ts
│   │   │   ├── providers/
│   │   │   │   ├── facebook.provider.ts
│   │   │   │   ├── instagram.provider.ts
│   │   │   │   ├── tiktok.provider.ts
│   │   │   │   └── zalo.provider.ts
│   │   │   └── dto/
│   │   │
│   │   ├── ai/                        # 🤖 AI services
│   │   │   ├── ai.module.ts
│   │   │   ├── ai.controller.ts
│   │   │   ├── ai.service.ts
│   │   │   ├── providers/
│   │   │   │   ├── openai.provider.ts
│   │   │   │   ├── gemini.provider.ts
│   │   │   │   ├── dalle.provider.ts
│   │   │   │   ├── flux.provider.ts
│   │   │   │   ├── runway.provider.ts
│   │   │   │   └── elevenlabs.provider.ts
│   │   │   ├── prompts/
│   │   │   │   ├── pipeline-generation.prompt.ts
│   │   │   │   ├── content-creation.prompt.ts
│   │   │   │   └── analysis.prompt.ts
│   │   │   └── dto/
│   │   │
│   │   ├── scheduler/                 # ⏰ Post scheduling
│   │   │   ├── scheduler.module.ts
│   │   │   ├── scheduler.service.ts
│   │   │   └── scheduler.processor.ts
│   │   │
│   │   ├── video/                     # 🎬 Video processing
│   │   │   ├── video.module.ts
│   │   │   ├── video.service.ts
│   │   │   └── video.processor.ts
│   │   │
│   │   ├── analytics/                 # 📊 Analytics
│   │   │   ├── analytics.module.ts
│   │   │   ├── analytics.controller.ts
│   │   │   ├── analytics.service.ts
│   │   │   └── analytics.collector.ts
│   │   │
│   │   ├── templates/                 # 📑 Template library
│   │   │   ├── templates.module.ts
│   │   │   ├── templates.controller.ts
│   │   │   └── templates.service.ts
│   │   │
│   │   ├── billing/                   # 💰 Billing & plans
│   │   │   ├── billing.module.ts
│   │   │   ├── billing.controller.ts
│   │   │   ├── billing.service.ts
│   │   │   └── dto/
│   │   │
│   │   ├── media/                     # 🖼 Media upload/storage
│   │   │   ├── media.module.ts
│   │   │   ├── media.controller.ts
│   │   │   └── media.service.ts
│   │   │
│   │   └── notifications/            # 🔔 Notifications
│   │       ├── notifications.module.ts
│   │       └── notifications.service.ts
│   │
│   └── prisma/                        # 🗄 Prisma config
│       ├── prisma.module.ts
│       ├── prisma.service.ts
│       └── schema.prisma
│
├── test/
├── Dockerfile
└── package.json
```

---

## 4. Data Flow Diagrams

### 4.1 Pipeline Creation Flow

```
Client                   Backend                    AI Service           Database
  │                        │                           │                    │
  │ POST /pipelines        │                           │                    │
  │ {keyword, goal,...}    │                           │                    │
  │───────────────────────►│                           │                    │
  │                        │ Validate + check credits  │                    │
  │                        │──────────────────────────►│                    │
  │                        │                           │ Analyze keyword    │
  │                        │                           │ Generate strategy  │
  │                        │◄──────────────────────────│                    │
  │                        │ Save pipeline             │                    │
  │                        │──────────────────────────────────────────────►│
  │                        │                           │                    │
  │ WebSocket: pipeline    │                           │                    │
  │ created                │                           │                    │
  │◄───────────────────────│                           │                    │
```

### 4.2 Content Generation Flow

```
Client                Backend              AI Text         AI Image        Queue
  │                     │                    │                │              │
  │ POST /content       │                    │                │              │
  │ /generate           │                    │                │              │
  │────────────────────►│                    │                │              │
  │                     │ Add to job queue   │                │              │──►
  │ 202 Accepted        │                    │                │              │
  │◄────────────────────│                    │                │              │
  │                     │                    │                │              │
  │                     │ Process job        │                │              │
  │                     │───────────────────►│                │              │
  │                     │ Caption generated  │                │              │
  │                     │◄───────────────────│                │              │
  │                     │────────────────────────────────────►│              │
  │                     │ Image generated    │                │              │
  │                     │◄────────────────────────────────────│              │
  │                     │ Save to DB + S3    │                │              │
  │                     │                    │                │              │
  │ WebSocket: content  │                    │                │              │
  │ ready               │                    │                │              │
  │◄────────────────────│                    │                │              │
```

### 4.3 Auto-Posting Flow

```
Scheduler Worker         Backend            Social API         Database
     │                     │                    │                  │
     │ Check scheduled     │                    │                  │
     │ posts (cron)        │                    │                  │
     │────────────────────►│                    │                  │
     │                     │ Get due posts      │                  │
     │                     │─────────────────────────────────────►│
     │                     │ Posts list         │                  │
     │                     │◄─────────────────────────────────────│
     │                     │                    │                  │
     │                     │ Publish to FB      │                  │
     │                     │───────────────────►│                  │
     │                     │ Success / Error    │                  │
     │                     │◄───────────────────│                  │
     │                     │                    │                  │
     │                     │ Update status      │                  │
     │                     │─────────────────────────────────────►│
     │                     │                    │                  │
     │                     │ Notify admin       │                  │
     │                     │ (if error)         │                  │
```

### 4.4 Video Processing Pipeline

```
AI Video Gen          FFmpeg Worker          S3 Storage          Database
     │                     │                    │                  │
     │ Clip 1 (5s)         │                    │                  │
     │────────────────────►│                    │                  │
     │ Clip 2 (5s)         │                    │                  │
     │────────────────────►│                    │                  │
     │ Clip N...           │                    │                  │
     │────────────────────►│                    │                  │
     │                     │                    │                  │
     │                     │ Concat clips       │                  │
     │                     │ Add transitions    │                  │
     │                     │ Add audio (TTS+BGM)│                  │
     │                     │ Add watermark      │                  │
     │                     │ Export multi-format │                  │
     │                     │                    │                  │
     │                     │ Upload final video  │                  │
     │                     │───────────────────►│                  │
     │                     │ URL                │                  │
     │                     │◄───────────────────│                  │
     │                     │                    │                  │
     │                     │ Update post record │                  │
     │                     │─────────────────────────────────────►│
```

---

## 5. Multi-Tenant Architecture

### Strategy: Shared Database + Row-Level Security

```
┌─────────────────────────────────────────────────┐
│                  PostgreSQL                       │
│                                                   │
│  ┌─────────────────────────────────────────────┐ │
│  │              Shared Tables                    │ │
│  │                                               │ │
│  │  tenants     users      pipelines    posts   │ │
│  │  ───────     ─────      ─────────    ─────   │ │
│  │  id          id         id           id      │ │
│  │  name        tenant_id  tenant_id    tenant_id│ │
│  │  ...         ...        ...          ...     │ │
│  │                                               │ │
│  │  RLS Policy: WHERE tenant_id = current_tenant │ │
│  └─────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

### Request Flow

```
1. Client sends request with JWT
2. JWT contains: { userId, tenantId, role }
3. TenantGuard validates tenantId
4. TenantInterceptor sets current tenant context
5. Prisma middleware auto-filters by tenant_id
6. Response returns only tenant-scoped data
```

---

## 6. Security Architecture

### Authentication Flow

```
┌────────────────────────────────────────────────────────┐
│                     Auth Flow                            │
│                                                          │
│  [Login/Register] ──► [Validate] ──► [JWT Token]        │
│                                       ├── Access Token   │
│                                       │   (15 min)       │
│                                       └── Refresh Token  │
│                                           (7 days)       │
│                                                          │
│  [API Request] ──► [JWT Guard] ──► [Role Guard]          │
│                                    ──► [Tenant Guard]    │
│                                        ──► [Handler]     │
└────────────────────────────────────────────────────────┘
```

### Security Measures

| Layer | Measure |
|---|---|
| **Transport** | HTTPS/TLS 1.3 |
| **Authentication** | JWT + Refresh Token rotation |
| **Authorization** | Role-based (RBAC) + Tenant isolation |
| **Data** | RLS, encrypted social tokens (AES-256) |
| **API** | Rate limiting, CORS, Helmet headers |
| **Monitoring** | Audit log, Sentry error tracking |
| **Social Tokens** | Encrypted at rest, refresh on expiry |

---

## 7. Scalability Considerations

### Phase 1 (MVP) — Single Server
```
VPS (4 vCPU, 8GB RAM)
├── Docker Compose
│   ├── Next.js (Frontend)
│   ├── NestJS (Backend)
│   ├── PostgreSQL
│   ├── Redis
│   └── MinIO (S3-compatible)
```

### Phase 2+ — Horizontal Scaling
```
Load Balancer (Nginx)
├── Frontend Instance 1..N (Vercel / Static)
├── Backend Instance 1..N (Auto-scaling)
│   ├── API Servers
│   └── Worker Servers (BullMQ processors)
├── PostgreSQL (Primary + Read Replica)
├── Redis Cluster
└── AWS S3 (Media)
```

### Performance Targets

| Metric | Target |
|---|---|
| API Response Time (P95) | < 200ms |
| Content Generation | < 30s (text + image) |
| Post Scheduling Accuracy | ± 1 minute |
| System Uptime | 99.5% |
| Concurrent Users | 100+ (Phase 1) |

---

*Xem thêm: [Database Schema](DATABASE_SCHEMA.md) | [API Specification](API_SPECIFICATION.md) | [Deployment Guide](DEPLOYMENT_GUIDE.md)*
