# 🏸 Badminton Court Booking System

Hệ thống đặt sân cầu lông trực tuyến được xây dựng với NestJS + NextJS + PostgreSQL.

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | NestJS + TypeScript |
| Frontend | NextJS 14 + Bootstrap 5 |
| Database | PostgreSQL |
| Auth | JWT + Bcrypt |
| ORM | TypeORM |

## ✨ Tính năng

- ✅ Đăng ký / Đăng nhập với JWT
- ✅ Xem danh sách sân có tìm kiếm và phân trang
- ✅ Đặt sân theo khung giờ 30 phút
- ✅ Kiểm tra trùng lịch tự động
- ✅ QR thanh toán VietinBank tự động gen
- ✅ Xem và hủy lịch đặt sân
- ✅ Trang Admin quản lý sân (thêm/sửa/xóa)
- ✅ Phân quyền Admin / User

## 📋 Yêu cầu hệ thống

- Node.js >= 18
- PostgreSQL >= 14
- npm >= 9

## ⚙️ Cài đặt và chạy

### 1. Clone project

```bash
git clone https://github.com/huymingg/badminton-court-booking.git
cd badminton-court-booking
```

### 2. Cài đặt Backend

```bash
cd backend
npm install
```

Tạo file `.env` trong thư mục `backend`:

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=your_password
DATABASE_NAME=badminton_booking
JWT_SECRET=badminton_super_secret_key_2024
JWT_EXPIRES_IN=7d
PORT=3001
```

### 3. Tạo database

Mở PostgreSQL và tạo database:

```sql
CREATE DATABASE badminton_booking;
```

### 4. Chạy Backend

```bash
cd backend
npm run start:dev
```

Backend chạy tại: `http://localhost:3001`

### 5. Cài đặt Frontend

```bash
cd frontend
npm install
```

### 6. Chạy Frontend

```bash
cd frontend
npm run dev
```

Frontend chạy tại: `http://localhost:3000`

## 📁 Cấu trúc project

```
badminton-court-booking/
│
├── backend/                 # NestJS API
│   └── src/
│       ├── auth/            # Đăng ký, đăng nhập, JWT
│       ├── users/           # Quản lý user
│       ├── courts/          # Quản lý sân
│       ├── bookings/        # Đặt sân, hủy lịch
│       ├── app.module.ts
│       └── main.ts
│
├── frontend/                # NextJS
│   ├── app/
│   │   ├── login/           # Trang đăng nhập
│   │   ├── register/        # Trang đăng ký
│   │   ├── courts/          # Danh sách sân
│   │   ├── booking/[id]/    # Đặt sân
│   │   ├── my-bookings/     # Lịch của tôi
│   │   └── admin/courts/    # Quản lý sân (Admin)
│   └── lib/
│       └── axios.ts         # Cấu hình API
│
└── README.md
```

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/auth/register` | Đăng ký tài khoản |
| POST | `/auth/login` | Đăng nhập |

### Courts
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/courts` | Danh sách sân |
| GET | `/courts/:id` | Chi tiết sân |
| POST | `/courts` | Tạo sân (Admin) |
| PATCH | `/courts/:id` | Sửa sân (Admin) |
| DELETE | `/courts/:id` | Xóa sân (Admin) |

### Bookings
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/bookings` | Đặt sân |
| GET | `/bookings/my` | Lịch của tôi |
| GET | `/bookings/schedule/:courtId` | Lịch sân theo ngày |
| PATCH | `/bookings/:id/cancel` | Hủy booking |

## 👤 Tài khoản mặc định

Sau khi chạy project, đăng ký tài khoản mới. Để có quyền Admin, vào database và đổi cột `role` thành `admin`:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your_email@gmail.com';
```

## 📞 Liên hệ

- **Developer:** Nhâm Minh Huy
- **Email:** pressbrazing@gmail.com
- **GitHub:** huymingg