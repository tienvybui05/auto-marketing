# 🚀 AUTO MARKETING TOOL — Tài Liệu Ý Tưởng & Thiết Kế Hệ Thống

> **Ngày tạo:** 02/03/2026  
> **Phiên bản:** 1.0  
> **Mô tả:** Nền tảng SaaS tự động hóa marketing bằng AI — từ ý tưởng đến nội dung đến đăng bài lên mạng xã hội.

---

## 📋 Mục Lục

1. [Tổng Quan Sản Phẩm](#1-tổng-quan-sản-phẩm)
2. [🎯 Mục Tiêu Đầu Ra Ứng Dụng](#2--mục-tiêu-đầu-ra-ứng-dụng-output-objectives)
3. [Hệ Thống Phân Quyền & Multi-Tenant](#3-hệ-thống-phân-quyền--multi-tenant)
4. [Quy Trình Hoạt Động (Core Workflow)](#4-quy-trình-hoạt-động-core-workflow)
5. [Chi Tiết Tính Năng](#5-chi-tiết-tính-năng)
6. [Kiến Trúc Hệ Thống](#6-kiến-trúc-hệ-thống)
7. [Database Schema (Sơ bộ)](#7-database-schema-sơ-bộ)
8. [Tích Hợp Bên Thứ 3](#8-tích-hợp-bên-thứ-3)
9. [UI/UX Flow](#9-uiux-flow)
10. [Mô Hình Kinh Doanh](#10-mô-hình-kinh-doanh)
11. [Roadmap Phát Triển](#11-roadmap-phát-triển)
12. [Rủi Ro & Giải Pháp](#12-rủi-ro--giải-pháp)

---

## 1. Tổng Quan Sản Phẩm

### 1.1 Vấn Đề Cần Giải Quyết

- Doanh nghiệp nhỏ & vừa tốn rất nhiều thời gian và tiền bạc cho việc tạo nội dung marketing
- Thiếu nhân sự chuyên môn về content, design, video
- Quản lý đăng bài trên nhiều nền tảng MXH rất phức tạp
- Không có công cụ phù hợp cho thị trường Việt Nam

### 1.2 Giải Pháp

**Auto Marketing Tool** — Nền tảng SaaS cho phép doanh nghiệp:

1. **Nhập keyword** → AI tự động phân tích xu hướng + đối thủ
2. **AI tạo Pipeline (Prompt)** → Chuỗi chiến lược nội dung
3. **Người dùng review & chỉnh sửa** pipeline
4. **AI tạo nội dung** → Bài viết, hình ảnh, video, carousel,...
5. **Tự động đăng bài** lên các nền tảng MXH theo lịch

### 1.3 Điểm Khác Biệt

| Tính năng | Auto Marketing Tool | Các tool khác (Buffer, Hootsuite,...) |
|---|---|---|
| AI tạo nội dung end-to-end | ✅ | ❌ (chỉ lên lịch) |
| Hỗ trợ tiếng Việt native | ✅ | ❌ / Hạn chế |
| Tạo hình ảnh/video AI | ✅ | ❌ |
| Multi-tenant cho thuê | ✅ | ❌ |
| Pipeline tùy chỉnh | ✅ | ❌ |
| Giá phù hợp thị trường VN | ✅ | ❌ (USD, đắt) |

---

## 2. 🎯 Mục Tiêu Đầu Ra Ứng Dụng (Output Objectives)

> [!IMPORTANT]
> Mọi tính năng, thiết kế, và quyết định ưu tiên đều phải quay lại phục vụ **2 mục tiêu marketing cốt lõi** bên dưới. Nếu một tính năng không thúc đẩy được mục tiêu nào → không làm.

### 2.1 Hai Trụ Cột Marketing — "Tại Sao Hệ Thống Này Tồn Tại?"

Marketing của mọi doanh nghiệp xoay quanh **2 mục tiêu duy nhất**:

```
┌─────────────────────────────────────────────────────────────┐
│              AUTO MARKETING TOOL TỒN TẠI ĐỂ                │
│                                                              │
│  ┌──────────────────────┐    ┌──────────────────────┐       │
│  │   🎯 MỤC TIÊU 1      │    │   🎯 MỤC TIÊU 2      │       │
│  │                      │    │                      │       │
│  │   TĂNG DOANH SỐ      │    │   TĂNG NHẬN DIỆN     │       │
│  │   cho doanh nghiệp   │    │   THƯƠNG HIỆU        │       │
│  │                      │    │   cho doanh nghiệp   │       │
│  │  • Tăng conversion   │    │  • Tăng reach        │       │
│  │  • Tăng traffic      │    │  • Tăng recall       │       │
│  │  • Tăng lead         │    │  • Xây dựng trust    │       │
│  │  • Tăng đơn hàng     │    │  • Tạo brand voice   │       │
│  └──────────────────────┘    └──────────────────────┘       │
│                                                              │
│  → Mọi tính năng phải trả lời: "Cái này giúp DN TĂNG       │
│    DOANH SỐ hay TĂNG NHẬN DIỆN THƯƠNG HIỆU thế nào?"      │
└─────────────────────────────────────────────────────────────┘
```

| Mục tiêu | Hệ thống hỗ trợ thế nào | Đo lường bằng |
|---|---|---|
| **🎯 Tăng doanh số** | AI tạo nội dung CTA mạnh, landing page, chiến dịch sale → đăng đúng thời điểm golden hour → nurture khách hàng qua funnel | Tỷ lệ click (CTR), số lead, conversion rate, doanh thu từ campaign |
| **🎯 Tăng nhận diện thương hiệu** | AI duy trì tần suất đăng bài đều, nội dung đúng brand voice, viral content → mở rộng reach liên tục | Reach, impressions, follower growth, share rate, brand mention |

### 2.2 Marketing Framework — Nền Tảng Lý Thuyết

> [!NOTE]
> Hệ thống phải được xây dựng dựa trên **framework marketing đã được chứng minh**, không phải chỉ "AI tạo bài rồi đăng". Dưới đây là 2 framework cốt lõi mà hệ thống cần tuân theo.

#### 🔷 A. Marketing Mix 7P (Góc nhìn NỘI BỘ doanh nghiệp)

Khi DN sử dụng hệ thống, AI phải hiểu và phân tích được 7P để tạo nội dung phù hợp:

```
┌──────────────────────────────────────────────────────────────────┐
│                     MARKETING MIX 7P                              │
│                                                                   │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐               │
│  │Product  │ │ Price   │ │ Place   │ │Promotion│  ← 4P cơ bản  │
│  │Sản phẩm │ │ Giá cả  │ │Phân phối│ │Truyền   │               │
│  │         │ │         │ │ /Kênh   │ │thông    │               │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘               │
│  ┌─────────┐ ┌─────────┐ ┌──────────────────────┐              │
│  │People   │ │Process  │ │Physical Evidence     │  ← 3P mở rộng│
│  │Con người│ │Quy trình│ │Bằng chứng hữu hình  │              │
│  └─────────┘ └─────────┘ └──────────────────────┘              │
└──────────────────────────────────────────────────────────────────┘
```

| P | Ý nghĩa | Hệ thống hỗ trợ thế nào |
|---|---|---|
| **Product** | Sản phẩm/dịch vụ của DN | AI phân tích USP, tạo content highlight điểm mạnh sản phẩm |
| **Price** | Chiến lược giá | AI tạo content khuyến mãi, so sánh giá, giá trị nhận được |
| **Place** | Kênh phân phối | Hệ thống đăng đa kênh (FB, IG, TikTok, Zalo,...) phù hợp từng loại KH |
| **Promotion** | Truyền thông, quảng cáo | **← Đây là P mà hệ thống tập trung MẠNH NHẤT** — AI tạo nội dung, đăng bài, viral, quảng cáo |
| **People** | Con người, nhân sự | Content giới thiệu team, founder story, behind-the-scenes |
| **Process** | Quy trình phục vụ | Content "unboxing", "1 ngày làm việc", quy trình sản xuất |
| **Physical Evidence** | Bằng chứng | Content review, testimonial, case study, UGC |

#### 🔶 B. Customer Decision Journey (Góc nhìn KHÁCH HÀNG)

Content trong pipeline phải bao phủ **toàn bộ hành trình ra quyết định mua** của khách hàng:

```
┌──────────────────────────────────────────────────────────────────┐
│            HÀNH TRÌNH RA QUYẾT ĐỊNH MUA CỦA KHÁCH HÀNG          │
│                                                                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │ 1. NHẬN  │  │ 2. TÌM   │  │ 3. ĐÁNH  │  │ 4. MUA   │        │
│  │ BIẾT     │──▶│ HIỂU     │──▶│ GIÁ      │──▶│ HÀNG     │        │
│  │(Awareness│  │(Research)│  │(Evaluate)│  │(Purchase)│        │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │
│       │                                          │               │
│       │              ┌──────────┐                │               │
│       │              │ 6. ỦNG   │                │               │
│       │              │ HỘ       │◀───────────────┘               │
│       │              │(Advocate)│                                 │
│       │              └──────────┘                                │
│       │                   ▲                                      │
│       │              ┌──────────┐                                │
│       └──────────────│ 5. TRUNG │                                │
│                      │ THÀNH    │                                │
│                      │(Loyalty) │                                │
│                      └──────────┘                                │
└──────────────────────────────────────────────────────────────────┘
```

| Giai đoạn KH | Mục tiêu phục vụ | Loại content AI cần tạo |
|---|---|---|
| **1. Nhận biết** | Nhận diện thương hiệu | Viral content, storytelling, trend-riding, quảng cáo reach |
| **2. Tìm hiểu** | Nhận diện thương hiệu | Education content, blog, infographic, "bạn có biết?", FAQ |
| **3. Đánh giá** | Cả 2 (doanh số + nhận diện) | So sánh, review, testimonial, case study, USP highlight |
| **4. Mua hàng** | Doanh số | CTA mạnh, khuyến mãi, flash sale, landing page, "mua ngay" |
| **5. Trung thành** | Doanh số (repeat) | Chăm sóc sau mua, tips sử dụng, loyalty program, cross-sell |
| **6. Ủng hộ** | Nhận diện thương hiệu | UGC, referral campaign, "share để nhận", ambassador content |

### 2.3 Mapping: Framework → Hệ Thống

> [!IMPORTANT]
> Đây là phần quan trọng nhất — cho thấy mỗi tính năng của hệ thống phục vụ chỗ nào trong framework marketing.

```
┌────────────────────────────────────────────────────────────────────────┐
│                    TỪ FRAMEWORK → TÍNH NĂNG HỆ THỐNG                  │
│                                                                        │
│  ┌─────────────────┐                                                   │
│  │ VĨ MÔ           │  DN nhập: Ngành hàng, sản phẩm, 7P              │
│  │ Mục tiêu MKT    │──▶ AI hiểu DN muốn tăng doanh số hay nhận diện  │
│  └────────┬────────┘                                                   │
│           ▼                                                            │
│  ┌─────────────────┐                                                   │
│  │ TRUNG MÔ        │  AI phân tích: đối thủ, thị trường, xu hướng     │
│  │ Phân tích &     │──▶ Đề xuất chiến lược nội dung theo               │
│  │ Chiến lược      │   Customer Decision Journey                      │
│  └────────┬────────┘                                                   │
│           ▼                                                            │
│  ┌─────────────────┐                                                   │
│  │ VI MÔ           │  AI tạo content cụ thể:                          │
│  │ Hoạt động       │──▶ • Bài awareness (viral, storytelling)          │
│  │ Truyền thông    │   • Bài conversion (CTA, sale, landing)          │
│  │ (Promotion)     │   • Bài loyalty (chăm sóc, tips)                │
│  └────────┬────────┘   • Bài advocacy (UGC, share, referral)          │
│           ▼                                                            │
│  ┌─────────────────┐                                                   │
│  │ THỰC THI        │  Đăng bài tự động → Đo lường → AI tối ưu        │
│  │ & Đo lường      │──▶ Vòng lặp: content nào hiệu quả → làm nhiều  │
│  └─────────────────┘   content nào kém → điều chỉnh                   │
└────────────────────────────────────────────────────────────────────────┘
```

### 2.4 Mục Tiêu Đầu Ra Cụ Thể Theo Mỗi Trụ Cột

#### 🎯 Trụ cột 1: TĂNG DOANH SỐ

| # | Đầu ra hệ thống | Đo bằng | Mục tiêu |
|---|---|---|---|
| 1.1 | AI tạo content có CTA chuyển đổi mạnh | Click-through rate (CTR) | ≥ 2% |
| 1.2 | AI đề xuất thời điểm đăng "golden hour" | Engagement rate so với giờ random | Tăng ≥ 30% |
| 1.3 | Pipeline bao gồm bài từ awareness → purchase | % pipeline có đủ funnel stages | 100% pipeline |
| 1.4 | A/B test tự động → chọn version tốt hơn | Conversion của version chiến thắng | Tăng ≥ 15% vs baseline |

#### 🎯 Trụ cột 2: TĂNG NHẬN DIỆN THƯƠNG HIỆU

| # | Đầu ra hệ thống | Đo bằng | Mục tiêu |
|---|---|---|---|
| 2.1 | Duy trì tần suất đăng đều (không bị gián đoạn) | Số ngày liên tục có bài đăng | ≥ 90% ngày trong tháng |
| 2.2 | Content đúng brand voice nhất quán | Brand consistency score (AI đánh giá) | ≥ 85% |
| 2.3 | Tạo được viral/shareable content | Share rate, save rate | Tăng ≥ 20% sau 3 tháng |
| 2.4 | Mở rộng reach liên tục | Follower growth rate | Tăng ≥ 10%/tháng |

### 2.5 Deliverables Cụ Thể Từng Phase

#### 📦 Phase 1 — MVP: "1 DN chạy được 1 chiến dịch tự động trên Facebook"

| Deliverable | Definition of Done |
|---|---|
| **Hệ thống đăng ký + phân quyền** | 3 role login được, data cách ly giữa các DN |
| **Brand Kit setup** (7P input) | DN nhập sản phẩm, giá, kênh, tone → AI "hiểu" DN |
| **Luồng tạo Pipeline theo funnel** | Nhập keyword → AI trả về pipeline với bài cho từng giai đoạn KH (awareness → purchase) |
| **AI tạo nội dung text + ảnh** | Bấm "Tạo nội dung" → ra caption + 1 ảnh/bài, phù hợp brand voice |
| **Đăng bài lên Facebook tự động** | Bài xuất hiện trên Facebook Page đúng giờ đã lên lịch |
| **Dashboard cơ bản + metrics** | Xem được reach, engagement, CTR cơ bản |

**✅ Success Criteria Phase 1:**
> 1 DN pilot nhập keyword → hệ thống tạo pipeline 20 bài (có bài awareness, bài education, bài sale, bài chăm sóc) → AI tạo caption + ảnh → Admin approve → Tự đăng lên Facebook → **Dashboard cho thấy reach tăng + có click vào link.** End-to-end không lỗi.

#### 📦 Phase 2 — Growth: "Multi-platform + nội dung phục vụ cả 2 mục tiêu MKT"

| Deliverable | Definition of Done |
|---|---|
| **Thêm Instagram, TikTok, Zalo OA** | Bài đăng thành công lên 4 nền tảng |
| **AI tạo video ngắn** | Video đăng được lên TikTok/Reel |
| **Pipeline phân loại theo mục tiêu MKT** | User chọn "Tăng doanh số" hay "Nhận diện TH" → AI tạo pipeline phù hợp |
| **Phân tích đối thủ cơ bản** | AI phân tích top 5 đối thủ cùng keyword → gợi ý khác biệt hóa |
| **Analytics theo 2 trụ cột** | Dashboard hiển thị riêng metrics doanh số vs metrics nhận diện TH |

#### 📦 Phase 3 — Scale: "AI Marketing Strategist"

| Deliverable | Definition of Done |
|---|---|
| **AI phân tích thị trường** | AI tổng hợp xu hướng ngành, đề xuất chiến lược theo mùa/sự kiện |
| **A/B Testing tự động** | So sánh 2 version content, tự chọn bản tốt hơn |
| **AI advisors theo 7P** | AI gợi ý cải thiện từng P (giá, sản phẩm, kênh,...) dựa trên data |
| **Competitor monitoring** | Theo dõi content đối thủ liên tục, cảnh báo khi đối thủ chạy campaign |
| **White-label / API** | Agency có thể dùng bằng brand riêng |

### 2.6 KPIs Đo Lường Thành Công

**KPIs cho HỆ THỐNG (tầm nền tảng SaaS):**

| Giai đoạn | KPI | Mục tiêu |
|---|---|---|
| **Sau MVP (3 tháng)** | Số DN pilot | ≥ 3 DN |
| | Tỷ lệ đăng bài thành công | ≥ 95% |
| **Sau 6 tháng** | Số DN trả phí | ≥ 10 DN |
| | MRR | ≥ 10M VNĐ |
| | User retention (DN dùng > 2 tháng) | ≥ 60% |
| **Sau 12 tháng** | Tổng DN active | ≥ 50 DN |
| | MRR | ≥ 50M VNĐ |

**KPIs cho DOANH NGHIỆP sử dụng (giá trị mang lại cho KH):**

| KPI | Mô tả | Mục tiêu |
|---|---|---|
| Thời gian tạo content | Từ keyword → content sẵn sàng | < 5 phút / bài |
| Reach tháng đầu vs trước khi dùng | Độ phủ tăng lên | Tăng ≥ 50% |
| Engagement rate | Tương tác trên bài | ≥ 3% |
| Lead / click từ content | Người đến website/liên hệ | Đo được và tăng hàng tháng |

### 2.7 Nguyên Tắc Quản Lý Thay Đổi Idea

> [!WARNING]
> Idea **SẼ** thay đổi liên tục trong quá trình triển khai. Đây là điều bình thường, nhưng cần có nguyên tắc để không bị loạn.

**3 câu hỏi "gác cổng" trước khi thêm/thay đổi tính năng:**

| # | Câu hỏi | Nếu trả lời "Không" |
|---|---|---|
| 1️⃣ | Thay đổi này có giúp DN **tăng doanh số** hoặc **tăng nhận diện** không? | ❌ Không làm |
| 2️⃣ | Thay đổi này có **cần thiết cho Phase hiện tại** không? | ❌ Ghi nhận, chuyển Phase sau |
| 3️⃣ | Thay đổi này có **phá vỡ deliverables đã cam kết** không? | ⚠️ Họp team đánh giá lại scope |

**Quy trình:** Idea mới → Ghi vào `IDEA_BACKLOG.md` → Đánh giá cuối sprint → Quyết định.

---

## 3. Hệ Thống Phân Quyền & Multi-Tenant

### 3.1 Sơ Đồ Phân Quyền

```
┌─────────────────────────────────────────────────┐
│                  SUPER ADMIN                     │
│  (Quản trị toàn bộ hệ thống - Bạn/Nerolyn)     │
├─────────────────────────────────────────────────┤
│                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌────────┐ │
│  │ Doanh nghiệp │  │ Doanh nghiệp │  │  DN C  │ │
│  │      A        │  │      B        │  │        │ │
│  │              │  │              │  │        │ │
│  │ ┌──────────┐ │  │ ┌──────────┐ │  │  ...   │ │
│  │ │ BIZ ADMIN│ │  │ │ BIZ ADMIN│ │  │        │ │
│  │ └──────────┘ │  │ └──────────┘ │  │        │ │
│  │ ┌──────────┐ │  │ ┌──────────┐ │  │        │ │
│  │ │ Member 1 │ │  │ │ Member 1 │ │  │        │ │
│  │ │ Member 2 │ │  │ │ Member 2 │ │  │        │ │
│  │ │ Member 3 │ │  │ │ Member 3 │ │  │        │ │
│  │ └──────────┘ │  │ └──────────┘ │  │        │ │
│  └──────────────┘  └──────────────┘  └────────┘ │
└─────────────────────────────────────────────────┘
```

### 3.2 Vai Trò & Quyền Hạn

#### 🔴 Super Admin (Chủ hệ thống)
| Quyền | Mô tả |
|---|---|
| Quản lý doanh nghiệp | Tạo, sửa, vô hiệu hóa, xóa tenant (doanh nghiệp) |
| Quản lý gói dịch vụ | Tạo/sửa các gói subscription, giới hạn tính năng |
| Quản lý billing | Xem doanh thu, hóa đơn, thanh toán |
| Dashboard tổng quan | Thống kê toàn hệ thống: số DN, số bài, doanh thu,... |
| Quản lý AI model | Cấu hình model AI, API keys, giới hạn usage |
| Quản lý template | Tạo/sửa template pipeline, prompt mẫu cho toàn hệ thống |
| Support & logs | Xem log hệ thống, hỗ trợ khách hàng |

#### 🟠 Business Admin (Admin doanh nghiệp — khách thuê)
| Quyền | Mô tả |
|---|---|
| Quản lý thành viên | Mời, xóa, phân quyền thành viên trong DN |
| Quản lý brand | Cấu hình thương hiệu: logo, tone of voice, màu sắc,... |
| Quản lý kênh MXH | Kết nối/ngắt kết nối các tài khoản MXH |
| Xem tất cả nội dung | Xem tất cả pipeline & content của DN |
| Quản lý pipeline | Tạo, sửa, xóa pipeline |
| Duyệt nội dung | Approve/reject nội dung trước khi đăng |
| Xem analytics | Báo cáo hiệu quả, thống kê cho DN |
| Quản lý ngân sách | Cấu hình giới hạn sử dụng AI, schedule |

#### 🟢 Member (Thành viên doanh nghiệp)
| Quyền | Mô tả |
|---|---|
| Tạo pipeline | Nhập keyword, tạo pipeline mới |
| Tạo nội dung | Sử dụng AI tạo content |
| Chỉnh sửa nội dung | Sửa nội dung của mình (hoặc được assign) |
| Lên lịch đăng bài | Schedule bài viết (tùy quyền) |
| Xem analytics cá nhân | Xem hiệu quả bài viết của mình |

### 3.3 Data Isolation (Cách Ly Dữ Liệu)

```
Mỗi request → Middleware kiểm tra tenant_id
→ Query luôn filter theo tenant_id
→ DN A KHÔNG BAO GIỜ thấy dữ liệu của DN B
```

**Chiến lược:** Shared Database, Separate Schema hoặc Row-Level Security (RLS)
- **Khuyến nghị:** Row-Level Security với `tenant_id` trên mỗi bảng
- **Lý do:** Tiết kiệm chi phí, dễ scale, đủ bảo mật cho SaaS vừa và nhỏ

---

## 4. Quy Trình Hoạt Động (Core Workflow)

### 4.1 Flowchart Tổng Quan

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  BƯỚC 1     │     │    BƯỚC 2        │     │    BƯỚC 3       │
│  Nhập       │────▶│  AI Phân Tích    │────▶│  AI Tạo         │
│  Keyword    │     │  & Tạo Pipeline  │     │  Pipeline/Prompt │
└─────────────┘     └──────────────────┘     └────────┬────────┘
                                                       │
                                                       ▼
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  BƯỚC 6     │     │    BƯỚC 5        │     │    BƯỚC 4       │
│  Tự Động    │◀────│  Duyệt &        │◀────│  AI Tạo         │
│  Đăng Bài   │     │  Lên Lịch       │     │  Nội Dung       │
└──────┬──────┘     └──────────────────┘     └─────────────────┘
       │
       ▼
┌─────────────┐
│  BƯỚC 7     │
│  Analytics  │
│  & Báo Cáo  │
└─────────────┘
```

### 4.2 Chi Tiết Từng Bước

#### 🔵 Bước 1: Nhập Keyword
- Người dùng nhập 1 hoặc nhiều keyword (VD: "trà sữa Đà Nẵng", "quán cafe aesthetic")
- Chọn ngành hàng / category (tùy chọn)
- Chọn mục tiêu: brand awareness, tăng tương tác, tăng sales,...
- Chọn nền tảng đích: Facebook, Instagram, TikTok, Zalo, LinkedIn,...
- Chọn ngôn ngữ output (mặc định: Tiếng Việt)

#### 🟣 Bước 2: AI Phân Tích
AI sẽ tự động:
- Phân tích xu hướng keyword (Google Trends, social listening)
- Phân tích đối thủ (các bài viral cùng keyword)
- Xác định target audience
- Đề xuất tone of voice phù hợp
- Đề xuất loại nội dung phù hợp (carousel, video ngắn, bài viết dài,...)

#### 🟡 Bước 3: AI Tạo Pipeline (Prompt Strategy)
AI tạo ra một **chuỗi chiến lược nội dung** gồm:

```json
{
  "pipeline_name": "Chiến dịch Trà Sữa Đà Nẵng - Tháng 3",
  "duration": "30 ngày",
  "total_posts": 20,
  "strategy": "Hook → Educate → Engage → Convert",
  "posts": [
    {
      "day": 1,
      "type": "carousel",
      "platform": ["facebook", "instagram"],
      "topic": "Top 5 vị trà sữa hot nhất 2026",
      "prompt": "Tạo bài carousel 5 slides về 5 vị trà sữa...",
      "tone": "trẻ trung, vui nhộn",
      "hashtags": ["#trasua", "#dananh", "#foodie"],
      "cta": "Comment vị yêu thích của bạn!"
    },
    {
      "day": 3,
      "type": "short_video",
      "platform": ["tiktok", "instagram_reel"],
      "topic": "Behind the scenes - Cách pha trà sữa đặc biệt",
      "prompt": "Tạo script video 30s...",
      "tone": "gần gũi, authentic",
      "hashtags": ["#behindthescenes", "#trasua"],
      "cta": "Follow để xem thêm!"
    }
  ]
}
```

**👉 Người dùng được phép:**
- Sửa prompt / topic của từng bài
- Thêm / xóa bài trong pipeline
- Thay đổi ngày đăng, nền tảng
- Thay đổi tone of voice
- Lưu pipeline làm template để tái sử dụng

#### 🟢 Bước 4: AI Tạo Nội Dung
Với mỗi bài trong pipeline, AI sẽ tạo:

| Loại nội dung | Công nghệ | Mô tả |
|---|---|---|
| **Bài viết text** | GPT-4o / Gemini | Caption, bài blog, mô tả sản phẩm |
| **Hình ảnh** | DALL-E 3 / Midjourney API / Flux | Ảnh minh họa, poster, banner |
| **Carousel** | AI + Template Engine | Nhiều slide với text + hình |
| **Video ngắn** | Runway / Kling / Sora | Video 15-60s |
| **Video kèm voice** | TTS (ElevenLabs / Zalo AI) | Video có voiceover |
| **Infographic** | AI + D3.js / Canvas | Biểu đồ, thống kê trực quan |

**👉 Người dùng được phép:**
- Xem preview nội dung
- Yêu cầu AI tạo lại (regenerate)
- Chỉnh sửa text trực tiếp
- Upload hình/video riêng thay thế
- Thêm watermark/logo thương hiệu

#### 🔵 Bước 5: Duyệt & Lên Lịch

```
Content tạo xong → Trạng thái "Draft"
        │
        ▼
  Member submit → Trạng thái "Pending Review"
        │
        ▼
  Admin duyệt → Trạng thái "Approved"
        │
        ▼
  Lên lịch đăng → Trạng thái "Scheduled"
        │
        ▼
  Hệ thống đăng → Trạng thái "Published"
```

- **Lịch đăng bài** (Calendar View): Drag & drop, xem theo ngày/tuần/tháng
- **Queue thông minh**: AI đề xuất thời gian đăng tối ưu dựa trên data
- **Bulk approve**: Admin duyệt nhiều bài cùng lúc

#### 🟣 Bước 6: Tự Động Đăng Bài
- Hệ thống tự động đăng bài lên các nền tảng đã kết nối
- Retry nếu lỗi, notification cho admin
- Log lại kết quả đăng bài

#### 🟡 Bước 7: Analytics & Báo Cáo
- Track lượt like, comment, share, reach, click
- So sánh hiệu quả giữa các bài, pipeline
- AI đề xuất cải thiện cho pipeline tiếp theo
- Báo cáo xuất PDF/Excel

---

## 5. Chi Tiết Tính Năng

### 5.1 Dashboard

#### Super Admin Dashboard
- Tổng số doanh nghiệp active
- Doanh thu tháng / năm (biểu đồ)
- Tổng số bài đã đăng trên toàn hệ thống
- Top doanh nghiệp sử dụng nhiều nhất
- AI usage (token consumed, images generated,...)
- Cảnh báo hệ thống

#### Business Dashboard
- Tổng quan pipeline đang chạy
- Lịch đăng bài (calendar)
- Quick stats: bài trong tuần, engagement rate, reach
- Thông báo: bài cần duyệt, bài lỗi đăng,...
- AI credit còn lại

### 5.2 Brand Kit
Mỗi doanh nghiệp cấu hình:
- **Logo** (nhiều version: full, icon, white, dark)
- **Brand colors** (primary, secondary, accent)
- **Typography** (font chữ cho nội dung)
- **Tone of voice** (VD: "chuyên nghiệp nhưng gần gũi")
- **Brand guidelines** (AI sẽ tuân theo khi tạo nội dung)
- **Slogan / tagline**
- **Từ khóa cấm** (VD: không dùng từ "rẻ", "giảm giá")
- **Đối thủ cạnh tranh** (để AI tránh trùng lặp)

### 5.3 Template Library
- **Pipeline templates**: Chiến dịch mẫu cho từng ngành (F&B, Fashion, Education,...)
- **Prompt templates**: Prompt đã được tối ưu cho từng loại content
- **Design templates**: Template thiết kế cho carousel, poster, story,...
- **Phân loại**: Public (Super Admin tạo) + Private (DN tự tạo)

### 5.4 Content Editor
- **Rich text editor** cho caption
- **Image editor** cơ bản (crop, filter, text overlay)
- **Preview theo platform** (xem bài sẽ hiển thị thế nào trên FB, IG, TikTok,...)
- **Version history** (lưu lại các phiên bản đã chỉnh sửa)
- **AI suggestions** (gợi ý cải thiện khi đang edit)

### 5.5 Social Media Manager
- **Kết nối tài khoản**: Facebook Page, Instagram Business, TikTok, Zalo OA, LinkedIn, YouTube, Twitter/X
- **Multi-account**: 1 DN có thể kết nối nhiều tài khoản cùng nền tảng
- **Quản lý comment** (tương lai): AI auto-reply comment
- **Inbox hợp nhất** (tương lai): Quản lý tin nhắn từ tất cả kênh

### 5.6 Analytics
- **Post-level**: Metrics từng bài (reach, engagement, clicks,...)
- **Campaign-level**: So sánh hiệu quả pipeline
- **Channel-level**: Platform nào hiệu quả nhất
- **AI Insights**: AI phân tích data và đưa ra đề xuất
- **Competitor benchmarking** (tương lai)

---

## 6. Kiến Trúc Hệ Thống

### 6.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│              (Next.js / React + TypeScript)                   │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │Super     │  │Business  │  │Content   │  │Analytics │    │
│  │Admin     │  │Dashboard │  │Editor    │  │Dashboard │    │
│  │Panel     │  │          │  │          │  │          │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
└────────────────────────┬────────────────────────────────────┘
                         │ API Gateway (REST + WebSocket)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                        BACKEND                               │
│                  (Node.js / NestJS)                           │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                   API Layer                            │   │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌───────────────┐  │   │
│  │  │Auth &  │ │Pipeline│ │Content │ │Social Media  │  │   │
│  │  │Tenant  │ │Service │ │Service │ │Service       │  │   │
│  │  │Service │ │        │ │        │ │              │  │   │
│  │  └────────┘ └────────┘ └────────┘ └───────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                   AI Layer                             │   │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────────┐    │   │
│  │  │Text Gen    │ │Image Gen   │ │Video Gen       │    │   │
│  │  │(GPT/Gemini)│ │(DALL-E/    │ │(Runway/Kling)  │    │   │
│  │  │            │ │ Flux)      │ │                │    │   │
│  │  └────────────┘ └────────────┘ └────────────────┘    │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                Background Jobs                         │   │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────────┐    │   │
│  │  │Post        │ │Analytics   │ │Notification    │    │   │
│  │  │Scheduler   │ │Collector   │ │Service         │    │   │
│  │  └────────────┘ └────────────┘ └────────────────┘    │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                      DATA LAYER                              │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │PostgreSQL│  │Redis     │  │S3/MinIO  │  │BullMQ    │   │
│  │(Main DB) │  │(Cache)   │  │(Media)   │  │(Queue)   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 6.2 Tech Stack Đề Xuất

| Layer | Công nghệ | Lý do |
|---|---|---|
| **Frontend** | Next.js 15 + TypeScript | SSR, SEO, performance tốt |
| **UI Library** | Shadcn/ui + Tailwind | Đẹp, consistent, dễ customize |
| **Backend** | NestJS (Node.js) | Modular, TypeScript, dễ scale |
| **Database** | PostgreSQL + Prisma ORM | Mạnh, RLS support, type-safe |
| **Cache** | Redis | Session, cache, rate limiting |
| **Queue** | BullMQ (Redis-based) | Job scheduling, retry, monitoring |
| **Storage** | AWS S3 / MinIO | Lưu trữ media (ảnh, video) |
| **Auth** | NextAuth.js / Clerk | OAuth, JWT, multi-tenant |
| **AI - Text** | OpenAI GPT-4o / Google Gemini | Tạo caption, bài viết |
| **AI - Image** | DALL-E 3 / Flux / Stability AI | Tạo hình ảnh |
| **AI - Video** | Runway ML / Kling AI | Tạo clip video ngắn (5-15s) |
| **AI - Voice** | ElevenLabs / Zalo AI TTS | Text-to-speech cho video |
| **Video Processing** | **FFmpeg** + fluent-ffmpeg (Node.js) | Nối clip, ghép audio, watermark, chuyển format |
| **Social API** | Meta Graph API, TikTok API,... | Đăng bài tự động |
| **Monitoring** | Sentry + Grafana | Error tracking, metrics |
| **Deploy** | Docker + VPS / AWS ECS | Container hóa, dễ scale |

### 6.3 Video Processing Pipeline (FFmpeg)

> [!IMPORTANT]
> Các AI model hiện tại (Runway, Kling, Sora) chỉ tạo được **clip ngắn 5-15 giây**. Để tạo video dài (30s, 60s, 2-3 phút), cần dùng **FFmpeg** để nối nhiều clip lại với nhau.

#### Quy trình tạo video dài:

```
┌──────────────────────────────────────────────────────────────────┐
│                   VIDEO PROCESSING PIPELINE                       │
│                                                                   │
│  Bước 1: AI tạo kịch bản (script)                               │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │ Scene 1: "Giới thiệu quán" (5s)                         │     │
│  │ Scene 2: "Món best seller" (5s)                          │     │
│  │ Scene 3: "Không gian quán" (5s)                          │     │
│  │ Scene 4: "Khách hàng review" (5s)                        │     │
│  │ Scene 5: "CTA - Đặt bàn ngay" (5s)                      │     │
│  └─────────────────────────────────────────────────────────┘     │
│                          │                                        │
│                          ▼                                        │
│  Bước 2: AI tạo từng clip riêng lẻ                              │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐                  │
│  │Clip 1│ │Clip 2│ │Clip 3│ │Clip 4│ │Clip 5│  (Runway/Kling)  │
│  │ 5s   │ │ 5s   │ │ 5s   │ │ 5s   │ │ 5s   │                  │
│  └──┬───┘ └──┬───┘ └──┬───┘ └──┬───┘ └──┬───┘                  │
│     │        │        │        │        │                        │
│     └────────┴────────┴────────┴────────┘                        │
│                          │                                        │
│                          ▼                                        │
│  Bước 3: FFmpeg xử lý & nối                                     │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │ ffmpeg -i clip1.mp4 -i clip2.mp4 ... -filter_complex    │     │
│  │   "[0:v][1:v][2:v][3:v][4:v]concat=n=5" output.mp4     │     │
│  │                                                          │     │
│  │ + Thêm transition (fade, dissolve) giữa các clip        │     │
│  │ + Normalize resolution & fps (1080x1920, 30fps)          │     │
│  │ + Thêm intro (1-2s) + outro (2-3s)                      │     │
│  └─────────────────────────────────────────────────────────┘     │
│                          │                                        │
│                          ▼                                        │
│  Bước 4: FFmpeg ghép audio                                       │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │ + Ghép voiceover (TTS) khớp từng scene                   │     │
│  │ + Thêm nhạc nền (giảm volume khi có voice)              │     │
│  │ + Mix audio levels                                       │     │
│  └─────────────────────────────────────────────────────────┘     │
│                          │                                        │
│                          ▼                                        │
│  Bước 5: FFmpeg thêm overlay                                    │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │ + Watermark / Logo doanh nghiệp (góc phải)              │     │
│  │ + Text overlay (subtitle, CTA)                           │     │
│  │ + Lower third (tên, chức vụ,...)                         │     │
│  └─────────────────────────────────────────────────────────┘     │
│                          │                                        │
│                          ▼                                        │
│  Bước 6: Export & Optimize                                       │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │ + Xuất nhiều format/resolution cho từng platform:        │     │
│  │   - TikTok/Reel: 1080x1920 (9:16), H.264, < 500MB      │     │
│  │   - Facebook: 1080x1080 (1:1) hoặc 1920x1080 (16:9)    │     │
│  │   - YouTube: 1920x1080 (16:9), H.264                    │     │
│  │ + Nén video giữ chất lượng (CRF 23-28)                  │     │
│  │ + Tạo thumbnail tự động                                  │     │
│  └─────────────────────────────────────────────────────────┘     │
│                          │                                        │
│                          ▼                                        │
│                 🎬 Video hoàn chỉnh 25-30s                       │
│                    Sẵn sàng đăng!                                │
└──────────────────────────────────────────────────────────────────┘
```

#### FFmpeg Jobs trong hệ thống:

| Job | Lệnh FFmpeg (ví dụ) | Mục đích |
|---|---|---|
| **Nối clip** | `ffmpeg -f concat -i list.txt -c copy output.mp4` | Ghép nhiều clip thành 1 video |
| **Thêm transition** | `ffmpeg -filter_complex "xfade=transition=fade:duration=0.5"` | Hiệu ứng chuyển cảnh |
| **Ghép audio** | `ffmpeg -i video.mp4 -i voice.mp3 -i bgm.mp3 -filter_complex amix` | Voice + nhạc nền |
| **Watermark** | `ffmpeg -i video.mp4 -i logo.png -filter_complex overlay=W-w-10:10` | Logo góc phải trên |
| **Subtitle** | `ffmpeg -i video.mp4 -vf subtitles=sub.srt` | Phụ đề / caption |
| **Resize** | `ffmpeg -i video.mp4 -vf scale=1080:1920 -c:a copy out.mp4` | Đổi kích thước cho platform |
| **Nén** | `ffmpeg -i video.mp4 -crf 26 -preset medium out.mp4` | Giảm dung lượng |
| **Thumbnail** | `ffmpeg -i video.mp4 -ss 00:00:03 -frames:v 1 thumb.jpg` | Tạo ảnh thumbnail |

> [!TIP]
> Dùng **fluent-ffmpeg** (thư viện Node.js) để gọi FFmpeg từ backend, kết hợp **BullMQ** để xử lý video theo queue (tránh quá tải server khi nhiều người dùng cùng tạo video).

---

## 7. Database Schema (Sơ Bộ)

### 7.1 Các Bảng Chính

```
┌─────────────────┐     ┌─────────────────┐
│    tenants       │     │     users        │
├─────────────────┤     ├─────────────────┤
│ id              │◄───┐│ id              │
│ name            │    ││ tenant_id (FK)  │───┐
│ slug            │    ││ email           │   │
│ logo_url        │    ││ role            │   │
│ brand_config    │    ││ name            │   │
│ plan_id (FK)    │    ││ avatar_url      │   │
│ status          │    ││ created_at      │   │
│ created_at      │    │└─────────────────┘   │
│ expires_at      │    │                      │
└─────────────────┘    │                      │
                       │                      │
┌─────────────────┐    │ ┌─────────────────┐  │
│   pipelines     │    │ │   social_accounts│  │
├─────────────────┤    │ ├─────────────────┤  │
│ id              │    │ │ id              │  │
│ tenant_id (FK)  │────┘ │ tenant_id (FK)  │──┘
│ created_by (FK) │      │ platform        │
│ name            │      │ account_name    │
│ keyword         │      │ access_token    │
│ strategy_json   │      │ refresh_token   │
│ status          │      │ connected_at    │
│ created_at      │      └─────────────────┘
└────────┬────────┘
         │
         │ 1:N
         ▼
┌─────────────────┐     ┌─────────────────┐
│    posts         │     │  post_media      │
├─────────────────┤     ├─────────────────┤
│ id              │────▶│ id              │
│ pipeline_id(FK) │     │ post_id (FK)    │
│ tenant_id (FK)  │     │ type (img/vid)  │
│ type            │     │ url             │
│ caption         │     │ alt_text        │
│ prompt_used     │     │ created_at      │
│ platform_ids    │     └─────────────────┘
│ scheduled_at    │
│ published_at    │     ┌─────────────────┐
│ status          │     │  post_analytics  │
│ approval_status │     ├─────────────────┤
│ approved_by     │     │ id              │
│ created_at      │     │ post_id (FK)    │
└─────────────────┘     │ platform        │
                        │ reach           │
┌─────────────────┐     │ impressions     │
│    plans         │     │ likes           │
├─────────────────┤     │ comments        │
│ id              │     │ shares          │
│ name            │     │ clicks          │
│ price           │     │ fetched_at      │
│ max_members     │     └─────────────────┘
│ max_posts_month │
│ max_pipelines   │     ┌─────────────────┐
│ ai_credits      │     │  templates       │
│ features_json   │     ├─────────────────┤
│ created_at      │     │ id              │
└─────────────────┘     │ tenant_id (null │
                        │   = public)     │
                        │ type            │
                        │ name            │
                        │ content_json    │
                        │ category        │
                        │ created_at      │
                        └─────────────────┘
```

### 7.2 Enum Values

```
user.role:        'super_admin' | 'biz_admin' | 'member'
post.status:      'draft' | 'generating' | 'ready' | 'scheduled' | 'publishing' | 'published' | 'failed'
post.approval:    'pending' | 'approved' | 'rejected'
post.type:        'text' | 'image' | 'carousel' | 'video' | 'reel' | 'story'
pipeline.status:  'draft' | 'active' | 'paused' | 'completed'
tenant.status:    'active' | 'suspended' | 'expired'
platform:         'facebook' | 'instagram' | 'tiktok' | 'zalo' | 'linkedin' | 'youtube' | 'twitter'
```

---

## 8. Tích Hợp Bên Thứ 3

### 8.1 Social Media APIs

| Nền tảng | API | Tính năng | Yêu cầu |
|---|---|---|---|
| **Facebook** | Meta Graph API v21 | Đăng bài, ảnh, video lên Page | Facebook App, Page Access Token |
| **Instagram** | Instagram Graph API | Đăng ảnh, carousel, reel | Facebook Business, IG Business Account |
| **TikTok** | TikTok Content Posting API | Đăng video | TikTok for Developers, review process |
| **Zalo** | Zalo OA API | Đăng bài lên Zalo OA | Zalo OA account, API key |
| **LinkedIn** | LinkedIn Marketing API | Đăng bài, ảnh | LinkedIn Developer App |
| **YouTube** | YouTube Data API v3 | Upload video, shorts | Google Cloud project |
| **Twitter/X** | X API v2 | Đăng tweet, ảnh | X Developer account |

### 8.2 AI APIs

| Dịch vụ | Mục đích | Giá tham khảo |
|---|---|---|
| **OpenAI GPT-4o** | Tạo text, phân tích, chiến lược | ~$5/1M input tokens |
| **Google Gemini 2.0** | Alternative cho text gen | Có free tier |
| **DALL-E 3** | Tạo hình ảnh | ~$0.04/ảnh (1024x1024) |
| **Flux Pro** | Tạo hình ảnh chất lượng cao | ~$0.05/ảnh |
| **Stability AI** | Tạo hình ảnh | ~$0.03/ảnh |
| **Runway ML** | Tạo video | ~$0.05/giây video |
| **ElevenLabs** | Text-to-Speech | ~$0.18/1K ký tự |
| **Zalo AI TTS** | TTS tiếng Việt | Theo gói |

### 8.3 Dịch Vụ Khác

| Dịch vụ | Mục đích |
|---|---|
| **Google Trends API** | Phân tích xu hướng keyword |
| **Stripe / VNPay** | Thanh toán subscription |
| **SendGrid / Mailgun** | Gửi email notification |
| **Cloudinary / AWS S3** | Lưu trữ và xử lý media |
| **Sentry** | Error monitoring |

---

## 9. UI/UX Flow

### 9.1 Onboarding Flow (Khách Hàng Mới)

```
1. Landing Page → CTA "Dùng thử miễn phí"
2. Đăng ký tài khoản (email / Google / Zalo)
3. Tạo doanh nghiệp (tên, ngành, website)
4. Setup Brand Kit (logo, màu, tone of voice)
5. Kết nối ít nhất 1 tài khoản MXH
6. Chọn gói dịch vụ (hoặc dùng trial)
7. → Redirect vào Dashboard
```

### 9.2 Main Navigation (Business User)

```
📊 Dashboard
📋 Pipelines
   ├── Tất cả pipeline
   ├── Tạo pipeline mới
   └── Templates
📝 Content
   ├── Tất cả bài viết
   ├── Calendar View
   ├── Pending Review
   └── Media Library
📱 Social Accounts
   ├── Kết nối tài khoản
   └── Quản lý kết nối
📈 Analytics
   ├── Tổng quan
   ├── Theo bài viết
   └── Theo kênh
🎨 Brand Kit
⚙️ Settings
   ├── Tài khoản
   ├── Thành viên
   ├── Billing
   └── Thông báo
```

### 9.3 Core Screen Flows

#### Flow: Tạo Pipeline Mới
```
[Trang Pipelines] → [Nút "Tạo mới"]
        │
        ▼
[Step 1: Nhập thông tin]
  - Keyword (VD: "trà sữa Đà Nẵng")
  - Mục tiêu (dropdown)
  - Nền tảng (multi-select)
  - Thời gian chiến dịch (date range)
  - (Nút: "Để AI lên chiến lược")
        │
        ▼
[Step 2: AI đang phân tích...] ← Loading animation + tips
        │
        ▼
[Step 3: Review Pipeline]
  - Hiển thị timeline + danh sách bài
  - Mỗi bài: Card có topic, type, platform, ngày đăng
  - Nút: Sửa / Xóa / Thêm bài / Đổi vị trí (drag)
  - Nút: "Regenerate" (AI tạo lại)
  - Nút: "Lưu & Bắt đầu tạo nội dung"
        │
        ▼
[Step 4: AI đang tạo nội dung...] ← Progress bar cho từng bài
        │
        ▼
[Step 5: Review Content]
  - Grid/list view tất cả bài đã tạo
  - Click vào bài → Content Editor
  - Preview theo platform
  - Nút: "Approve" / "Request changes" / "Regenerate"
        │
        ▼
[Step 6: Lên lịch & Đăng]
  - Calendar view → drag bài vào ngày
  - AI suggest thời gian tốt nhất
  - Nút: "Schedule all" hoặc từng bài
```

---

## 10. Mô Hình Kinh Doanh

### 10.1 Gói Dịch Vụ (Đề Xuất)

| Gói | Giá / tháng | Thành viên | Bài / tháng | Pipeline | Kênh MXH | AI Credits |
|---|---|---|---|---|---|---|
| **Starter** | 499K VNĐ | 2 | 30 | 3 | 3 | 100 |
| **Growth** | 1.499K VNĐ | 5 | 100 | 10 | 5 | 500 |
| **Business** | 3.999K VNĐ | 15 | 300 | Unlimited | Unlimited | 2000 |
| **Enterprise** | Custom | Custom | Custom | Custom | Custom | Custom |

> **AI Credits**: 1 credit = 1 bài text HOẶC 1 hình ảnh HOẶC 0.2 video
> 
> **Trial**: 14 ngày miễn phí với gói Starter

### 10.2 Doanh Thu Bổ Sung

- **Add-on AI Credits**: Mua thêm credit ngoài gói
- **Premium Templates**: Template cao cấp cho từng ngành
- **White-label**: Branding riêng cho agency
- **API Access**: Cho developer tích hợp
- **Consulting**: Tư vấn chiến lược marketing AI

### 10.3 Dự Kiến Chi Phí Vận Hành (Tháng)

| Hạng mục | Chi phí ước tính |
|---|---|
| Server (VPS/AWS) | 2-5M VNĐ |
| AI API (OpenAI + Image + Video) | 5-20M VNĐ (tùy usage) |
| Storage (S3) | 500K-2M VNĐ |
| Social API (nếu trả phí) | 1-3M VNĐ |
| Domain + SSL | 200K VNĐ |
| **Tổng ước tính** | **~10-30M VNĐ** |

---

## 11. Roadmap Phát Triển

### Phase 1: MVP (2-3 tháng) ⭐
> Mục tiêu: Có sản phẩm hoạt động cơ bản

- [x] Thiết kế hệ thống & database
- [ ] Auth + Multi-tenant (Super Admin, Biz Admin, Member)
- [ ] Brand Kit cơ bản
- [ ] Keyword → AI tạo Pipeline (text only)
- [ ] Pipeline editor (CRUD)
- [ ] AI tạo caption / bài viết
- [ ] AI tạo hình ảnh
- [ ] Kết nối Facebook Page
- [ ] Tự động đăng bài Facebook
- [ ] Dashboard cơ bản
- [ ] Gói dịch vụ & thanh toán

### Phase 2: Growth (2-3 tháng)
> Mục tiêu: Thêm nền tảng + nâng cao AI

- [ ] Kết nối Instagram, TikTok, Zalo OA
- [ ] Calendar View cho lịch đăng bài
- [ ] AI tạo video ngắn
- [ ] Template library (pipeline + design)
- [ ] Content approval workflow
- [ ] Analytics cơ bản (reach, engagement)
- [ ] Rich text editor cho content
- [ ] Preview theo platform

### Phase 3: Scale (3-4 tháng)
> Mục tiêu: Enterprise-ready

- [ ] Kết nối LinkedIn, YouTube, Twitter
- [ ] AI auto-reply comment
- [ ] Advanced analytics + AI insights
- [ ] Competitor analysis
- [ ] A/B testing nội dung
- [ ] White-label option
- [ ] API cho developer
- [ ] Mobile app (React Native)

### Phase 4: AI 2.0 (Ongoing)
> Mục tiêu: AI thông minh hơn

- [ ] AI học từ data hiệu quả → tự cải thiện prompt
- [ ] Predictive analytics (dự đoán viral)
- [ ] Auto-optimization (tự điều chỉnh chiến lược)
- [ ] AI chatbot hỗ trợ khách hàng
- [ ] Social listening (lắng nghe MXH)

---

## 12. Rủi Ro & Giải Pháp

| Rủi Ro | Mức độ | Giải pháp |
|---|---|---|
| **API MXH thay đổi** | Cao | Abstraction layer, cập nhật thường xuyên |
| **Chi phí AI cao** | Cao | Cache kết quả, dùng model rẻ cho task đơn giản, giới hạn credit |
| **Chất lượng AI không đều** | Trung bình | Cho user đánh giá + AI tự học, fallback nhiều model |
| **Bảo mật data** | Cao | Mã hóa token, RLS, audit log, GDPR compliance |
| **Rate limit API MXH** | Trung bình | Queue + retry, spread đăng bài đều |
| **Cạnh tranh** | Trung bình | Focus thị trường VN, giá phù hợp, hỗ trợ TV |
| **User không biết dùng** | Trung bình | Onboarding tốt, video hướng dẫn, template sẵn |
| **Scale database** | Thấp (ban đầu) | Database indexing, caching, nếu cần thì partition |

---

## 📌 Ghi Chú Quan Trọng

> [!IMPORTANT]
> **Ưu tiên #1**: MVP phải đơn giản nhất có thể. Focus vào: Keyword → Pipeline → Content (text + image) → Đăng Facebook. Mọi thứ khác là Phase 2+.

> [!TIP]
> **Strategy**: Bắt đầu với 5-10 doanh nghiệp pilot (có thể free/giảm giá) để thu thập feedback trước khi mở rộng.

> [!WARNING]
> **Legal**: Cần kiểm tra Terms of Service của từng nền tảng MXH về auto-posting. Meta (Facebook/Instagram) có chính sách nghiêm ngặt về automated content.

---

*Tài liệu này sẽ được cập nhật liên tục theo quá trình phát triển.*
