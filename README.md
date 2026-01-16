# 🎓✨ KZI Student Hub — Hệ Thống Điểm Danh & ĐRL Thế Hệ Mới

<div align="center">

**Trường Đại học Kỹ thuật - Công nghệ Cần Thơ (CTUT)**

[![Version](https://img.shields.io/badge/version-2.0.0-blue)](package.json)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-orange)](https://mysql.com)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6)](https://typescriptlang.org)

**Nhanh • Đẹp • Chuẩn hóa dữ liệu • Tối ưu quy trình**

</div>

---

## 🌈 Giới Thiệu
**KZI Student Hub** là hệ thống quản lý toàn diện cho công tác **điểm danh**, **đánh giá điểm rèn luyện (ĐRL)** và **theo dõi kết quả học tập** sinh viên. Giao diện trực quan, tốc độ nhanh, quy trình rõ ràng cho từng vai trò sử dụng.

### 👥 Đối tượng sử dụng
- 👨‍💼 **Admin** — Quản trị toàn hệ thống
- 👨‍🏫 **Cán bộ lớp (Monitor)** — Điểm danh, chấm ĐRL lớp
- 👨‍🎓 **Sinh viên** — Tự đánh giá ĐRL, xem điểm
- 🏛️ **BCH Đoàn** — Duyệt ĐRL cấp khoa
- 🎓 **Đoàn khoa** — Phê duyệt ĐRL cuối cùng

---

## ✨ Điểm Nhấn Nổi Bật
- ⚡ **Điểm danh QR siêu nhanh** (quét camera hoặc upload ảnh)
- 🧾 **Quy trình ĐRL 4 cấp** rõ ràng, minh bạch
- 📦 **Import Excel** cho danh sách lớp nhanh chóng
- 📊 **Dashboard & báo cáo** trực quan theo lớp/kỳ
- 🛡️ **Xác thực API Key** và backup định kỳ
- 🧩 **Kiến trúc rõ ràng**: Frontend React + API Node + MySQL

---

## 🧭 Mục Lục
- [Tính năng](#-tính-năng)
- [Công nghệ](#-công-nghệ)
- [Cài đặt nhanh](#-cài-đặt-nhanh)
- [Cấu hình](#-cấu-hình)
- [Hướng dẫn sử dụng](#-hướng-dẫn-sử-dụng)
- [Scripts](#-npm-scripts)
- [Cấu trúc thư mục](#-cấu-trúc-thư-mục)
- [Bảo mật](#-bảo-mật)
- [Troubleshooting](#-troubleshooting)

---

## 🚀 Tính Năng

| Module | Chức năng | Trạng thái |
|--------|-----------|-----------|
| 📷 **Điểm danh QR** | Quét mã QR sinh viên để điểm danh nhanh | ✅ |
| 📋 **Điểm danh thủ công** | Check danh sách theo buổi học | ✅ |
| 📊 **Quản lý ĐRL** | Quy trình 4 cấp: SV → Lớp → BCH → Đoàn khoa | ✅ |
| 📈 **Quản lý GPA** | Nhập điểm giữa kỳ, cuối kỳ theo môn | ✅ |
| 🗂️ **Quản lý lớp** | Import Excel, thêm/sửa/xóa sinh viên | ✅ |
| 📤 **Xuất báo cáo** | Export Excel thống kê điểm danh, ĐRL | ✅ |
| 💾 **Auto Backup** | Tự động backup MySQL mỗi 2 ngày | ✅ |

---

## 🧰 Công Nghệ
- **Frontend:** React 18, TypeScript, Vite, TailwindCSS
- **Backend:** Node.js + Express
- **Database:** MySQL 8.0+
- **Auth:** API Key + phân quyền vai trò

---

## ⚙️ Cài Đặt Nhanh

### Yêu cầu
- Node.js 18+
- MySQL 8.0+

### 1) Cài dependencies
```bash
npm install
```

### 2) Tạo file .env
```bash
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=diemdanh
PORT=3004
API_KEY=kzi207-khoaktck-cncd2511
```

### 3) Khởi tạo DB + chạy app
```bash
npm run build
npm run dev
```

### Truy cập
- 🌐 **Frontend:** http://localhost:5173
- 🔌 **API Server:** http://localhost:3004
- 👤 **Đăng nhập:** `admin` / `admin123`

---

## 🔧 Cấu Hình
- **API URL**: vào mục **Cài đặt** để cấu hình URL API nếu deploy
- **Firebase**: (tuỳ chọn) cấu hình trong mục **Cấu hình Firebase**
- **Uploads**: lưu tại thư mục `data/uploads`

---

## 📖 Hướng Dẫn Sử Dụng

### 1️⃣ Đăng nhập
Truy cập http://localhost:5173, đăng nhập bằng tài khoản được cấp.

### 2️⃣ Quản lý lớp (Admin)
1. Vào **Quản lý lớp** → **Thêm lớp mới**
2. Import danh sách sinh viên từ Excel
3. Hệ thống tự tạo tài khoản (username = MSSV)

### 3️⃣ Điểm danh
**Cách 1: Quét QR**
1. Vào **Điểm danh QR** → Chọn buổi học
2. Quét mã QR thẻ sinh viên
3. Hệ thống tự ghi nhận có mặt

**Cách 2: Thủ công**
1. Vào **Điểm danh** → Chọn lớp & buổi
2. Tick checkbox sinh viên có mặt
3. Nhấn **Lưu**

### 4️⃣ Chấm điểm rèn luyện (ĐRL)
| Bước | Người thực hiện | Hành động |
|------|-----------------|-----------|
| 1 | Sinh viên | Tự đánh giá → Gửi lớp |
| 2 | Cán bộ lớp | Chấm điểm lớp → Gửi BCH |
| 3 | BCH Đoàn | Xác nhận → Gửi Đoàn khoa |
| 4 | Đoàn khoa | Phê duyệt cuối cùng |

### 5️⃣ Quản lý điểm học tập
1. Vào **Quản lý GPA** → Chọn môn học
2. Nhập điểm giữa kỳ, cuối kỳ
3. Hệ thống tự tính điểm trung bình

### 6️⃣ Xuất báo cáo
- Vào **Báo cáo** → Chọn loại (Điểm danh / ĐRL / Điểm)
- Chọn lớp, học kỳ → **Xuất Excel**

---

## 📁 NPM Scripts
| Lệnh | Mô tả |
|------|-------|
| `npm run dev` | Chạy server + frontend (development) |
| `npm run build` | Khởi tạo database & tables |
| `npm run server` | Chỉ chạy API server |
| `npm run backup` | Backup database ngay |
| `npm run backup:list` | Xem danh sách backup |
| `npm run backup:restore <file>` | Restore từ file backup |

---

## 🗂️ Cấu Trúc Thư Mục
```
├── .env                # Cấu hình database
├── server-mysql.ts     # API server
├── types.ts            # TypeScript definitions
├── database/
│   ├── db.ts           # MySQL connection + CRUD
│   ├── backup.ts       # Auto backup
│   └── migrate.ts      # Import JSON → MySQL
├── pages/              # React pages
├── services/           # Frontend services
└── data/uploads/       # File uploads
```

---

## 🔐 Bảo Mật
- ✅ Mật khẩu database đặt trong `.env` (không commit)
- ✅ API Key authentication
- ✅ Auto backup định kỳ
- ⚠️ **Đổi mật khẩu admin ngay sau cài đặt!**

---

## 🧯 Troubleshooting
- **Không kết nối được DB** → kiểm tra thông tin trong `.env`
- **Không gọi được API** → kiểm tra `API URL` trong mục Cài đặt
- **Không tải được ảnh minh chứng** → kiểm tra quyền thư mục `data/uploads`
- **Port bận** → đổi `PORT` trong `.env`

---

## 📞 Liên Hệ
- **Đơn vị:** KZI System
- **Website:** https://kzii.site

---

<div align="center">

**Made with ❤️ by KZI System**

</div>
