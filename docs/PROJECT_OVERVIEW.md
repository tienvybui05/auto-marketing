# 📋 PROJECT OVERVIEW — Auto Marketing Tool

> **Phiên bản:** 1.0  
> **Cập nhật:** 05/03/2026

---

## 1. Tầm Nhìn Sản Phẩm

**Auto Marketing Tool** là nền tảng SaaS giúp doanh nghiệp nhỏ & vừa tại Việt Nam tự động hóa toàn bộ quy trình marketing trên mạng xã hội — từ lên chiến lược, tạo nội dung bằng AI, đến đăng bài tự động và phân tích hiệu quả.

### Sứ mệnh
> Giúp mọi doanh nghiệp Việt Nam làm marketing chuyên nghiệp mà không cần đội ngũ marketing lớn.

### 2 Trụ Cột Marketing Cốt Lõi

Mọi tính năng trong hệ thống đều phải phục vụ **ít nhất 1 trong 2 mục tiêu**:

| # | Mục tiêu | KPIs |
|---|---|---|
| 🎯 1 | **Tăng doanh số** cho doanh nghiệp | CTR, conversion rate, leads, đơn hàng |
| 🎯 2 | **Tăng nhận diện thương hiệu** | Reach, impressions, follower growth, shares |

---

## 2. Đối Tượng Khách Hàng

### Khách hàng chính (Primary)
- **Doanh nghiệp nhỏ & vừa** (SMB) tại Việt Nam
- Ngân sách marketing hạn chế (1-10 triệu/tháng cho MXH)
- Không có hoặc có ít nhân sự marketing chuyên trách
- Kinh doanh trên nhiều kênh MXH (Facebook, Instagram, TikTok)

### Khách hàng phụ (Secondary)
- **Freelancer / Agency nhỏ** quản lý MXH cho nhiều khách hàng
- **Cá nhân kinh doanh online** (shop online, KOC, KOL nhỏ)

### Ngành hàng mục tiêu (ban đầu)
- F&B (quán ăn, quán cafe, trà sữa)
- Fashion / Thời trang
- Beauty / Mỹ phẩm
- Education / Đào tạo
- Bất động sản

---

## 3. Điểm Khác Biệt (USPs)

| Tính năng | Auto Marketing Tool | Buffer / Hootsuite | Canva + ChatGPT |
|---|---|---|---|
| AI tạo nội dung end-to-end | ✅ Tự động từ A-Z | ❌ Chỉ lên lịch | ⚠️ Thủ công |
| Pipeline chiến lược | ✅ AI lên chiến lược theo funnel | ❌ | ❌ |
| Hỗ trợ tiếng Việt native | ✅ | ❌ / Hạn chế | ⚠️ Tùy prompt |
| AI tạo hình ảnh + video | ✅ Tích hợp sẵn | ❌ | ⚠️ Riêng lẻ |
| Multi-tenant (SaaS) | ✅ | ✅ | ❌ |
| Giá phù hợp thị trường VN | ✅ Từ 499K/tháng | ❌ USD, đắt | ❌ Nhiều tool |
| Marketing framework (7P, CDJ) | ✅ Tích hợp trong AI | ❌ | ❌ |

---

## 4. Nền Tảng Marketing Framework

### 4.1 Marketing Mix 7P (Góc nhìn Doanh nghiệp)

Khi DN nhập thông tin brand, AI phân tích theo 7P để tạo nội dung phù hợp:

| P | Ý nghĩa | AI hỗ trợ |
|---|---|---|
| **Product** | Sản phẩm/dịch vụ | Phân tích USP, highlight điểm mạnh |
| **Price** | Chiến lược giá | Content khuyến mãi, so sánh giá trị |
| **Place** | Kênh phân phối | Đăng đa kênh phù hợp từng loại KH |
| **Promotion** | Truyền thông | **← Trọng tâm** — AI tạo & đăng content |
| **People** | Con người | Content founder story, behind-the-scenes |
| **Process** | Quy trình | Content unboxing, quy trình sản xuất |
| **Physical Evidence** | Bằng chứng | Review, testimonial, case study, UGC |

### 4.2 Customer Decision Journey (Góc nhìn Khách hàng)

Pipeline AI phải bao phủ toàn bộ hành trình mua hàng:

```
Nhận biết → Tìm hiểu → Đánh giá → Mua hàng → Trung thành → Ủng hộ
(Awareness) (Research) (Evaluate) (Purchase) (Loyalty)   (Advocate)
```

| Giai đoạn | Loại content AI tạo |
|---|---|
| **Nhận biết** | Viral content, storytelling, trend-riding |
| **Tìm hiểu** | Education, blog, infographic, FAQ |
| **Đánh giá** | So sánh, review, testimonial, case study |
| **Mua hàng** | CTA mạnh, flash sale, landing page |
| **Trung thành** | Tips sử dụng, loyalty program, cross-sell |
| **Ủng hộ** | UGC, referral campaign, ambassador content |

---

## 5. Mô Hình Phân Quyền

```
Super Admin (Nerolyn — chủ hệ thống)
├── Quản lý toàn bộ tenants, billing, AI config
│
├── Doanh Nghiệp A (Tenant)
│   ├── Business Admin — quản lý DN, duyệt content
│   ├── Member 1 — tạo pipeline & content
│   ├── Member 2
│   └── Member 3
│
├── Doanh Nghiệp B (Tenant)
│   ├── Business Admin
│   └── Members...
│
└── Doanh Nghiệp C...
```

### Data Isolation
- **Row-Level Security (RLS)** với `tenant_id` trên mọi bảng
- DN A không bao giờ thấy dữ liệu của DN B
- Middleware tự động filter theo `tenant_id`

---

## 6. Core Workflow

```
[1] Nhập Keyword     → Chọn ngành, mục tiêu, nền tảng, ngôn ngữ
         ↓
[2] AI Phân Tích     → Xu hướng, đối thủ, target audience, tone
         ↓
[3] AI Tạo Pipeline  → Chiến lược 20-30 bài, phân bổ theo funnel
         ↓
[4] AI Tạo Nội Dung  → Caption, hình ảnh, video, carousel
         ↓
[5] Duyệt & Lên Lịch → Content approval workflow, calendar view
         ↓
[6] Tự Động Đăng Bài → Auto-post lên Facebook, IG, TikTok...
         ↓
[7] Analytics        → Reach, engagement, CTR, AI insights
```

---

## 7. Mô Hình Kinh Doanh

### Gói Dịch Vụ

| Gói | Giá/tháng | Members | Bài/tháng | Pipelines | Kênh MXH | AI Credits |
|---|---|---|---|---|---|---|
| **Starter** | 499K | 2 | 30 | 3 | 3 | 100 |
| **Growth** | 1.499K | 5 | 100 | 10 | 5 | 500 |
| **Business** | 3.999K | 15 | 300 | ∞ | ∞ | 2000 |
| **Enterprise** | Custom | Custom | Custom | Custom | Custom | Custom |

> 1 AI Credit = 1 bài text HOẶC 1 hình ảnh HOẶC 0.2 video

### Doanh thu bổ sung
- Add-on AI Credits
- Premium Templates
- White-label cho agency
- API Access
- Consulting

---

## 8. KPIs & Metrics

### KPIs Hệ Thống (SaaS)

| Mốc | KPI | Mục tiêu |
|---|---|---|
| Sau MVP (3 tháng) | DN pilot | ≥ 3 |
| Sau 6 tháng | DN trả phí / MRR | ≥ 10 DN / ≥ 10M VNĐ |
| Sau 12 tháng | DN active / MRR | ≥ 50 DN / ≥ 50M VNĐ |

### KPIs Giá Trị Mang Lại

| KPI | Mục tiêu |
|---|---|
| Thời gian tạo content | < 5 phút/bài |
| Reach tháng đầu | Tăng ≥ 50% |
| Engagement rate | ≥ 3% |
| Lead/click từ content | Đo được & tăng hàng tháng |

---

## 9. Rủi Ro & Giải Pháp

| Rủi ro | Mức độ | Giải pháp |
|---|---|---|
| API MXH thay đổi | 🔴 Cao | Abstraction layer, cập nhật thường xuyên |
| Chi phí AI cao | 🔴 Cao | Cache, model rẻ cho task đơn giản, giới hạn credit |
| Bảo mật dữ liệu | 🔴 Cao | Mã hóa token, RLS, audit log |
| Chất lượng AI không đều | 🟡 TB | User feedback + AI tự học, fallback model |
| Rate limit API MXH | 🟡 TB | Queue + retry, spread đăng bài |
| Cạnh tranh | 🟡 TB | Focus thị trường VN, giá VN |

---

*Xem thêm: [Architecture](ARCHITECTURE.md) | [Database Schema](DATABASE_SCHEMA.md) | [API Spec](API_SPECIFICATION.md)*
