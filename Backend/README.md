# Máy chủ Java - Sân Vui

```text
may-chu/
├── pom.xml                         # Dependencies và lệnh build Maven
├── .env                            # Cấu hình local: port, MySQL, tài khoản mẫu
├── src/main/resources/
│   └── application.properties      # Cấu hình Spring Boot
└── src/main/java/vn/sanvui/api/
    ├── SanVuiApplication.java      # Điểm khởi động ứng dụng
    ├── config/                     # Cấu hình Spring, CORS
    ├── security/                   # Token phiên và mã hóa mật khẩu
    ├── controller/                 # REST API endpoints
    │   ├── TimSanController.java
    │   ├── DatSanController.java
    │   ├── LichDatController.java
    │   ├── ThanhToanController.java
    │   ├── DanhGiaController.java
    │   ├── TaiKhoanController.java
    │   └── QuanLySanController.java
    ├── service/                    # Kiểm tra quyền, map dữ liệu, scheduler
    ├── repository/                 # Điểm mở rộng truy cập dữ liệu
    └── model/entity/dto/           # Điểm mở rộng mô hình và DTO
```

Các controller chỉ nhận request và trả response; kiểm tra quyền/nghiệp vụ dùng chung nằm ở `service/FeatureSupport`, còn truy vấn dùng `JdbcTemplate` tới MySQL. Giao diện không gọi cơ sở dữ liệu trực tiếp.

Chạy ứng dụng bằng class `vn.sanvui.api.SanVuiApplication`.

## Cài database và chạy local

1. Import duy nhất `Database/san_vui_full.sql` vào MySQL/MariaDB.
2. Sao chép `.env.example` thành `.env`, điền `DB_PASSWORD` và giữ `SESSION_SECRET` dài tối thiểu 32 ký tự.
3. Chạy `run-backend.cmd` tại thư mục `backend`.

`run-backend.cmd` sẽ build JAR mới rồi chạy bằng `java -jar`. Cách này tránh lỗi
`ClassNotFoundException: vn.sanvui.api.SanVuiApplication` do Maven truyền sai
classpath khi thư mục dự án có ký tự tiếng Việt. Nếu chạy thủ công, dùng:

```bat
set JAVA_TOOL_OPTIONS=
mvn -DskipTests package
java -jar target\san-vui-api-1.0.0.jar
```

`Database/migrations/` chỉ dùng khi nâng cấp database cũ; không cần chạy khi cài local mới.

Local mặc định lưu mã/email khôi phục vào `password_reset_tokens` và `email_outbox`; response của endpoint forgot-password chỉ hiện `demoCode` khi `APP_ENV=local`. Khi có SMTP, đặt `MAIL_ENABLED=true` và điền các biến `MAIL_*`.

## API nghiệp vụ chính

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`.
- `GET /api/courts?category=&area=&date=&time=` và `GET /api/courts/{id}/availability?date=YYYY-MM-DD`.
- `POST /api/bookings`, `PATCH /api/bookings/{id}` với `pay`, `payRemaining`, `cancel`, và `PATCH /api/bookings/{id}/reschedule`.
- `GET /api/manager/reports`, `POST /api/manager/maintenance/{id}/resolve` cho báo cáo và xử lý đơn bị ảnh hưởng bởi bảo trì.
- `GET /api/notifications`, `PATCH /api/notifications/read-all` để đọc thông báo tài khoản.

Ba vai trò được dùng thống nhất: `customer` (khách hàng), `manager` (nhân viên quản lý sân), `admin` (quản trị viên).
