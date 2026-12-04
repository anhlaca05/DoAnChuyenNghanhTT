# Database SanNha

Database được tách riêng khỏi frontend và backend.

## File cài đặt duy nhất

File cần import khi tạo database mới:

```text
Database/san_vui_full.sql
```

File này đã gộp toàn bộ:

1. Khởi tạo database `san_vui` và cấu hình `utf8mb4`.
2. Tài khoản và ba vai trò `customer`, `manager`, `admin`.
3. Danh sách sân và trạng thái hoạt động.
4. Khách hàng, khung giờ và bảng giá.
5. Đơn đặt sân, giữ chỗ và chống trùng lịch.
6. Bảo trì sân và phê duyệt lịch bảo trì.
7. Thanh toán tiền cọc, thanh toán còn lại và hoàn tiền.
8. Đánh giá, phản hồi, thông báo và email chờ gửi.
9. Dữ liệu mẫu để frontend hiển thị ngay sau khi import.

## Cách import

Trong MySQL hoặc MariaDB, chạy toàn bộ file `san_vui_full.sql` một lần. Không cần chạy thêm migration khi tạo database local mới.

Ví dụ bằng command line:

```bash
mysql -u root -p < Database/san_vui_full.sql
```

## Tài khoản mẫu

```text
Khách hàng:        user1@sanvui.vn / User123@
Nhân viên quản lý: manager@sanvui.vn / User123@
Quản trị viên:     admin@sanvui.vn / Admin123@
```

## Quy tắc chính

- Một sân, ngày và khung giờ chỉ có một đơn còn hiệu lực.
- Đơn mới giữ chỗ tối đa 15 phút để thanh toán cọc.
- Giá và tiền cọc được lưu cố định trong đơn tại thời điểm tạo.
- Tỷ lệ cọc nằm trong `system_settings.deposit_rate`.
- Chỉ đơn hoàn thành của đúng khách hàng mới được đánh giá.
- Mỗi đơn chỉ được đánh giá một lần.

## Database cũ

Thư mục `migrations/` chỉ giữ lại các script nâng cấp cho database cũ. Khi cài local mới, chỉ dùng `san_vui_full.sql`.
