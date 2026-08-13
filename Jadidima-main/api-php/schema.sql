-- ---------------------------------------------------------------------
-- schema.sql — ساختار دیتابیس بک‌اند سیستم درفت Deadbug
-- ---------------------------------------------------------------------
-- دیتابیس: aiveir_DeadbugDraft (MySQL/MariaDB روی cPanel)
-- تمام timestamp ها با UTC ذخیره می‌شوند (نه تایم‌زون محلی سرور) تا باگ
-- محاسبه‌ی تایمر درفت (اختلاف turn_ends_at و "الان") هرگز رخ ندهد.
--
-- نکته: MySQL/MariaDB اجازه نمی‌دهند هر تابعی (مثل UTC_TIMESTAMP()) به‌عنوان
-- DEFAULT/ON UPDATE ستون DATETIME استفاده شود — فقط CURRENT_TIMESTAMP مجاز
-- است. به همین دلیل session با SET time_zone='+00:00' روی UTC تنظیم شده
-- تا CURRENT_TIMESTAMP هم مقدار UTC واقعی را ذخیره کند.
--
-- اجرا: این فایل را یک‌بار در phpMyAdmin (یا از طریق CLI mysql) روی
-- دیتابیس aiveir_DeadbugDraft اجرا کنید.
-- ---------------------------------------------------------------------

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- ---------------------------------------------------------------------
-- lobbies: هر ردیف یک لابی/اتاق درفت است.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `lobbies` (
    `id`             INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code`           VARCHAR(8)   NOT NULL,
    `phase`          ENUM('waiting', 'drafting', 'complete') NOT NULL DEFAULT 'waiting',
    `current_step`   SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    `turn_ends_at`   DATETIME NULL DEFAULT NULL,
    `host_client_id` VARCHAR(64) NOT NULL,
    `created_at`     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uniq_lobbies_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- participants: بازیکنان/کاپیتان‌ها/تماشاچیان داخل یک لابی.
-- client_id شناسه‌ی ناشناس تولیدشده در مرورگر کاربر است (بدون نیاز به لاگین).
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `participants` (
    `id`            INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `lobby_id`      INT UNSIGNED NOT NULL,
    `client_id`     VARCHAR(64)  NOT NULL,
    `display_name`  VARCHAR(40)  NOT NULL,
    `team`          ENUM('hidden-king', 'arch-mother') NULL DEFAULT NULL,
    `role`          ENUM('captain', 'player', 'spectator') NOT NULL DEFAULT 'player',
    `slot`          TINYINT UNSIGNED NULL DEFAULT NULL,
    `is_host`       TINYINT(1) NOT NULL DEFAULT 0,
    `is_ready`      TINYINT(1) NOT NULL DEFAULT 1,
    `joined_at`     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `last_seen_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uniq_participants_lobby_client` (`lobby_id`, `client_id`),
    CONSTRAINT `fk_participants_lobby`
        FOREIGN KEY (`lobby_id`) REFERENCES `lobbies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- draft_selections: تاریخچه‌ی کامل پیک/بن های انجام‌شده در یک لابی.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `draft_selections` (
    `id`                     INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `lobby_id`               INT UNSIGNED NOT NULL,
    `step_index`             SMALLINT UNSIGNED NOT NULL,
    `team`                   ENUM('hidden-king', 'arch-mother') NOT NULL,
    `action`                 ENUM('pick', 'ban') NOT NULL,
    `hero_id`                SMALLINT UNSIGNED NOT NULL,
    `participant_client_id`  VARCHAR(64) NULL DEFAULT NULL,
    `created_at`             DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uniq_selections_lobby_step` (`lobby_id`, `step_index`),
    CONSTRAINT `fk_selections_lobby`
        FOREIGN KEY (`lobby_id`) REFERENCES `lobbies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;-- ---------------------------------------------------------------------
-- schema.sql — ساختار دیتابیس بک‌اند سیستم درفت Deadbug
-- ---------------------------------------------------------------------
-- دیتابیس: aiveir_DeadbugDraft (MySQL/MariaDB روی cPanel)
-- تمام timestamp ها با UTC ذخیره می‌شوند (نه تایم‌زون محلی سرور) تا باگ
-- محاسبه‌ی تایمر درفت (اختلاف turn_ends_at و "الان") هرگز رخ ندهد.
--
-- نکته: MySQL/MariaDB اجازه نمی‌دهند هر تابعی (مثل UTC_TIMESTAMP()) به‌عنوان
-- DEFAULT/ON UPDATE ستون DATETIME استفاده شود — فقط CURRENT_TIMESTAMP مجاز
-- است. به همین دلیل session با SET time_zone='+00:00' روی UTC تنظیم شده
-- تا CURRENT_TIMESTAMP هم مقدار UTC واقعی را ذخیره کند.
--
-- اجرا: این فایل را یک‌بار در phpMyAdmin (یا از طریق CLI mysql) روی
-- دیتابیس aiveir_DeadbugDraft اجرا کنید.
-- ---------------------------------------------------------------------

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- ---------------------------------------------------------------------
-- lobbies: هر ردیف یک لابی/اتاق درفت است.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `lobbies` (
    `id`             INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code`           VARCHAR(8)   NOT NULL,
    `phase`          ENUM('waiting', 'drafting', 'complete') NOT NULL DEFAULT 'waiting',
    `current_step`   SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    `turn_ends_at`   DATETIME NULL DEFAULT NULL,
    `host_client_id` VARCHAR(64) NOT NULL,
    `created_at`     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uniq_lobbies_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- participants: بازیکنان/کاپیتان‌ها/تماشاچیان داخل یک لابی.
-- client_id شناسه‌ی ناشناس تولیدشده در مرورگر کاربر است (بدون نیاز به لاگین).
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `participants` (
    `id`            INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `lobby_id`      INT UNSIGNED NOT NULL,
    `client_id`     VARCHAR(64)  NOT NULL,
    `display_name`  VARCHAR(40)  NOT NULL,
    `team`          ENUM('hidden-king', 'arch-mother') NULL DEFAULT NULL,
    `role`          ENUM('captain', 'player', 'spectator') NOT NULL DEFAULT 'player',
    `slot`          TINYINT UNSIGNED NULL DEFAULT NULL,
    `is_host`       TINYINT(1) NOT NULL DEFAULT 0,
    `is_ready`      TINYINT(1) NOT NULL DEFAULT 1,
    `joined_at`     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `last_seen_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uniq_participants_lobby_client` (`lobby_id`, `client_id`),
    CONSTRAINT `fk_participants_lobby`
        FOREIGN KEY (`lobby_id`) REFERENCES `lobbies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- draft_selections: تاریخچه‌ی کامل پیک/بن های انجام‌شده در یک لابی.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `draft_selections` (
    `id`                     INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `lobby_id`               INT UNSIGNED NOT NULL,
    `step_index`             SMALLINT UNSIGNED NOT NULL,
    `team`                   ENUM('hidden-king', 'arch-mother') NOT NULL,
    `action`                 ENUM('pick', 'ban') NOT NULL,
    `hero_id`                SMALLINT UNSIGNED NOT NULL,
    `participant_client_id`  VARCHAR(64) NULL DEFAULT NULL,
    `created_at`             DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uniq_selections_lobby_step` (`lobby_id`, `step_index`),
    CONSTRAINT `fk_selections_lobby`
        FOREIGN KEY (`lobby_id`) REFERENCES `lobbies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;