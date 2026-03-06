# 🗄 DATABASE SCHEMA — Auto Marketing Tool

> **Phiên bản:** 1.0  
> **Cập nhật:** 05/03/2026  
> **ORM:** Prisma 5.x  
> **Database:** PostgreSQL 16

---

## 1. Entity Relationship Diagram (ERD)

```
┌─────────────┐     ┌─────────────┐     ┌─────────────────┐
│   plans     │     │   tenants   │     │     users       │
├─────────────┤     ├─────────────┤     ├─────────────────┤
│ id (PK)     │◄────│ plan_id(FK) │◄───┐│ id (PK)         │
│ name        │     │ id (PK)     │    ││ tenant_id (FK)  │─┐
│ price       │     │ name        │    ││ email           │ │
│ max_members │     │ slug        │    ││ password_hash   │ │
│ max_posts   │     │ logo_url    │    ││ name            │ │
│ max_pipelines│    │ brand_config│    ││ role            │ │
│ ai_credits  │     │ status      │    ││ avatar_url      │ │
│ features    │     │ created_at  │    ││ created_at      │ │
│ created_at  │     │ expires_at  │    │└─────────────────┘ │
└─────────────┘     └──────┬──────┘    │                    │
                           │           │                    │
                    ┌──────┴──────┐    │                    │
                    │             │    │                    │
              ┌─────▼─────┐ ┌────▼────▼────┐ ┌────────────▼──┐
              │ pipelines │ │social_accounts│ │ brand_configs │
              ├───────────┤ ├──────────────┤ ├───────────────┤
              │ id (PK)   │ │ id (PK)      │ │ id (PK)       │
              │ tenant_id │ │ tenant_id    │ │ tenant_id     │
              │ created_by│ │ platform     │ │ colors        │
              │ name      │ │ account_name │ │ typography    │
              │ keyword   │ │ access_token │ │ tone_of_voice │
              │ goal      │ │ refresh_token│ │ slogan        │
              │ strategy  │ │ page_id      │ │ banned_words  │
              │ status    │ │ expires_at   │ │ competitors   │
              │ created_at│ │ connected_at │ │ guidelines    │
              └─────┬─────┘ └──────────────┘ │ updated_at    │
                    │                         └───────────────┘
                    │ 1:N
              ┌─────▼─────┐
              │   posts   │
              ├───────────┤     ┌──────────────┐
              │ id (PK)   │────►│ post_media   │
              │ pipeline_id│    ├──────────────┤
              │ tenant_id │     │ id (PK)      │
              │ type      │     │ post_id (FK) │
              │ caption   │     │ type         │
              │ prompt    │     │ url          │
              │ platforms │     │ thumbnail_url│
              │ scheduled │     │ alt_text     │
              │ published │     │ metadata     │
              │ status    │     │ created_at   │
              │ approval  │     └──────────────┘
              │ approved_by│
              │ day_number│     ┌──────────────┐
              │ created_at│────►│post_analytics│
              └───────────┘     ├──────────────┤
                                │ id (PK)      │
              ┌───────────┐     │ post_id (FK) │
              │ templates │     │ platform     │
              ├───────────┤     │ reach        │
              │ id (PK)   │     │ impressions  │
              │ tenant_id │     │ likes        │
              │ type      │     │ comments     │
              │ name      │     │ shares       │
              │ content   │     │ clicks       │
              │ category  │     │ ctr          │
              │ is_public │     │ fetched_at   │
              │ created_at│     └──────────────┘
              └───────────┘
```

---

## 2. Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================
// ENUMS
// ============================================

enum UserRole {
  SUPER_ADMIN
  BIZ_ADMIN
  MEMBER
}

enum TenantStatus {
  ACTIVE
  SUSPENDED
  EXPIRED
}

enum PipelineStatus {
  DRAFT
  ACTIVE
  PAUSED
  COMPLETED
}

enum PostStatus {
  DRAFT
  GENERATING
  READY
  SCHEDULED
  PUBLISHING
  PUBLISHED
  FAILED
}

enum ApprovalStatus {
  PENDING
  APPROVED
  REJECTED
}

enum PostType {
  TEXT
  IMAGE
  CAROUSEL
  VIDEO
  REEL
  STORY
}

enum Platform {
  FACEBOOK
  INSTAGRAM
  TIKTOK
  ZALO
  LINKEDIN
  YOUTUBE
  TWITTER
}

enum MediaType {
  IMAGE
  VIDEO
  AUDIO
}

enum TemplateType {
  PIPELINE
  PROMPT
  DESIGN
}

// ============================================
// MODELS
// ============================================

/// Gói dịch vụ (Starter, Growth, Business, Enterprise)
model Plan {
  id              String    @id @default(cuid())
  name            String    @unique
  slug            String    @unique
  price           Int       // VNĐ/tháng (0 = free trial)
  maxMembers      Int       @map("max_members")
  maxPostsMonth   Int       @map("max_posts_month")
  maxPipelines    Int       @map("max_pipelines")
  maxSocialAccounts Int     @map("max_social_accounts")
  aiCredits       Int       @map("ai_credits")
  features        Json      @default("{}")  // feature flags
  isActive        Boolean   @default(true) @map("is_active")
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  tenants         Tenant[]

  @@map("plans")
}

/// Doanh nghiệp (tenant) — đơn vị cách ly dữ liệu
model Tenant {
  id              String        @id @default(cuid())
  name            String
  slug            String        @unique
  logoUrl         String?       @map("logo_url")
  status          TenantStatus  @default(ACTIVE)
  aiCreditsUsed   Int           @default(0) @map("ai_credits_used")
  trialEndsAt     DateTime?     @map("trial_ends_at")
  createdAt       DateTime      @default(now()) @map("created_at")
  updatedAt       DateTime      @updatedAt @map("updated_at")
  expiresAt       DateTime?     @map("expires_at")

  // Relations
  planId          String        @map("plan_id")
  plan            Plan          @relation(fields: [planId], references: [id])
  users           User[]
  brandConfig     BrandConfig?
  pipelines       Pipeline[]
  posts           Post[]
  socialAccounts  SocialAccount[]
  templates       Template[]
  auditLogs       AuditLog[]

  @@map("tenants")
}

/// Người dùng hệ thống
model User {
  id              String    @id @default(cuid())
  email           String    @unique
  passwordHash    String?   @map("password_hash")
  name            String
  avatarUrl       String?   @map("avatar_url")
  role            UserRole  @default(MEMBER)
  isActive        Boolean   @default(true) @map("is_active")
  lastLoginAt     DateTime? @map("last_login_at")
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  // Relations
  tenantId        String?   @map("tenant_id")
  tenant          Tenant?   @relation(fields: [tenantId], references: [id])
  createdPipelines Pipeline[]  @relation("PipelineCreator")
  approvedPosts   Post[]       @relation("PostApprover")
  refreshTokens   RefreshToken[]

  @@index([tenantId])
  @@index([email])
  @@map("users")
}

/// Refresh token cho JWT authentication
model RefreshToken {
  id              String    @id @default(cuid())
  token           String    @unique
  expiresAt       DateTime  @map("expires_at")
  createdAt       DateTime  @default(now()) @map("created_at")

  userId          String    @map("user_id")
  user            User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("refresh_tokens")
}

/// Cấu hình thương hiệu (Brand Kit)
model BrandConfig {
  id              String    @id @default(cuid())
  colors          Json      @default("{}")  // { primary, secondary, accent }
  typography      Json      @default("{}")  // { heading, body, caption }
  toneOfVoice     String?   @map("tone_of_voice")
  slogan          String?
  tagline         String?
  brandGuidelines String?   @map("brand_guidelines") @db.Text
  bannedWords     String[]  @default([]) @map("banned_words")
  competitors     String[]  @default([])
  industry        String?
  targetAudience  String?   @map("target_audience") @db.Text
  updatedAt       DateTime  @updatedAt @map("updated_at")

  // Relations
  tenantId        String    @unique @map("tenant_id")
  tenant          Tenant    @relation(fields: [tenantId], references: [id], onDelete: Cascade)

  @@map("brand_configs")
}

/// Tài khoản mạng xã hội đã kết nối
model SocialAccount {
  id              String    @id @default(cuid())
  platform        Platform
  accountName     String    @map("account_name")
  accountId       String    @map("account_id") // platform-specific ID
  pageId          String?   @map("page_id")    // Facebook Page ID
  accessToken     String    @map("access_token") @db.Text // encrypted
  refreshToken    String?   @map("refresh_token") @db.Text // encrypted
  tokenExpiresAt  DateTime? @map("token_expires_at")
  avatarUrl       String?   @map("avatar_url")
  isActive        Boolean   @default(true) @map("is_active")
  connectedAt     DateTime  @default(now()) @map("connected_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  // Relations
  tenantId        String    @map("tenant_id")
  tenant          Tenant    @relation(fields: [tenantId], references: [id], onDelete: Cascade)

  @@unique([tenantId, platform, accountId])
  @@index([tenantId])
  @@map("social_accounts")
}

/// Pipeline — chiến lược nội dung
model Pipeline {
  id              String          @id @default(cuid())
  name            String
  keyword         String
  goal            String?         // "sales" | "brand_awareness" | "engagement"
  platforms       Platform[]
  duration        Int?            // số ngày chiến dịch
  totalPosts      Int             @default(0) @map("total_posts")
  strategy        Json            @default("{}") // AI-generated strategy
  status          PipelineStatus  @default(DRAFT)
  startDate       DateTime?       @map("start_date")
  endDate         DateTime?       @map("end_date")
  createdAt       DateTime        @default(now()) @map("created_at")
  updatedAt       DateTime        @updatedAt @map("updated_at")

  // Relations
  tenantId        String          @map("tenant_id")
  tenant          Tenant          @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  createdById     String          @map("created_by")
  createdBy       User            @relation("PipelineCreator", fields: [createdById], references: [id])
  posts           Post[]

  @@index([tenantId])
  @@index([tenantId, status])
  @@map("pipelines")
}

/// Bài đăng (content)
model Post {
  id              String          @id @default(cuid())
  type            PostType        @default(TEXT)
  caption         String?         @db.Text
  promptUsed      String?         @map("prompt_used") @db.Text
  platforms       Platform[]
  hashtags        String[]        @default([])
  cta             String?         // Call to Action text
  dayNumber       Int?            @map("day_number") // ngày thứ mấy trong pipeline
  tone            String?
  status          PostStatus      @default(DRAFT)
  approvalStatus  ApprovalStatus  @default(PENDING) @map("approval_status")
  scheduledAt     DateTime?       @map("scheduled_at")
  publishedAt     DateTime?       @map("published_at")
  errorMessage    String?         @map("error_message")
  retryCount      Int             @default(0) @map("retry_count")
  createdAt       DateTime        @default(now()) @map("created_at")
  updatedAt       DateTime        @updatedAt @map("updated_at")

  // Relations
  tenantId        String          @map("tenant_id")
  tenant          Tenant          @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  pipelineId      String?         @map("pipeline_id")
  pipeline        Pipeline?       @relation(fields: [pipelineId], references: [id], onDelete: SetNull)
  approvedById    String?         @map("approved_by")
  approvedBy      User?           @relation("PostApprover", fields: [approvedById], references: [id])
  media           PostMedia[]
  analytics       PostAnalytics[]
  publishLogs     PublishLog[]

  @@index([tenantId])
  @@index([tenantId, status])
  @@index([tenantId, scheduledAt])
  @@index([pipelineId])
  @@map("posts")
}

/// Media files cho bài đăng
model PostMedia {
  id              String    @id @default(cuid())
  type            MediaType
  url             String    // S3 URL
  thumbnailUrl    String?   @map("thumbnail_url")
  altText         String?   @map("alt_text")
  width           Int?
  height          Int?
  durationSeconds Float?    @map("duration_seconds") // video duration
  sizeBytes       Int?      @map("size_bytes")
  metadata        Json      @default("{}")
  sortOrder       Int       @default(0) @map("sort_order")
  createdAt       DateTime  @default(now()) @map("created_at")

  // Relations
  postId          String    @map("post_id")
  post            Post      @relation(fields: [postId], references: [id], onDelete: Cascade)

  @@index([postId])
  @@map("post_media")
}

/// Analytics dữ liệu cho bài đăng
model PostAnalytics {
  id              String    @id @default(cuid())
  platform        Platform
  platformPostId  String?   @map("platform_post_id")
  reach           Int       @default(0)
  impressions     Int       @default(0)
  likes           Int       @default(0)
  comments        Int       @default(0)
  shares          Int       @default(0)
  saves           Int       @default(0)
  clicks          Int       @default(0)
  ctr             Float     @default(0) // Click-through rate
  engagementRate  Float     @default(0) @map("engagement_rate")
  fetchedAt       DateTime  @default(now()) @map("fetched_at")

  // Relations
  postId          String    @map("post_id")
  post            Post      @relation(fields: [postId], references: [id], onDelete: Cascade)

  @@index([postId])
  @@index([postId, platform])
  @@map("post_analytics")
}

/// Log đăng bài
model PublishLog {
  id              String    @id @default(cuid())
  platform        Platform
  platformPostId  String?   @map("platform_post_id")
  status          String    // "success" | "failed" | "retrying"
  errorMessage    String?   @map("error_message")
  responseData    Json?     @map("response_data")
  attemptNumber   Int       @default(1) @map("attempt_number")
  publishedAt     DateTime  @default(now()) @map("published_at")

  // Relations
  postId          String    @map("post_id")
  post            Post      @relation(fields: [postId], references: [id], onDelete: Cascade)

  @@index([postId])
  @@map("publish_logs")
}

/// Template library
model Template {
  id              String        @id @default(cuid())
  type            TemplateType
  name            String
  description     String?
  content         Json          // template data
  category        String?       // "F&B", "Fashion", "Education"...
  isPublic        Boolean       @default(false) @map("is_public")
  usageCount      Int           @default(0) @map("usage_count")
  createdAt       DateTime      @default(now()) @map("created_at")
  updatedAt       DateTime      @updatedAt @map("updated_at")

  // Relations (null tenant_id = system template)
  tenantId        String?       @map("tenant_id")
  tenant          Tenant?       @relation(fields: [tenantId], references: [id], onDelete: Cascade)

  @@index([tenantId])
  @@index([type, category])
  @@map("templates")
}

/// Audit log
model AuditLog {
  id              String    @id @default(cuid())
  action          String    // "create", "update", "delete", "login", "publish"
  entity          String    // "pipeline", "post", "user", "social_account"
  entityId        String?   @map("entity_id")
  details         Json      @default("{}")
  ipAddress       String?   @map("ip_address")
  userAgent       String?   @map("user_agent")
  userId          String?   @map("user_id")
  createdAt       DateTime  @default(now()) @map("created_at")

  // Relations
  tenantId        String?   @map("tenant_id")
  tenant          Tenant?   @relation(fields: [tenantId], references: [id], onDelete: SetNull)

  @@index([tenantId])
  @@index([action, entity])
  @@index([createdAt])
  @@map("audit_logs")
}
```

---

## 3. Indexes & Performance

### Critical Indexes

| Bảng | Index | Mục đích |
|---|---|---|
| `users` | `(tenant_id)` | Truy vấn users theo tenant |
| `users` | `(email)` | Login lookup |
| `pipelines` | `(tenant_id, status)` | Dashboard pipeline list |
| `posts` | `(tenant_id, status)` | Content listing |
| `posts` | `(tenant_id, scheduled_at)` | Scheduler query |
| `posts` | `(pipeline_id)` | Pipeline posts |
| `post_analytics` | `(post_id, platform)` | Analytics aggregation |
| `audit_logs` | `(tenant_id)`, `(action, entity)` | Log queries |

### RLS Policy (PostgreSQL)

```sql
-- Enable RLS on all tenant-scoped tables
ALTER TABLE pipelines ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_accounts ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see data from their tenant
CREATE POLICY tenant_isolation ON pipelines
  USING (tenant_id = current_setting('app.current_tenant_id')::text);

CREATE POLICY tenant_isolation ON posts
  USING (tenant_id = current_setting('app.current_tenant_id')::text);

CREATE POLICY tenant_isolation ON social_accounts
  USING (tenant_id = current_setting('app.current_tenant_id')::text);
```

---

## 4. Data Migration Strategy

### Migration Naming Convention
```
YYYYMMDDHHMMSS_description.sql

Ví dụ:
20260305100000_initial_schema.sql
20260310120000_add_video_processing_fields.sql
20260315140000_add_analytics_indexes.sql
```

### Seed Data

```typescript
// prisma/seed.ts

// 1. Plans (gói dịch vụ)
// 2. Super Admin user
// 3. Sample tenant (demo)
// 4. Sample pipeline + posts (demo)
// 5. Public templates
```

---

*Xem thêm: [Architecture](ARCHITECTURE.md) | [API Specification](API_SPECIFICATION.md)*
