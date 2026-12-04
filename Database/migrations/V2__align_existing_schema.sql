-- Chay file nay mot lan tren database san_vui da tao bang schema cu.
-- Cơ sở dữ liệu mới thì dùng co-so-du-lieu/database.sql, không cần chạy migration này.
USE `san_vui`;

ALTER TABLE `accounts`
  ADD COLUMN `username` VARCHAR(60) NULL AFTER `id`;

UPDATE `accounts`
SET `username` = LEFT(SUBSTRING_INDEX(`email`, '@', 1), 60)
WHERE `username` IS NULL OR `username` = '';

ALTER TABLE `accounts`
  MODIFY COLUMN `username` VARCHAR(60) NOT NULL,
  ADD UNIQUE KEY `uq_accounts_username` (`username`),
  ADD COLUMN `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' AFTER `role`;

ALTER TABLE `bookings`
  ADD COLUMN `deposit_amount` INT UNSIGNED NOT NULL DEFAULT 0 AFTER `price`;

ALTER TABLE `courts`
  ADD COLUMN `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE';

ALTER TABLE `reviews`
  ADD COLUMN `reply_text` TEXT NULL AFTER `comment`,
  ADD COLUMN `replied_by` VARCHAR(254) NULL AFTER `reply_text`,
  ADD COLUMN `replied_at` TIMESTAMP NULL AFTER `replied_by`;

CREATE TABLE IF NOT EXISTS `system_settings` (
  `setting_key` VARCHAR(80) NOT NULL,
  `setting_value` VARCHAR(255) NOT NULL,
  `updated_by` VARCHAR(254) NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `system_settings` (`setting_key`, `setting_value`)
VALUES ('deposit_rate', '30')
ON DUPLICATE KEY UPDATE `setting_key` = VALUES(`setting_key`);
  
