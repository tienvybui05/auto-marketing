# 🔌 API SPECIFICATION — Auto Marketing Tool

> **Phiên bản:** 1.0  
> **Cập nhật:** 05/03/2026  
> **Base URL:** `https://api.automarketing.vn/v1`  
> **Authentication:** Bearer JWT Token

---

## 1. Tổng Quan

### Conventions
- **Format:** JSON (request & response)
- **Encoding:** UTF-8
- **Dates:** ISO 8601 (`2026-03-05T10:00:00Z`)
- **Pagination:** `?page=1&limit=20`
- **Sorting:** `?sort=created_at&order=desc`
- **Errors:** Chuẩn RFC 7807 Problem Details

### Response Format

```json
// Success
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}

// Error
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Keyword is required",
    "details": [
      { "field": "keyword", "message": "Must not be empty" }
    ]
  }
}
```

### HTTP Status Codes

| Code | Ý nghĩa |
|---|---|
| `200` | OK — Thành công |
| `201` | Created — Tạo mới thành công |
| `202` | Accepted — Đã nhận, đang xử lý (async jobs) |
| `400` | Bad Request — Dữ liệu không hợp lệ |
| `401` | Unauthorized — Chưa đăng nhập |
| `403` | Forbidden — Không có quyền |
| `404` | Not Found — Không tìm thấy |
| `409` | Conflict — Xung đột dữ liệu |
| `429` | Too Many Requests — Rate limit |
| `500` | Internal Server Error |

---

## 2. Authentication

### `POST /auth/register`

Đăng ký tài khoản + tạo tenant mới.

```json
// Request
{
  "email": "admin@example.com",
  "password": "securePassword123",
  "name": "Nguyễn Văn A",
  "tenantName": "Quán Trà Sữa ABC",
  "industry": "F&B"
}

// Response 201
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_abc123",
      "email": "admin@example.com",
      "name": "Nguyễn Văn A",
      "role": "BIZ_ADMIN"
    },
    "tenant": {
      "id": "tnt_xyz789",
      "name": "Quán Trà Sữa ABC",
      "slug": "quan-tra-sua-abc"
    },
    "tokens": {
      "accessToken": "eyJhbG...",
      "refreshToken": "eyJhbG...",
      "expiresIn": 900
    }
  }
}
```

### `POST /auth/login`

```json
// Request
{
  "email": "admin@example.com",
  "password": "securePassword123"
}

// Response 200
{
  "success": true,
  "data": {
    "user": { ... },
    "tokens": {
      "accessToken": "eyJhbG...",
      "refreshToken": "eyJhbG...",
      "expiresIn": 900
    }
  }
}
```

### `POST /auth/refresh`

```json
// Request
{
  "refreshToken": "eyJhbG..."
}

// Response 200
{
  "success": true,
  "data": {
    "accessToken": "eyJhbG...",
    "refreshToken": "eyJhbG...",
    "expiresIn": 900
  }
}
```

### `POST /auth/logout`
### `POST /auth/google` — OAuth Google
### `POST /auth/forgot-password`
### `POST /auth/reset-password`

---

## 3. Tenants (Super Admin only)

### `GET /tenants`
Danh sách tất cả tenants. **Role:** `SUPER_ADMIN`

```
GET /tenants?page=1&limit=20&status=ACTIVE
```

### `GET /tenants/:id`

### `POST /tenants`

```json
{
  "name": "Doanh Nghiệp Mới",
  "planId": "plan_starter",
  "adminEmail": "admin@dn.com",
  "adminName": "Admin Name"
}
```

### `PATCH /tenants/:id`

```json
{
  "status": "SUSPENDED",
  "planId": "plan_growth"
}
```

### `DELETE /tenants/:id`

---

## 4. Users

### `GET /users` — Danh sách thành viên trong tenant
**Role:** `BIZ_ADMIN`+

### `POST /users/invite`
Mời thành viên mới. **Role:** `BIZ_ADMIN`

```json
{
  "email": "member@example.com",
  "name": "Nhân viên mới",
  "role": "MEMBER"
}
```

### `PATCH /users/:id`
### `DELETE /users/:id`
### `GET /users/me` — Lấy thông tin user hiện tại

---

## 5. Brand Config

### `GET /brand`
Lấy cấu hình brand của tenant hiện tại.

```json
// Response 200
{
  "success": true,
  "data": {
    "id": "bc_123",
    "colors": {
      "primary": "#FF6B35",
      "secondary": "#004E98",
      "accent": "#FFD166"
    },
    "typography": {
      "heading": "Montserrat",
      "body": "Open Sans"
    },
    "toneOfVoice": "Trẻ trung, vui nhộn nhưng vẫn chuyên nghiệp",
    "slogan": "Trà sữa ngon nhất Đà Nẵng",
    "bannedWords": ["rẻ", "giảm giá sốc"],
    "competitors": ["Quán B", "Quán C"],
    "industry": "F&B",
    "targetAudience": "Gen Z, 18-25 tuổi, yêu trà sữa"
  }
}
```

### `PUT /brand`
Cập nhật brand config. **Role:** `BIZ_ADMIN`

### `POST /brand/logo`
Upload logo. Multipart form-data.

---

## 6. Pipelines

### `GET /pipelines`
Danh sách pipelines.

```
GET /pipelines?status=ACTIVE&page=1&limit=20
```

```json
// Response 200
{
  "success": true,
  "data": [
    {
      "id": "pip_001",
      "name": "Chiến dịch Trà Sữa - Tháng 3",
      "keyword": "trà sữa Đà Nẵng",
      "goal": "sales",
      "platforms": ["FACEBOOK", "INSTAGRAM"],
      "totalPosts": 20,
      "status": "ACTIVE",
      "startDate": "2026-03-01T00:00:00Z",
      "endDate": "2026-03-31T00:00:00Z",
      "createdBy": {
        "id": "usr_abc",
        "name": "Nguyễn Văn A"
      },
      "createdAt": "2026-02-28T10:00:00Z"
    }
  ]
}
```

### `GET /pipelines/:id`
Chi tiết pipeline kèm danh sách posts.

### `POST /pipelines`
Tạo pipeline mới — AI phân tích keyword và tạo chiến lược.

```json
// Request
{
  "keyword": "trà sữa Đà Nẵng",
  "goal": "sales",
  "platforms": ["FACEBOOK", "INSTAGRAM"],
  "duration": 30,
  "language": "vi",
  "additionalNotes": "Tập trung vào khách Gen Z"
}

// Response 202 (Async — AI cần thời gian phân tích)
{
  "success": true,
  "data": {
    "id": "pip_002",
    "status": "DRAFT",
    "message": "Pipeline đang được AI phân tích. Theo dõi qua WebSocket."
  }
}
```

### `PATCH /pipelines/:id`
Cập nhật pipeline (tên, status, strategy).

### `DELETE /pipelines/:id`

### `POST /pipelines/:id/regenerate`
Yêu cầu AI tạo lại chiến lược.

---

## 7. Posts (Content)

### `GET /posts`
Danh sách bài viết.

```
GET /posts?pipelineId=pip_001&status=READY&page=1&limit=50
```

### `GET /posts/:id`
Chi tiết bài viết kèm media và analytics.

### `POST /posts/:id/generate`
AI tạo nội dung cho bài (caption + media).

```json
// Request (optional overrides)
{
  "regenerate": true,
  "customPrompt": "Tạo caption vui nhộn hơn, thêm emoji"
}

// Response 202
{
  "success": true,
  "data": {
    "id": "post_123",
    "status": "GENERATING",
    "message": "Đang tạo nội dung..."
  }
}
```

### `PATCH /posts/:id`
Cập nhật bài viết (caption, scheduled_at, platforms...).

```json
{
  "caption": "Trà sữa ngon nhất Đà Nẵng 🧋 ...",
  "scheduledAt": "2026-03-10T14:00:00+07:00",
  "hashtags": ["#trasua", "#danang"]
}
```

### `POST /posts/:id/approve`
Duyệt bài viết. **Role:** `BIZ_ADMIN`

### `POST /posts/:id/reject`
Từ chối bài viết. **Role:** `BIZ_ADMIN`

```json
{
  "reason": "Caption cần sửa lại tone"
}
```

### `POST /posts/:id/schedule`
Lên lịch đăng bài.

```json
{
  "scheduledAt": "2026-03-10T14:00:00+07:00",
  "platforms": ["FACEBOOK"]
}
```

### `POST /posts/:id/publish-now`
Đăng bài ngay lập tức.

### `DELETE /posts/:id`

### `POST /posts/bulk-approve`
Duyệt nhiều bài cùng lúc. **Role:** `BIZ_ADMIN`

```json
{
  "postIds": ["post_001", "post_002", "post_003"]
}
```

---

## 8. Media

### `POST /media/upload`
Upload file media. **Multipart form-data.**

```
Content-Type: multipart/form-data
file: <binary>
type: "IMAGE" | "VIDEO" | "AUDIO"
postId: "post_123" (optional)
```

```json
// Response 201
{
  "success": true,
  "data": {
    "id": "media_001",
    "url": "https://s3.../media/abc123.jpg",
    "thumbnailUrl": "https://s3.../thumbs/abc123.webp",
    "type": "IMAGE",
    "width": 1080,
    "height": 1080,
    "sizeBytes": 245000
  }
}
```

### `GET /media` — Media library
### `DELETE /media/:id`

---

## 9. Social Accounts

### `GET /social-accounts`
Danh sách tài khoản MXH đã kết nối.

### `POST /social-accounts/connect/facebook`
Bắt đầu flow kết nối Facebook.

```json
// Response 200
{
  "success": true,
  "data": {
    "authUrl": "https://facebook.com/dialog/oauth?..."
  }
}
```

### `GET /social-accounts/callback/facebook`
Facebook OAuth callback.

### `POST /social-accounts/connect/instagram`
### `POST /social-accounts/connect/tiktok`
### `POST /social-accounts/connect/zalo`

### `DELETE /social-accounts/:id`
Ngắt kết nối tài khoản.

### `POST /social-accounts/:id/refresh-token`
Làm mới access token.

---

## 10. Analytics

### `GET /analytics/overview`
Tổng quan analytics.

```
GET /analytics/overview?from=2026-03-01&to=2026-03-31
```

```json
// Response 200
{
  "success": true,
  "data": {
    "period": { "from": "2026-03-01", "to": "2026-03-31" },
    "summary": {
      "totalPosts": 45,
      "totalReach": 125000,
      "totalImpressions": 310000,
      "totalEngagement": 8500,
      "avgEngagementRate": 3.2,
      "totalClicks": 2100,
      "avgCtr": 1.8
    },
    "byPlatform": {
      "FACEBOOK": { "reach": 80000, "engagement": 5200 },
      "INSTAGRAM": { "reach": 45000, "engagement": 3300 }
    },
    "topPosts": [ ... ],
    "dailyTrend": [ ... ]
  }
}
```

### `GET /analytics/posts/:id`
Analytics chi tiết cho 1 bài.

### `GET /analytics/pipelines/:id`
Analytics tổng hợp cho 1 pipeline.

### `GET /analytics/channels`
So sánh hiệu quả giữa các kênh.

---

## 11. Templates

### `GET /templates`

```
GET /templates?type=PIPELINE&category=F%26B
```

### `GET /templates/:id`
### `POST /templates`
Tạo template mới.

### `POST /templates/:id/use`
Sử dụng template để tạo pipeline mới.

### `DELETE /templates/:id`

---

## 12. AI Services

### `POST /ai/analyze-keyword`
Phân tích keyword — xu hướng, đối thủ, đề xuất.

```json
{
  "keyword": "trà sữa Đà Nẵng",
  "industry": "F&B"
}
```

### `POST /ai/suggest-schedule`
AI đề xuất thời gian đăng tối ưu.

```json
{
  "platform": "FACEBOOK",
  "targetAudience": "Gen Z, 18-25"
}
```

### `POST /ai/improve-caption`
AI cải thiện caption.

```json
{
  "caption": "Trà sữa ngon lắm nha...",
  "goal": "increase_engagement"
}
```

---

## 13. Billing (Super Admin / BIZ Admin)

### `GET /billing/plans` — Danh sách gói dịch vụ
### `GET /billing/current` — Gói hiện tại + usage
### `POST /billing/subscribe` — Đăng ký/nâng cấp gói
### `POST /billing/buy-credits` — Mua thêm AI credits
### `GET /billing/invoices` — Lịch sử hóa đơn

---

## 14. WebSocket Events

Server gửi real-time updates qua WebSocket.

### Connection
```
ws://api.automarketing.vn/ws?token=<accessToken>
```

### Events

| Event | Payload | Mô tả |
|---|---|---|
| `pipeline.created` | `{ pipelineId, name }` | Pipeline AI đã tạo xong |
| `content.generated` | `{ postId, status }` | Nội dung đã tạo xong |
| `content.failed` | `{ postId, error }` | Tạo nội dung lỗi |
| `post.published` | `{ postId, platform }` | Bài đã đăng thành công |
| `post.failed` | `{ postId, platform, error }` | Đăng bài lỗi |
| `credits.low` | `{ remaining, threshold }` | AI credits sắp hết |
| `notification` | `{ type, message }` | Thông báo chung |

---

## 15. Rate Limiting

| Endpoint Group | Limit |
|---|---|
| Auth endpoints | 10 req/min |
| AI generation | 20 req/min (per tenant) |
| CRUD operations | 100 req/min |
| Media upload | 30 req/min |
| Analytics | 60 req/min |

---

*Xem thêm: [Architecture](ARCHITECTURE.md) | [Database Schema](DATABASE_SCHEMA.md) | [Development Guide](DEVELOPMENT_GUIDE.md)*
