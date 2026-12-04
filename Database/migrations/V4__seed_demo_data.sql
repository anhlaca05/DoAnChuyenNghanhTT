-- Du lieu demo cho database da ton tai.
-- Chay sau V2 va V3 neu khong cai moi bang san_vui_full.sql.
USE `san_vui`;

INSERT INTO `customers` (`account_email`, `full_name`, `phone`)
VALUES ('user1@sanvui.vn', 'User1', '0900000002')
ON DUPLICATE KEY UPDATE `full_name`=VALUES(`full_name`), `phone`=VALUES(`phone`);

INSERT INTO `time_slots` (`id`, `start_time`, `end_time`, `status`) VALUES
  ('ts_0600', '06:00:00', '07:00:00', 'ACTIVE'), ('ts_0630', '06:30:00', '07:30:00', 'ACTIVE'),
  ('ts_0700', '07:00:00', '08:00:00', 'ACTIVE'), ('ts_0730', '07:30:00', '08:30:00', 'ACTIVE'),
  ('ts_0800', '08:00:00', '09:00:00', 'ACTIVE'), ('ts_0830', '08:30:00', '09:30:00', 'ACTIVE'),
  ('ts_0900', '09:00:00', '10:00:00', 'ACTIVE'), ('ts_0930', '09:30:00', '10:30:00', 'ACTIVE'),
  ('ts_1000', '10:00:00', '11:00:00', 'ACTIVE'), ('ts_1400', '14:00:00', '15:00:00', 'ACTIVE'),
  ('ts_1500', '15:00:00', '16:00:00', 'ACTIVE'), ('ts_1600', '16:00:00', '17:00:00', 'ACTIVE'),
  ('ts_1630', '16:30:00', '17:30:00', 'ACTIVE'), ('ts_1700', '17:00:00', '18:00:00', 'ACTIVE'),
  ('ts_1730', '17:30:00', '18:30:00', 'ACTIVE'), ('ts_1800', '18:00:00', '19:00:00', 'ACTIVE'),
  ('ts_1830', '18:30:00', '19:30:00', 'ACTIVE'), ('ts_1900', '19:00:00', '20:00:00', 'ACTIVE'),
  ('ts_1930', '19:30:00', '20:30:00', 'ACTIVE'), ('ts_2000', '20:00:00', '21:00:00', 'ACTIVE'),
  ('ts_2030', '20:30:00', '21:30:00', 'ACTIVE'), ('ts_2100', '21:00:00', '22:00:00', 'ACTIVE')
ON DUPLICATE KEY UPDATE `end_time`=VALUES(`end_time`), `status`=VALUES(`status`);

INSERT INTO `pricing` (`id`, `court_id`, `time_slot_id`, `day_type`, `price`, `effective_from`, `status`) VALUES
  ('BG_DEMO_01', 'sv01', 'ts_1700', 'ALL', 350000, '2026-01-01', 'ACTIVE'),
  ('BG_DEMO_02', 'sv02', 'ts_1700', 'ALL', 120000, '2026-01-01', 'ACTIVE'),
  ('BG_DEMO_03', 'sv03', 'ts_1700', 'ALL', 280000, '2026-01-01', 'ACTIVE'),
  ('BG_DEMO_04', 'sv04', 'ts_1700', 'ALL', 200000, '2026-01-01', 'ACTIVE'),
  ('BG_DEMO_05', 'sv05', 'ts_1700', 'ALL', 300000, '2026-01-01', 'ACTIVE'),
  ('BG_DEMO_06', 'sv06', 'ts_1700', 'ALL', 100000, '2026-01-01', 'ACTIVE'),
  ('BG_DEMO_07', 'sv07', 'ts_1700', 'ALL', 180000, '2026-01-01', 'ACTIVE'),
  ('BG_DEMO_08', 'sv08', 'ts_1700', 'ALL', 160000, '2026-01-01', 'ACTIVE')
ON DUPLICATE KEY UPDATE `price`=VALUES(`price`), `effective_from`=VALUES(`effective_from`), `status`=VALUES(`status`);

INSERT INTO `maintenance` (`id`, `court_id`, `start_at`, `end_at`, `reason`, `status`, `created_by`) VALUES
  ('MT_DEMO_01', 'sv04', '2026-12-10 08:00:00', '2026-12-12 18:00:00', 'Bảo dưỡng mặt sân và thay lưới', 'APPROVED', 'manager@sanvui.vn'),
  ('MT_DEMO_02', 'sv02', '2026-12-15 08:00:00', '2026-12-15 12:00:00', 'Kiểm tra hệ thống đèn', 'PENDING', 'manager@sanvui.vn')
ON DUPLICATE KEY UPDATE `start_at`=VALUES(`start_at`), `end_at`=VALUES(`end_at`), `reason`=VALUES(`reason`), `status`=VALUES(`status`);

INSERT INTO `bookings` (`id`, `customer_email`, `customer_name`, `court_id`, `court_name`, `address`, `booking_date`, `time_slot`, `price`, `deposit_amount`, `status`, `payment`) VALUES
  ('BK_DEMO_001', 'user1@sanvui.vn', 'User1', 'sv01', 'Sân bóng đá Thành Công', '12 Nguyễn Văn Bảo, Gò Vấp, TP. Hồ Chí Minh', '2026-12-05', '17:30', 350000, 105000, 'Chờ cọc', 'Chưa thanh toán'),
  ('BK_DEMO_002', 'user1@sanvui.vn', 'User1', 'sv02', 'Cụm sân cầu lông Phú Nhuận', '85 Hồ Văn Huê, Phú Nhuận, TP. Hồ Chí Minh', '2026-12-06', '19:00', 120000, 36000, 'Chờ xác nhận', 'Đã cọc'),
  ('BK_DEMO_003', 'user1@sanvui.vn', 'User1', 'sv03', 'Tennis Riverside', '2 Nguyễn Hữu Cảnh, Bình Thạnh, TP. Hồ Chí Minh', '2026-11-30', '18:00', 280000, 84000, 'Hoàn thành', 'Đã thanh toán đủ'),
  ('BK_DEMO_004', 'user1@sanvui.vn', 'User1', 'sv04', 'Sân bóng rổ The Yard', '28 Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh', '2026-12-08', '18:00', 200000, 60000, 'Đã hủy', 'Đã hoàn cọc')
ON DUPLICATE KEY UPDATE `customer_name`=VALUES(`customer_name`), `status`=VALUES(`status`), `payment`=VALUES(`payment`);

INSERT IGNORE INTO `payments` (`id`, `booking_id`, `amount`, `payment_type`, `transaction_code`, `status`) VALUES
  ('PM_DEMO_001', 'BK_DEMO_002', 36000, 'DEPOSIT', 'DEMO-DEPOSIT-BK_DEMO_002', 'SUCCESS'),
  ('PM_DEMO_002', 'BK_DEMO_003', 84000, 'DEPOSIT', 'DEMO-DEPOSIT-BK_DEMO_003', 'RECONCILED'),
  ('PM_DEMO_003', 'BK_DEMO_003', 196000, 'REMAINING', 'DEMO-REMAINING-BK_DEMO_003', 'SUCCESS'),
  ('PM_DEMO_004', 'BK_DEMO_004', 60000, 'DEPOSIT', 'DEMO-DEPOSIT-BK_DEMO_004', 'SUCCESS'),
  ('RF_DEMO_001', 'BK_DEMO_004', 60000, 'REFUND', 'DEMO-REFUND-BK_DEMO_004', 'SUCCESS');

INSERT IGNORE INTO `reviews` (`id`, `booking_id`, `account_email`, `author_name`, `court_name`, `rating`, `comment`, `reply_text`, `replied_by`, `replied_at`) VALUES
  ('RV_DEMO_001', 'BK_DEMO_003', 'user1@sanvui.vn', 'User1', 'Tennis Riverside', 5, 'Mặt sân sạch, nhân viên hỗ trợ nhanh.', 'Cảm ơn bạn đã đánh giá. Hẹn gặp lại ở trận đấu tiếp theo!', 'manager@sanvui.vn', '2026-12-01 09:00:00');

INSERT IGNORE INTO `notifications` (`id`, `recipient_email`, `type`, `title`, `message`, `reference_type`, `reference_id`, `is_read`) VALUES
  ('NT_DEMO_001', 'user1@sanvui.vn', 'BOOKING', 'Đơn BK_DEMO_002 đang chờ xác nhận', 'Khoản đặt cọc đã được ghi nhận và đơn đang chờ nhân viên xác nhận.', 'BOOKING', 'BK_DEMO_002', 0),
  ('NT_DEMO_002', 'user1@sanvui.vn', 'PAYMENT', 'Thanh toán thành công', 'Giao dịch tiền cọc của BK_DEMO_002 đã thành công.', 'PAYMENT', 'PM_DEMO_001', 0),
  ('NT_DEMO_003', 'manager@sanvui.vn', 'MAINTENANCE', 'Có lịch bảo trì chờ duyệt', 'Đề xuất bảo trì MT_DEMO_02 đang chờ xem xét.', 'MAINTENANCE', 'MT_DEMO_02', 0),
  ('NT_DEMO_004', 'admin@sanvui.vn', 'SYSTEM', 'Dữ liệu demo đã sẵn sàng', 'Bạn có thể đăng nhập bằng ba tài khoản mẫu để kiểm tra toàn bộ giao diện.', NULL, NULL, 0);
