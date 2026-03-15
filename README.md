# Pharmaceutical Attendance Management System (Pharma Attendance)

Hệ thống quản lý điểm danh và đăng ký ca làm việc chuyên dụng cho nhà máy dược phẩm. Hệ thống được thiết kế với sự chú trọng vào độ chính xác cao, tính minh bạch và trải nghiệm người dùng tối ưu.

## 🚀 Tính năng chính
- **Dashboard Tổng quan:** Theo dõi trạng thái đăng ký, phê duyệt và điểm danh của toàn bộ nhà máy hoặc theo từng nhóm Quản ca.
- **Đăng ký ca:** Nhân viên đăng ký ca tuần mới theo chuẩn ISO Week (Thứ 2 đầu tuần).
- **Phê duyệt ca:** Hệ thống phê duyệt phân cấp, quản lý định mức (quota) cho từng khâu sản xuất.
- **Điểm danh thời gian thực:** Quản ca thực hiện check-in/check-out cho nhân viên trực tiếp trên hệ thống.
- **Mời nhân viên qua Email:** Quy trình bảo mật, nhân viên tự thiết lập mật khẩu lần đầu.

## 🛠 Công nghệ sử dụng

### Backend
- **Node.js & Express:** Core engine.
- **PostgreSQL:** Lưu trữ dữ liệu quan hệ.
- **Knex.js:** Query builder & Migrations.
- **Bcryptjs & JWT:** Bảo mật mật khẩu và xác thực người dùng.
- **Nodemailer:** Hệ thống gửi email lời mời.
- **Jest & Supertest:** Hạ tầng kiểm thử tự động (Automation Testing).

### Frontend
- **React.js & Vite:** Core framework & Build tool.
- **Ant Design (AntD):** UI/UX System.
- **Zustand:** Web-state management.
- **Axios:** API Client communication.

## 📦 Cấu trúc dự án
```text
/pharma-attendance
├── backend/          # Node.js API Service
│   ├── src/          # Source code (modules, services, routes)
│   ├── tests/        # Integration/Unit Tests
│   └── knexfile.js   # Database configuration
├── frontend/         # React SPA
│   ├── src/          # Components, Pages, Stores
│   └── vite.config.js# Vite configuration
└── docker-compose.yml# Containerization config
```

## 🔨 Cài đặt phát triển

### 1. Yêu cầu hệ thống
- Node.js v18+
- PostgreSQL v14+

### 2. Cấu hình Backend
```bash
cd backend
npm install
# Tạo file .env dựa trên .env.example
npx knex migrate:latest
npx knex seed:run
npm start
```

### 3. Cài đặt Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🧪 Kiểm thử (Testing)
Chúng tôi duy trì bộ test suite tự động cho các luồng nghiệp vụ quan trọng nhất.
```bash
cd backend
npm test tests/integration.test.js
```

---
*Phát triển bởi Đội ngũ kỹ thuật Pharma Attendance.*
