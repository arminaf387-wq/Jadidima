<?php
/**
 * تنظیمات اتصال به دیتابیس MySQL/MariaDB روی هاست cPanel.
 * این فایل فقط تنظیمات را برمی‌گرداند و اتصال واقعی در bootstrap.php
 * ساخته می‌شود.
 *
 * نکته‌ی امنیتی: در دیپلوی واقعی بهتر است این فایل خارج از public_html
 * یا حداقل با دسترسی محدود (چه از طریق .htaccess و چه از طریق دسترسی فایل)
 * نگه‌داری شود تا از افشای اطلاعات دیتابیس جلوگیری شود.
 */

return [
    'driver'   => 'mysql',
    'host'     => 'localhost',
    'port'     => 3306,
    'dbname'   => 'aiveir_DeadbugDraft',
    'username' => 'aiveir_draftbobolFG28',
    'password' => 'AmirGRkoonie45',
    'charset'  => 'utf8mb4',
];
