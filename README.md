# 🚀 Auto Marketing Tool

> **Nền tảng SaaS tự động hóa marketing bằng AI** — Từ keyword đến nội dung đến đăng bài lên mạng xã hội.

[![Phase](https://img.shields.io/badge/Phase-MVP-blue)]()
[![License](https://img.shields.io/badge/License-Proprietary-red)]()
[![Status](https://img.shields.io/badge/Status-In%20Development-yellow)]()

---

## 📋 Mục Lục

- [Giới Thiệu](#-giới-thiệu)
- [Tính Năng Chính](#-tính-năng-chính)
- [Tech Stack](#-tech-stack)
- [Cấu Trúc Dự Án](#-cấu-trúc-dự-án)
- [Cài Đặt & Chạy](#-cài-đặt--chạy)
- [Tài Liệu](#-tài-liệu)
- [Roadmap](#-roadmap)

---

## 🎯 Giới Thiệu

**Auto Marketing Tool** giải quyết bài toán marketing cho doanh nghiệp nhỏ & vừa tại Việt Nam:

| Vấn đề | Giải pháp |
|---|---|
| Tốn thời gian tạo content | AI tạo nội dung end-to-end |
| Thiếu nhân sự chuyên môn | AI thay thế content writer, designer |
| Quản lý đa kênh phức tạp | Một dashboard quản lý tất cả |
| Không có tool phù hợp cho VN | Hỗ trợ tiếng Việt native, giá VN |

### Luồng hoạt động

```
Nhập Keyword → AI Phân Tích → AI Tạo Pipeline → AI Tạo Nội Dung → Duyệt & Lên Lịch → Tự Động Đăng Bài → Analytics
```

---

## ✨ Tính Năng Chính

### MVP (Phase 1)
- 🔐 **Auth & Multi-tenant** — Super Admin, Business Admin, Member
- 🎨 **Brand Kit** — Logo, màu sắc, tone of voice, brand guidelines
- 🤖 **AI Pipeline** — Nhập keyword → AI tạo chiến lược nội dung
- 📝 **AI Content** — Tạo caption, bài viết, hình ảnh tự động
- 📱 **Facebook Auto-post** — Tự động đăng bài lên Facebook Page
- 📊 **Dashboard** — Thống kê reach, engagement, CTR

### Phase 2+
- 📱 Multi-platform (Instagram, TikTok, Zalo OA)
- 🎬 AI video generation
- 📅 Calendar view & scheduling
- 📈 Advanced analytics & AI insights
- 🏷️ Template library

---

## 🛠 Tech Stack

| Layer | Công nghệ |
|---|---|
| **Frontend** | Next.js 15, TypeScript, Shadcn/ui, Tailwind CSS |
| **Backend** | NestJS (Node.js), TypeScript |
| **Database** | PostgreSQL + Prisma ORM |
| **Cache** | Redis |
| **Queue** | BullMQ |
| **Storage** | AWS S3 / MinIO |
| **Auth** | NextAuth.js / Clerk |
| **AI Text** | OpenAI GPT-4o / Google Gemini |
| **AI Image** | DALL-E 3 / Flux / Stability AI |
| **AI Video** | Runway ML / Kling AI |
| **Video Processing** | FFmpeg + fluent-ffmpeg |
| **Monitoring** | Sentry + Grafana |
| **Deploy** | Docker + VPS / AWS ECS |

---

## 📁 Cấu Trúc Dự Án

```
auto-marketing/
├── docs/                          # 📚 Tài liệu dự án
│   ├── PROJECT_OVERVIEW.md        # Tổng quan sản phẩm
│   ├── ARCHITECTURE.md            # Kiến trúc hệ thống
│   ├── DATABASE_SCHEMA.md         # Database schema chi tiết
│   ├── API_SPECIFICATION.md       # API endpoints
│   ├── DEVELOPMENT_GUIDE.md       # Hướng dẫn phát triển
│   └── DEPLOYMENT_GUIDE.md        # Hướng dẫn triển khai
├── frontend/                      # 🖥 Next.js frontend (sẽ tạo)
├── backend/                       # ⚙️ NestJS backend (sẽ tạo)
├── AUTO_MARKETING_TOOL_IDEA.md    # 💡 Tài liệu ý tưởng gốc
├── IDEA_BACKLOG.md                # 📋 Backlog ý tưởng
├── MINDMAP.html                   # 🗺 Mind map
└── README.md                      # 📖 File này
```

---

## 🚀 Cài Đặt & Chạy

### Yêu Cầu Hệ Thống

- **Node.js** >= 20.x
- **PostgreSQL** >= 15
- **Redis** >= 7
- **FFmpeg** (cho video processing)
- **pnpm** (package manager)

### 1. Clone & Cài đặt

```bash
git clone <repo-url>
cd auto-marketing

# Cài đặt dependencies
pnpm install
```

### 2. Cấu hình Environment

```bash
# Copy file env mẫu
cp .env.example .env

# Cập nhật các biến môi trường cần thiết
# (Xem chi tiết trong docs/DEVELOPMENT_GUIDE.md)
```

### 3. Setup Database

```bash
# Chạy migrations
pnpm db:migrate

# Seed dữ liệu mẫu (tùy chọn)
pnpm db:seed
```

### 4. Chạy Development Server

```bash
# Backend
pnpm --filter backend dev

# Frontend
pnpm --filter frontend dev
```

> Xem chi tiết hơn trong [`docs/DEVELOPMENT_GUIDE.md`](docs/DEVELOPMENT_GUIDE.md)

---

## 📚 Tài Liệu

| Tài liệu | Mô tả |
|---|---|
| [**Project Overview**](docs/PROJECT_OVERVIEW.md) | Tổng quan sản phẩm, mục tiêu, đối tượng |
| [**Architecture**](docs/ARCHITECTURE.md) | Kiến trúc hệ thống, tech stack, data flow |
| [**Database Schema**](docs/DATABASE_SCHEMA.md) | ERD, bảng, indexes, RLS policies |
| [**API Specification**](docs/API_SPECIFICATION.md) | REST API endpoints, request/response |
| [**Development Guide**](docs/DEVELOPMENT_GUIDE.md) | Setup dev environment, coding standards |
| [**Deployment Guide**](docs/DEPLOYMENT_GUIDE.md) | Docker, CI/CD, production deployment |
| [**Ý Tưởng Gốc**](AUTO_MARKETING_TOOL_IDEA.md) | Tài liệu ý tưởng & thiết kế ban đầu |

---

## 📅 Roadmap

| Phase | Thời gian | Mục tiêu | Trạng thái |
|---|---|---|---|
| **Phase 1 — MVP** | 2-3 tháng | Facebook auto-post, AI content cơ bản | 🔨 Đang phát triển |
| **Phase 2 — Growth** | 2-3 tháng | Multi-platform, video, analytics | ⏳ Lên kế hoạch |
| **Phase 3 — Scale** | 3-4 tháng | Enterprise-ready, white-label | 📋 Backlog |
| **Phase 4 — AI 2.0** | Ongoing | AI tự học, predictive analytics | 📋 Backlog |

---

## 📞 Liên Hệ

- **Dự án:** Auto Marketing Tool by Nerolyn
- **Email:** [contact@nerolyn.com]

---

*Tài liệu được tạo ngày 05/03/2026 — Phiên bản 1.0*
