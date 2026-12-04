-- Migration cho database da tao tu phien ban cu.
-- Chay sau V2 tren database san_vui.
USE `san_vui`;

-- Chuan hoa he thong ve dung ba vai tro nghiep vu.
UPDATE `accounts` SET `role`='manager' WHERE `role`='staff';
UPDATE `accounts` SET `role`='customer' WHERE `role`='user';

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

-- Bo sung index neu schema cu chua co. Neu index da ton tai, bo qua hai lenh nay.
-- ALTER TABLE bookings ADD KEY idx_bookings_date_status (booking_date, status);
-- ALTER TABLE payments ADD KEY idx_payments_status_type (status, payment_type, created_at);
