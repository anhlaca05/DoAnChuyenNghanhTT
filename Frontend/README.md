# Thống Nhất Sport Hub - React frontend

Frontend được triển khai bằng React và Vite, kết nối API Spring Boot tại `http://localhost:3001/api` (có thể đổi bằng `VITE_API_URL`).

- Xác thực và phân quyền người dùng.
- Tra cứu sân, lịch trống và giá thuê.
- Đặt sân và tạo đơn.
- Quản lý đơn, hủy và hoàn thành đơn.
- Thanh toán, tiền cọc và đối soát.
- Quản lý sân, bảng giá và bảo trì.
- Báo cáo doanh thu, lượt đặt và tỷ lệ lấp đầy.
- Đánh giá và phản hồi.

## Chạy dự án

    cd frontend
    npm install
    npm run dev

Build production:

    npm run build

## Cấu trúc chính

    frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx                 # entry re-export
    │   ├── ung-dung/UngDung.jsx    # app shell, routing and shared state
    │   ├── dung-chung/api.js       # API client, session and normalizers
    │   ├── dung-chung/du-lieu.js   # fallback data and formatters
    │   └── tinh-nang/              # màn hình theo từng nghiệp vụ
    └── css/
        └── styles.css

Entry hiện tại của website là `src/main.jsx`. Khi backend chưa chạy, màn hình đăng nhập vẫn mở; các chức năng dữ liệu cần backend và MySQL đang hoạt động.
