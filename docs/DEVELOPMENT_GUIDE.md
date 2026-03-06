# 👨‍💻 DEVELOPMENT GUIDE — Auto Marketing Tool

> **Phiên bản:** 1.0  
> **Cập nhật:** 05/03/2026

---

## 1. Yêu Cầu Môi Trường

### Phần mềm bắt buộc

| Phần mềm | Phiên bản | Lệnh kiểm tra |
|---|---|---|
| **Node.js** | >= 20.x LTS | `node --version` |
| **pnpm** | >= 9.x | `pnpm --version` |
| **PostgreSQL** | >= 15 | `psql --version` |
| **Redis** | >= 7 | `redis-cli --version` |
| **FFmpeg** | >= 6 | `ffmpeg -version` |
| **Docker** | >= 24 (tùy chọn) | `docker --version` |
| **Git** | >= 2.40 | `git --version` |

### Cài đặt nhanh (Windows)

```powershell
# Node.js (dùng nvm-windows)
nvm install 20
nvm use 20

# pnpm
npm install -g pnpm

# PostgreSQL — dùng Laragon hoặc tải trực tiếp
# Redis — dùng Memurai (Redis for Windows) hoặc Docker
# FFmpeg — tải từ ffmpeg.org và thêm vào PATH
```

### Cài đặt nhanh (Docker)

```bash
# Chạy toàn bộ infra bằng Docker Compose
docker compose -f docker-compose.dev.yml up -d
```

---

## 2. Setup Dự Án

### 2.1 Clone & Install

```bash
git clone <repo-url>
cd auto-marketing

# Cài đặt toàn bộ dependencies (monorepo)
pnpm install
```

### 2.2 Cấu Hình Environment

```bash
# Copy env mẫu
cp .env.example .env
```

#### Nội dung `.env` cần cấu hình:

```bash
# ============================================
# DATABASE
# ============================================
DATABASE_URL="postgresql://postgres:password@localhost:5432/auto_marketing?schema=public"

# ============================================
# REDIS
# ============================================
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# ============================================
# JWT
# ============================================
JWT_SECRET=your-super-secret-key-change-this
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_REFRESH_EXPIRES_IN=7d

# ============================================
# AI APIs
# ============================================
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=
DALLE_API_KEY=        # thường dùng chung OPENAI_API_KEY
FLUX_API_KEY=
RUNWAY_API_KEY=
ELEVENLABS_API_KEY=

# ============================================
# SOCIAL MEDIA APIs
# ============================================
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=
INSTAGRAM_CLIENT_ID=
INSTAGRAM_CLIENT_SECRET=
TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=

# ============================================
# STORAGE (S3)
# ============================================
S3_ENDPOINT=http://localhost:9000   # MinIO local
S3_BUCKET=auto-marketing
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_REGION=us-east-1

# ============================================
# APP
# ============================================
APP_URL=http://localhost:3000
API_URL=http://localhost:3001
NODE_ENV=development
PORT=3001
```

### 2.3 Setup Database

```bash
# Tạo database
createdb auto_marketing

# Chạy Prisma migration
pnpm --filter backend prisma migrate dev

# Seed dữ liệu mẫu
pnpm --filter backend prisma db seed

# Xem database (Prisma Studio)
pnpm --filter backend prisma studio
```

### 2.4 Chạy Development Server

```bash
# Terminal 1: Backend
pnpm --filter backend dev

# Terminal 2: Frontend
pnpm --filter frontend dev

# Hoặc chạy cả hai
pnpm dev
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:3001 |
| Swagger Docs | http://localhost:3001/api/docs |
| Prisma Studio | http://localhost:5555 |
| BullMQ Dashboard | http://localhost:3001/admin/queues |
| MinIO Console | http://localhost:9001 |

---

## 3. Cấu Trúc Monorepo

```
auto-marketing/
├── package.json              # Root package.json (workspaces)
├── pnpm-workspace.yaml       # pnpm workspace config
├── turbo.json                # Turborepo config (optional)
├── .env                      # Environment variables
├── .env.example
├── docker-compose.dev.yml    # Dev infrastructure
├── docker-compose.yml        # Production
│
├── frontend/                 # Next.js 15 app
│   ├── package.json
│   ├── next.config.ts
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   ├── src/
│   │   ├── app/              # App Router pages
│   │   │   ├── (auth)/       # Auth pages (login, register)
│   │   │   ├── (dashboard)/  # Dashboard pages
│   │   │   │   ├── page.tsx           # Dashboard home
│   │   │   │   ├── pipelines/         # Pipeline management
│   │   │   │   ├── content/           # Content management
│   │   │   │   ├── social/            # Social accounts
│   │   │   │   ├── analytics/         # Analytics
│   │   │   │   ├── brand/             # Brand Kit
│   │   │   │   └── settings/          # Settings
│   │   │   ├── admin/        # Super Admin pages
│   │   │   └── layout.tsx
│   │   ├── components/       # Reusable components
│   │   │   ├── ui/           # Shadcn/ui components
│   │   │   ├── layout/       # Layout components
│   │   │   ├── pipeline/     # Pipeline-specific
│   │   │   ├── content/      # Content-specific
│   │   │   └── analytics/    # Charts, metrics
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # Utilities
│   │   │   ├── api.ts        # API client (fetch wrapper)
│   │   │   ├── auth.ts       # Auth utilities
│   │   │   └── utils.ts
│   │   ├── stores/           # Zustand stores
│   │   └── types/            # TypeScript types
│   └── public/
│
├── backend/                  # NestJS app
│   ├── package.json
│   ├── nest-cli.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── main.ts
│   │   ├── app.module.ts
│   │   ├── common/           # Shared (guards, decorators, etc.)
│   │   ├── modules/          # Feature modules
│   │   └── prisma/           # Prisma config
│   ├── prisma/
│   │   ├── schema.prisma     # Database schema
│   │   ├── migrations/       # Migration files
│   │   └── seed.ts           # Seed data
│   └── test/
│
├── docs/                     # 📚 Tài liệu dự án
└── shared/                   # Shared types/utils (tùy chọn)
```

---

## 4. Coding Standards

### 4.1 TypeScript

```typescript
// ✅ Đúng: Dùng interface cho DTOs, type cho unions
interface CreatePipelineDto {
  keyword: string;
  goal: 'sales' | 'brand_awareness' | 'engagement';
  platforms: Platform[];
  duration?: number;
}

// ✅ Đúng: Explicit return types
async function createPipeline(dto: CreatePipelineDto): Promise<Pipeline> {
  // ...
}

// ❌ Sai: any type
function processData(data: any) { ... }

// ✅ Đúng: Unknown + type guard
function processData(data: unknown): ProcessedData {
  if (!isValidData(data)) throw new Error('Invalid data');
  // ...
}
```

### 4.2 Naming Conventions

| Loại | Convention | Ví dụ |
|---|---|---|
| **Files** | kebab-case | `create-pipeline.dto.ts` |
| **Classes** | PascalCase | `PipelineService` |
| **Functions** | camelCase | `createPipeline()` |
| **Constants** | UPPER_SNAKE | `MAX_RETRY_COUNT` |
| **Interfaces** | PascalCase | `IPipelineStrategy` |
| **Enums** | PascalCase + UPPER members | `PostStatus.PUBLISHED` |
| **DB columns** | snake_case | `created_at` |
| **API endpoints** | kebab-case | `/social-accounts` |

### 4.3 NestJS Module Pattern

```typescript
// Mỗi module follow pattern này:
// module.ts → controller.ts → service.ts → dto/ → entities/

@Module({
  imports: [PrismaModule],
  controllers: [PipelinesController],
  providers: [PipelinesService],
  exports: [PipelinesService],
})
export class PipelinesModule {}
```

### 4.4 Error Handling

```typescript
// Backend: Dùng NestJS exceptions
throw new NotFoundException('Pipeline not found');
throw new ForbiddenException('Not authorized to access this resource');
throw new BadRequestException('Keyword is required');

// Custom business exceptions
export class InsufficientCreditsException extends HttpException {
  constructor(required: number, available: number) {
    super(
      `Not enough AI credits. Required: ${required}, Available: ${available}`,
      HttpStatus.PAYMENT_REQUIRED,
    );
  }
}
```

---

## 5. Git Workflow

### Branch Strategy

```
main              ← Production-ready code
├── develop       ← Integration branch
│   ├── feature/auth-module
│   ├── feature/pipeline-editor
│   ├── feature/ai-content-generation
│   └── fix/facebook-token-refresh
```

### Commit Convention

```
<type>(<scope>): <description>

Types: feat, fix, refactor, docs, test, chore, style, perf
Scope: auth, pipeline, content, social, ai, ui, db

Ví dụ:
feat(pipeline): add AI keyword analysis endpoint
fix(social): handle Facebook token expiration
docs(api): update pipeline endpoints documentation
refactor(ai): extract prompt templates to separate files
```

### Pull Request Checklist

- [ ] Code follows naming conventions
- [ ] TypeScript strict mode passes
- [ ] New endpoints have Swagger documentation
- [ ] Database changes have migration file
- [ ] Tests added/updated for new features
- [ ] No `console.log` in production code
- [ ] Environment variables documented in `.env.example`

---

## 6. Testing

### Unit Tests (Jest)

```bash
# Chạy tests
pnpm --filter backend test

# Watch mode
pnpm --filter backend test:watch

# Coverage
pnpm --filter backend test:cov
```

### E2E Tests

```bash
pnpm --filter backend test:e2e
```

### Test Structure

```
backend/
├── src/
│   └── modules/
│       └── pipelines/
│           ├── pipelines.service.ts
│           └── pipelines.service.spec.ts    # Unit test
├── test/
│   └── pipelines.e2e-spec.ts               # E2E test
```

---

## 7. Database Operations

### Tạo Migration Mới

```bash
# Sau khi sửa schema.prisma
pnpm --filter backend prisma migrate dev --name add_video_metadata

# Generate Prisma Client (tự động khi migrate)
pnpm --filter backend prisma generate
```

### Reset Database

```bash
# ⚠️ XÓA TOÀN BỘ DATA
pnpm --filter backend prisma migrate reset
```

### Kiểm Tra Schema

```bash
# So sánh schema với database
pnpm --filter backend prisma migrate diff

# Xem database hiện tại
pnpm --filter backend prisma studio
```

---

## 8. Useful Scripts

```json
// package.json scripts
{
  "dev": "turbo run dev",
  "build": "turbo run build",
  "lint": "turbo run lint",
  "test": "turbo run test",
  "db:migrate": "pnpm --filter backend prisma migrate dev",
  "db:seed": "pnpm --filter backend prisma db seed",
  "db:studio": "pnpm --filter backend prisma studio",
  "db:reset": "pnpm --filter backend prisma migrate reset",
  "docker:up": "docker compose -f docker-compose.dev.yml up -d",
  "docker:down": "docker compose -f docker-compose.dev.yml down"
}
```

---

*Xem thêm: [Architecture](ARCHITECTURE.md) | [API Specification](API_SPECIFICATION.md) | [Deployment Guide](DEPLOYMENT_GUIDE.md)*
