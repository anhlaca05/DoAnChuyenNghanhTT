-- SẢNH NHÀ - DATABASE INSTALLER ĐẦY ĐỦ
-- Import duy nhất file này khi cài mới local.
-- File chứa toàn bộ schema cuối cùng cho môi trường local.
-- Chỉ cần import duy nhất file này.

-- ============================================================
-- PHẦN 1 - KHỞI TẠO DATABASE VÀ CẤU HÌNH MYSQL
-- ============================================================
-- Tao database neu chua ton tai.
-- CHARACTER SET utf8mb4 ho tro tieng Viet va ky tu Unicode.
SET NAMES utf8mb4;
SET SQL_MODE = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

CREATE DATABASE IF NOT EXISTS `san_vui`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Chon database san_vui de cac lenh CREATE TABLE ben duoi ap dung vao day.
USE `san_vui`;

-- ============================================================
-- PHẦN 2 - TÀI KHOẢN, VAI TRÒ VÀ SÂN THỂ THAO
-- ============================================================
-- Tao bang tai khoan: chi ho tro customer, manager va admin.
CREATE TABLE IF NOT EXISTS `accounts` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, -- Ma so tu tang cua tai khoan.
  `username` VARCHAR(60) NOT NULL, -- Ten dang nhap duy nhat.
  `email` VARCHAR(254) NOT NULL, -- Email lien he; moi email chi duoc dung mot lan.
  `name` VARCHAR(120) NOT NULL, -- Ten hien thi tren ho so.
  `password_hash` VARCHAR(255) NOT NULL, -- Mat khau da bam bcrypt, khong luu mat khau goc.
  `phone` VARCHAR(30) NULL, -- So dien thoai, co the de trong.
  `role` VARCHAR(20) NOT NULL DEFAULT 'customer', -- customer, manager hoac admin.
  `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE hoac LOCKED.
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, -- Thoi diem tao tai khoan.
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, -- Tu cap nhat khi sua tai khoan.
  PRIMARY KEY (`id`), -- Khoa chinh, dinh danh duy nhat cho moi tai khoan.
  UNIQUE KEY `uq_accounts_username` (`username`), -- Chan trung ten dang nhap.
  UNIQUE KEY `uq_accounts_email` (`email`), -- Chan tao hai tai khoan cung email.
  KEY `idx_accounts_role` (`role`), -- Tang toc loc tai khoan theo vai tro.
  KEY `idx_accounts_created_at` (`created_at`), -- Sap xep tai khoan moi cho trang quan tri.
  CONSTRAINT `chk_accounts_role` CHECK (`role` IN ('customer','manager','admin'))
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- Them tai khoan mau cho ca bon vai tro.
-- password_hash la bcrypt hash tuong ung voi mat khau trong README.md.
INSERT INTO `accounts` (`username`, `email`, `name`, `phone`, `password_hash`, `role`, `status`)
VALUES
  ('admin', 'admin@sanvui.vn', 'Quản trị viên', '0900000001', '$2b$12$CroIuHMZ7VIE76R7yCopPeZmVImN/FDHlhtS7EZU0nr9mE2/CXmAq', 'admin', 'ACTIVE'),
  ('user1', 'user1@sanvui.vn', 'User1', '0900000002', '$2b$12$CNyyg9oVbReoDQhXYU6m/uB6ohj8Y6utlQpZrV9kST88gQz3rwmC2', 'customer', 'ACTIVE'),
  ('manager01', 'manager@sanvui.vn', 'Nhân viên quản lý sân', '0900000003', '$2b$12$CNyyg9oVbReoDQhXYU6m/uB6ohj8Y6utlQpZrV9kST88gQz3rwmC2', 'manager', 'ACTIVE')
-- Neu email da ton tai thi cap nhat ten, mat khau bam va vai tro, khong tao dong trung.
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `username` = VALUES(`username`),
  `phone` = VALUES(`phone`),
  `password_hash` = VALUES(`password_hash`),
  `role` = VALUES(`role`),
  `status` = VALUES(`status`);

-- ============================================================
-- PHẦN 3 - ĐẶT SÂN, KHÁCH HÀNG, KHUNG GIỜ VÀ BẢNG GIÁ
-- ============================================================
-- Tao bang san: luu thong tin san, loai mon, gia va cac khung gio co the dat.
CREATE TABLE IF NOT EXISTS `courts` (
  `id` VARCHAR(32) NOT NULL, -- Ma san do ung dung tao.
  `name` VARCHAR(180) NOT NULL, -- Ten san.
  `category` VARCHAR(60) NOT NULL, -- Mon the thao, vi du Bong da hoac Cau long.
  `address` VARCHAR(255) NOT NULL, -- Dia chi day du.
  `area` VARCHAR(100) NOT NULL, -- Khu vuc dung de tim kiem va loc san.
  `rating` DECIMAL(2,1) NOT NULL DEFAULT 0, -- Diem danh gia trung binh.
  `review_count` INT UNSIGNED NOT NULL DEFAULT 0, -- So luot danh gia.
  `price` INT UNSIGNED NOT NULL, -- Gia thue theo don vi ben duoi.
  `unit` VARCHAR(20) NOT NULL DEFAULT 'giờ', -- Don vi tinh gia, mac dinh theo gio.
  `slots` JSON NOT NULL, -- Danh sach khung gio san co the dat, luu dang JSON.
  `badge` VARCHAR(80) NOT NULL DEFAULT '', -- Nhan gioi thieu, co the de trong.
  `initials` VARCHAR(10) NOT NULL, -- Chu viet tat hien tren the san.
  `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE hoac INACTIVE.
  `image_url` VARCHAR(500) NULL, -- Duong dan anh san; co the la URL hoac duong dan asset.
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, -- Tu cap nhat khi sua thong tin san.
  PRIMARY KEY (`id`), -- Khoa chinh cua bang san.
  KEY `idx_courts_category_area` (`category`, `area`) -- Ho tro tim san theo mon va khu vuc.
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

INSERT INTO `courts` (`id`, `name`, `category`, `address`, `area`, `rating`, `review_count`, `price`, `unit`, `slots`, `badge`, `initials`, `image_url`)
VALUES
  ('sv01', 'Sân bóng đá Thành Công', 'Bóng đá', '12 Nguyễn Văn Bảo, Gò Vấp, TP. Hồ Chí Minh', 'Gò Vấp', 4.8, 126, 350000, 'giờ', '["06:00","07:30","09:00","16:00","17:30","19:00","20:30"]', 'Được yêu thích', 'TC', 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=900&q=85'),
  ('sv02', 'Cụm sân cầu lông Phú Nhuận', 'Cầu lông', '85 Hồ Văn Huê, Phú Nhuận, TP. Hồ Chí Minh', 'Phú Nhuận', 4.9, 89, 120000, 'giờ', '["06:00","08:00","10:00","15:00","17:00","19:00","21:00"]', 'Còn giờ tối', 'PN', 'https://images.unsplash.com/photo-1718452739586-5b467f1f109b?auto=format&fit=crop&w=1200&q=85'),
  ('sv03', 'Tennis Riverside', 'Tennis', '2 Nguyễn Hữu Cảnh, Bình Thạnh, TP. Hồ Chí Minh', 'Bình Thạnh', 4.7, 54, 280000, 'giờ', '["07:00","08:30","10:00","14:00","16:00","18:00","20:00"]', '', 'RV', 'https://images.unsplash.com/photo-1730323490333-e232e206b42e?auto=format&fit=crop&w=1200&q=85'),
  ('sv04', 'Sân bóng rổ The Yard', 'Bóng rổ', '28 Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh', 'Thủ Đức', 4.6, 42, 200000, 'giờ', '["06:30","08:00","09:30","15:00","16:30","18:00","19:30"]', 'Sân mới', 'TY', 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=85'),
  ('sv05', 'Sân bóng đá Mini Star', 'Bóng đá', '180 Lê Văn Việt, TP. Thủ Đức, TP. Hồ Chí Minh', 'Thủ Đức', 4.5, 37, 300000, 'giờ', '["06:00","07:30","09:00","15:00","17:00","18:30","20:00"]', '', 'MS', 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=900&q=85'),
  ('sv06', 'Cầu lông Bình Thạnh', 'Cầu lông', '45 Điện Biên Phủ, Bình Thạnh, TP. Hồ Chí Minh', 'Bình Thạnh', 4.8, 72, 100000, 'giờ', '["06:00","07:30","09:00","14:00","16:00","18:00","20:00"]', '', 'BT', 'https://images.unsplash.com/photo-1613918431703-aa50889e3be7?auto=format&fit=crop&w=900&q=85'),
  ('sv07', 'Sân bóng chuyền Phú Thọ', 'Bóng chuyền', '219 Lý Thường Kiệt, Quận 11, TP. Hồ Chí Minh', 'Quận 11', 4.7, 48, 180000, 'giờ', '["06:00","08:00","10:00","15:00","17:00","19:00"]', 'Sân mới', 'BC', 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=900&q=85'),
  ('sv08', 'Pickleball Central', 'Pickleball', '18 Nguyễn Gia Trí, Bình Thạnh, TP. Hồ Chí Minh', 'Bình Thạnh', 4.8, 31, 160000, 'giờ', '["07:00","09:00","11:00","16:00","18:00","20:00"]', 'Đang nổi bật', 'PB', 'https://images.unsplash.com/photo-1737231805495-6795bb94781b?auto=format&fit=crop&w=1200&q=85')
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`), `category` = VALUES(`category`), `address` = VALUES(`address`), `area` = VALUES(`area`),
  `price` = VALUES(`price`), `image_url` = VALUES(`image_url`), `slots` = VALUES(`slots`), `badge` = VALUES(`badge`), `initials` = VALUES(`initials`), `updated_at` = CURRENT_TIMESTAMP;

-- Tao bang dat san: moi dong la mot lich dat cua mot tai khoan.
CREATE TABLE IF NOT EXISTS `bookings` (
  `id` VARCHAR(32) NOT NULL, -- Ma lich dat.
  `customer_email` VARCHAR(254) NOT NULL, -- Email tai khoan dat san.
  `customer_name` VARCHAR(120) NOT NULL, -- Ten khach tai thoi diem dat.
  `court_id` VARCHAR(32) NOT NULL, -- Ma san duoc dat.
  `court_name` VARCHAR(180) NOT NULL, -- Ten san duoc luu cung lich dat.
  `address` VARCHAR(255) NOT NULL, -- Dia chi san tai thoi diem dat.
  `booking_date` DATE NOT NULL, -- Ngay choi.
  `time_slot` VARCHAR(5) NOT NULL, -- Gio bat dau, dinh dang HH:MM.
  `price` INT UNSIGNED NOT NULL, -- Gia duoc chot tai thoi diem dat.
  `deposit_amount` INT UNSIGNED NOT NULL DEFAULT 0, -- Tien coc duoc chot tai thoi diem tao don.
  `status` VARCHAR(30) NOT NULL DEFAULT 'Chờ cọc', -- Trang thai lich dat.
  `payment` VARCHAR(30) NOT NULL DEFAULT 'Chưa thanh toán', -- Trang thai thanh toan.
  -- Gia tri 1 danh dau lich dang chiem khung gio; lich da huy nhan NULL de co the dat lai.
  `active_slot` TINYINT GENERATED ALWAYS AS (CASE WHEN `status` IN ('Đã hủy','Từ chối','Hết hạn') THEN NULL ELSE 1 END) STORED,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, -- Thoi diem tao lich.
  PRIMARY KEY (`id`), -- Khoa chinh cua lich dat.
  UNIQUE KEY `uq_bookings_active_slot` (`court_id`, `booking_date`, `time_slot`, `active_slot`), -- Chan dat trung san/ngay/gio khi lich chua huy.
  KEY `idx_bookings_customer` (`customer_email`, `created_at`), -- Tang toc tim lich theo tai khoan va thoi gian.
  KEY `idx_bookings_date_status` (`booking_date`, `status`),
  -- Rang buoc lien ket lich dat voi tai khoan; xoa tai khoan thi xoa lich cua tai khoan do.
  CONSTRAINT `fk_bookings_account` FOREIGN KEY (`customer_email`) REFERENCES `accounts` (`email`) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- PHẦN 4 - BẢO TRÌ, THANH TOÁN VÀ ĐÁNH GIÁ
-- ============================================================
-- KHACHHANG: thong tin nghiep vu bo sung cho tai khoan khach hang.
CREATE TABLE IF NOT EXISTS `customers` (
  `account_email` VARCHAR(254) NOT NULL,
  `full_name` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`account_email`),
  CONSTRAINT `fk_customers_account` FOREIGN KEY (`account_email`) REFERENCES `accounts` (`email`) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- KHUNGGIO: danh muc khung gio cho thue.
CREATE TABLE IF NOT EXISTS `time_slots` (
  `id` VARCHAR(32) NOT NULL,
  `start_time` TIME NOT NULL,
  `end_time` TIME NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_time_slots_range` (`start_time`, `end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- BANGGIA: gia theo san, loai ngay va khung gio.
CREATE TABLE IF NOT EXISTS `pricing` (
  `id` VARCHAR(32) NOT NULL,
  `court_id` VARCHAR(32) NOT NULL,
  `time_slot_id` VARCHAR(32) NOT NULL,
  `day_type` VARCHAR(30) NOT NULL,
  `price` INT UNSIGNED NOT NULL,
  `effective_from` DATE NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pricing_lookup` (`court_id`, `time_slot_id`, `effective_from`, `status`),
  CONSTRAINT `fk_pricing_court` FOREIGN KEY (`court_id`) REFERENCES `courts` (`id`),
  CONSTRAINT `fk_pricing_slot` FOREIGN KEY (`time_slot_id`) REFERENCES `time_slots` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- BAOTRI: lich bao tri va trang thai phe duyet.
CREATE TABLE IF NOT EXISTS `maintenance` (
  `id` VARCHAR(32) NOT NULL,
  `court_id` VARCHAR(32) NOT NULL,
  `start_at` DATETIME NOT NULL,
  `end_at` DATETIME NOT NULL,
  `reason` VARCHAR(500) NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  `created_by` VARCHAR(254) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_maintenance_court_time` (`court_id`, `start_at`, `end_at`, `status`),
  CONSTRAINT `fk_maintenance_court` FOREIGN KEY (`court_id`) REFERENCES `courts` (`id`),
  CONSTRAINT `fk_maintenance_account` FOREIGN KEY (`created_by`) REFERENCES `accounts` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- THANHTOAN: giao dich coc, thanh toan con lai va hoan tien.
CREATE TABLE IF NOT EXISTS `payments` (
  `id` VARCHAR(32) NOT NULL,
  `booking_id` VARCHAR(32) NOT NULL,
  `amount` INT UNSIGNED NOT NULL,
  `payment_type` VARCHAR(20) NOT NULL,
  `transaction_code` VARCHAR(120) NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_payments_booking` (`booking_id`, `created_at`),
  KEY `idx_payments_status_type` (`status`, `payment_type`, `created_at`),
  CONSTRAINT `chk_payments_type` CHECK (`payment_type` IN ('DEPOSIT','REMAINING','REFUND')),
  CONSTRAINT `chk_payments_status` CHECK (`status` IN ('PENDING','SUCCESS','RECONCILED','FAILED')),
  CONSTRAINT `fk_payments_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tao bang danh gia: luu nhan xet cua tai khoan ve mot san.
CREATE TABLE IF NOT EXISTS `reviews` (
  `id` VARCHAR(32) NOT NULL, -- Ma danh gia.
  `booking_id` VARCHAR(32) NOT NULL, -- Moi danh gia gan voi mot don hoan thanh.
  `account_email` VARCHAR(254) NOT NULL, -- Email tai khoan viet danh gia.
  `author_name` VARCHAR(120) NOT NULL, -- Ten nguoi viet danh gia.
  `court_name` VARCHAR(180) NOT NULL, -- Ten san duoc danh gia.
  `rating` TINYINT UNSIGNED NOT NULL, -- So sao tu 1 den 5.
  `comment` TEXT NOT NULL, -- Noi dung nhan xet.
  `reply_text` TEXT NULL, -- Phan hoi cua nhan vien.
  `replied_by` VARCHAR(254) NULL,
  `replied_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, -- Thoi diem gui danh gia.
  PRIMARY KEY (`id`), -- Khoa chinh cua danh gia.
  UNIQUE KEY `uq_reviews_booking` (`booking_id`), -- Moi don chi duoc danh gia mot lan.
  KEY `idx_reviews_created_at` (`created_at`), -- Tang toc sap xep danh gia moi nhat.
  KEY `idx_reviews_account` (`account_email`), -- Tang toc tim danh gia theo tai khoan.
  KEY `idx_reviews_court_name` (`court_name`), -- Tang toc loc danh gia theo san.
  -- Rang buoc lien ket danh gia voi tai khoan; xoa tai khoan thi xoa danh gia do.
  CONSTRAINT `fk_reviews_account` FOREIGN KEY (`account_email`) REFERENCES `accounts` (`email`) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_reviews_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `chk_reviews_rating` CHECK (`rating` BETWEEN 1 AND 5) -- Chi chap nhan diem tu 1 den 5 sao.
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- SYSTEM_SETTINGS: cau hinh nghiep vu do ban quan ly dieu chinh.
CREATE TABLE IF NOT EXISTS `system_settings` (
  `setting_key` VARCHAR(80) NOT NULL,
  `setting_value` VARCHAR(255) NOT NULL,
  `updated_by` VARCHAR(254) NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`),
  CONSTRAINT `fk_settings_account` FOREIGN KEY (`updated_by`) REFERENCES `accounts` (`email`) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `system_settings` (`setting_key`, `setting_value`)
VALUES ('deposit_rate', '30')
ON DUPLICATE KEY UPDATE `setting_key` = VALUES(`setting_key`);

-- ============================================================
-- PHẦN 5 - KHÔI PHỤC MẬT KHẨU, THÔNG BÁO VÀ EMAIL
-- ============================================================
-- Ma khoi phuc mat khau: ma duoc bam, chi dung mot lan va het han sau 15 phut.
CREATE TABLE IF NOT EXISTS `password_reset_tokens` (
  `id` VARCHAR(32) NOT NULL,
  `email` VARCHAR(254) NOT NULL,
  `code_hash` VARCHAR(255) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `used_at` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_password_reset_email` (`email`, `expires_at`, `used_at`),
  CONSTRAINT `fk_password_reset_account` FOREIGN KEY (`email`) REFERENCES `accounts` (`email`) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Thong bao trong ung dung cho khach hang, nhan vien va quan tri vien.
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` VARCHAR(32) NOT NULL,
  `recipient_email` VARCHAR(254) NOT NULL,
  `type` VARCHAR(40) NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `message` VARCHAR(1000) NOT NULL,
  `reference_type` VARCHAR(40) NULL,
  `reference_id` VARCHAR(32) NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `read_at` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notifications_recipient` (`recipient_email`, `is_read`, `created_at`),
  CONSTRAINT `fk_notifications_account` FOREIGN KEY (`recipient_email`) REFERENCES `accounts` (`email`) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Hang doi email: local co the xem email QUEUED, production co the bat SMTP de gui ngay.
CREATE TABLE IF NOT EXISTS `email_outbox` (
  `id` VARCHAR(32) NOT NULL,
  `recipient_email` VARCHAR(254) NOT NULL,
  `subject` VARCHAR(255) NOT NULL,
  `body` TEXT NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'QUEUED',
  `attempts` INT UNSIGNED NOT NULL DEFAULT 0,
  `last_error` VARCHAR(1000) NULL,
  `sent_at` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_email_outbox_status` (`status`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- PHẦN 6 - DỮ LIỆU MẪU CHO FRONTEND
-- Bao gồm tài khoản, sân, khung giờ, bảng giá, đơn đặt,
-- giao dịch, bảo trì, đánh giá và thông báo.
-- ============================================================
-- Du lieu mau cho local: khung gio, bang gia, don dat, giao dich, bao tri,
-- danh gia va thong bao de frontend co the hien thi day du ngay sau khi import.
INSERT INTO `customers` (`account_email`, `full_name`, `phone`)
VALUES ('user1@sanvui.vn', 'User1', '0900000002')
ON DUPLICATE KEY UPDATE `full_name`=VALUES(`full_name`), `phone`=VALUES(`phone`);

INSERT INTO `time_slots` (`id`, `start_time`, `end_time`, `status`) VALUES
  ('ts_0600', '06:00:00', '07:00:00', 'ACTIVE'),
  ('ts_0630', '06:30:00', '07:30:00', 'ACTIVE'),
  ('ts_0700', '07:00:00', '08:00:00', 'ACTIVE'),
  ('ts_0730', '07:30:00', '08:30:00', 'ACTIVE'),
  ('ts_0800', '08:00:00', '09:00:00', 'ACTIVE'),
  ('ts_0830', '08:30:00', '09:30:00', 'ACTIVE'),
  ('ts_0900', '09:00:00', '10:00:00', 'ACTIVE'),
  ('ts_0930', '09:30:00', '10:30:00', 'ACTIVE'),
  ('ts_1000', '10:00:00', '11:00:00', 'ACTIVE'),
  ('ts_1400', '14:00:00', '15:00:00', 'ACTIVE'),
  ('ts_1500', '15:00:00', '16:00:00', 'ACTIVE'),
  ('ts_1600', '16:00:00', '17:00:00', 'ACTIVE'),
  ('ts_1630', '16:30:00', '17:30:00', 'ACTIVE'),
  ('ts_1700', '17:00:00', '18:00:00', 'ACTIVE'),
  ('ts_1730', '17:30:00', '18:30:00', 'ACTIVE'),
  ('ts_1800', '18:00:00', '19:00:00', 'ACTIVE'),
  ('ts_1830', '18:30:00', '19:30:00', 'ACTIVE'),
  ('ts_1900', '19:00:00', '20:00:00', 'ACTIVE'),
  ('ts_1930', '19:30:00', '20:30:00', 'ACTIVE'),
  ('ts_2000', '20:00:00', '21:00:00', 'ACTIVE'),
  ('ts_2030', '20:30:00', '21:30:00', 'ACTIVE'),
  ('ts_2100', '21:00:00', '22:00:00', 'ACTIVE')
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

