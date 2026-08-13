<?php
/**
 * bootstrap.php
 * ---------------------------------------------------------------------
 * فایل مشترک تمام endpoint های بک‌اند PHP سیستم درفت Deadbug.
 * شامل: اتصال دیتابیس (PDO/MySQL)، هدرهای CORS، توابع کمکی مشترک، تنظیمات
 * درفت (باید دقیقاً با src/lib/draft-config.ts سمت فرانت‌اند یکی باشد) و
 * منطق مشترک محاسبه‌ی وضعیت لابی.
 *
 * ⚠️ نکته‌ی حیاتی درباره‌ی زمان (برای جلوگیری از باگ تایمر):
 * تمام timestamp های دیتابیس و تمام محاسبات زمانی این پروژه با UTC انجام
 * می‌شوند (نه با تایم‌زون سرور هاست که معمولاً Asia/Tehran یا مشابه است).
 * دلیل: اگر سرور PHP یک تایم‌زون محلی و کلاینت‌ها ساعت/تایم‌زون دیگری
 * داشته باشند، تایمر درفت (که بر پایه‌ی تفاضل turn_ends_at و "الان" است)
 * می‌تواند اشتباه محاسبه شود. با ثابت‌نگه‌داشتن همه‌چیز روی UTC (چه در PHP
 * با date_default_timezone_set('UTC') و چه در MySQL با UTC_TIMESTAMP())،
 * این باگ کاملاً حذف می‌شود.
 */

declare(strict_types=1);

date_default_timezone_set('UTC');

// ---------------------------------------------------------------------
// محافظت کلی خروجی: تضمین می‌کند این endpoint همیشه JSON معتبر برمی‌گرداند
// ---------------------------------------------------------------------
// باگ قبلی: اگر یک PHP Warning/Notice/Fatal Error رخ می‌داد (مثلاً به‌خاطر
// تنظیمات متفاوت PHP 8.2 روی هاست، یا یک خطای غیرمنتظره‌ی دیتابیس)، PHP
// به‌صورت پیش‌فرض متن HTML/plain آن خطا را مستقیماً در خروجی چاپ می‌کرد که
// قبل یا وسط JSON واقعی می‌نشست. نتیجه: پاسخ نه HTML خالص بود و نه JSON
// معتبر، و parseJsonSafe() سمت فرانت‌اند (api-client.ts) شکست می‌خورد و
// بی‌صدا catch می‌شد — یعنی از دید کاربر هیچ خطایی دیده نمی‌شد ولی در واقع
// هیچ اتصالی به سرور برقرار نشده بود (و کلاینت به‌اشتباه به حالت دموی محلی
// سقوط می‌کرد، دقیقاً همان چیزی که باعث می‌شد دو تب همدیگر را نبینند).
//
// راه‌حل: ۱) بافر کردن کل خروجی از همین ابتدا (ob_start) تا هر متن ناخواسته
// قبل از پاسخ نهایی چاپ نشود. ۲) تبدیل تمام notice/warning/deprecated به
// Exception واقعی (set_error_handler) تا توسط try/catch ها قابل مدیریت
// باشند. ۳) یک exception handler سراسری که هر خطای مدیریت‌نشده را به یک
// پاسخ JSON استاندارد {ok:false, error:...} تبدیل می‌کند. ۴) یک
// shutdown handler که حتی Fatal Error های مرگبار (که Exception handler به
// آن‌ها نمی‌رسد) را هم می‌گیرد و در صورتی که هنوز هیچ پاسخی ارسال نشده،
// یک JSON خطا چاپ می‌کند.
ob_start();

set_error_handler(static function (int $severity, string $message, string $file = '', int $line = 0): bool {
    if (!(error_reporting() & $severity)) {
        return false;
    }
    throw new ErrorException($message, 0, $severity, $file, $line);
});

set_exception_handler(static function (Throwable $e): void {
    if (ob_get_level() > 0) {
        ob_clean();
    }
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'ok'    => false,
        'error' => 'خطای غیرمنتظره‌ی سرور رخ داد.',
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
});

register_shutdown_function(static function (): void {
    $error = error_get_last();
    if ($error === null || !in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
        return;
    }
    if (ob_get_level() > 0) {
        ob_clean();
    }
    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode([
        'ok'    => false,
        'error' => 'خطای مرگبار سرور رخ داد.',
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
});

// ---------------------------------------------------------------------
// CORS
// ---------------------------------------------------------------------
// فرانت‌اند به‌صورت Static Export روی https://deadbug.ir/draft/ سرو می‌شود
// و این بک‌اند روی https://deadbug.ir/DeadbugDraft/ است. چون هر دو زیر
// همان دامنه‌ی deadbug.ir هستند (فقط پوشه‌های متفاوت)، درخواست‌های fetch
// از نظر مرورگر Same-Origin محسوب می‌شوند و نیازی به CORS خاصی نیست؛ اما
// برای اطمینان (مثلاً تست از localhost یا دامنه‌ی دیگر در حین توسعه) هدرهای
// CORS به‌صورت باز/امن تنظیم می‌شوند.
$allowedOrigin = $_SERVER['HTTP_ORIGIN'] ?? '*';
header("Access-Control-Allow-Origin: {$allowedOrigin}");
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=utf-8');
header('Vary: Origin');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ---------------------------------------------------------------------
// پیکربندی درفت — باید دقیقاً هم‌ارز src/lib/draft-config.ts باشد
// ---------------------------------------------------------------------
const STEP_SECONDS   = 35;
const TEAM_SIZE      = 6;
const BANS_PER_TEAM  = 2;
const TEAM_HK        = 'hidden-king';
const TEAM_AM        = 'arch-mother';

/**
 * توالی کامل درفت (بن‌ها سپس پیک‌های snake) — همان الگوی فرانت‌اند.
 * هر آیتم: [team, action]
 */
function draft_sequence(): array
{
    return [
        [TEAM_HK, 'ban'],
        [TEAM_AM, 'ban'],
        [TEAM_HK, 'ban'],
        [TEAM_AM, 'ban'],

        [TEAM_HK, 'pick'],
        [TEAM_AM, 'pick'],
        [TEAM_AM, 'pick'],
        [TEAM_HK, 'pick'],
        [TEAM_HK, 'pick'],
        [TEAM_AM, 'pick'],
        [TEAM_AM, 'pick'],
        [TEAM_HK, 'pick'],
        [TEAM_HK, 'pick'],
        [TEAM_AM, 'pick'],
        [TEAM_AM, 'pick'],
        [TEAM_HK, 'pick'],
    ];
}

function total_steps(): int
{
    return count(draft_sequence());
}

/**
 * استخر آیدی هیروهای رسمی ددلاک که در src/lib/heroes.ts فرانت‌اند تعریف
 * شده‌اند. فقط برای auto-pick سمت سرور در صورت اتمام تایمر یک نوبت استفاده
 * می‌شود (تا اگر هیچ کلاینتی به‌موقع درخواست نفرستد، درفت روی سرور هم گیر
 * نکند و خودش جلو برود).
 */
function hero_id_pool(): array
{
    return [1, 2, 3, 4, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 25, 27, 31, 35, 50, 52, 58, 60, 63, 64, 65, 66, 67, 69, 72, 76, 77, 79, 80, 81];
}

// ---------------------------------------------------------------------
// دیتابیس
// ---------------------------------------------------------------------
function get_pdo(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $config = require __DIR__ . '/db-config.php';
    $dsn = sprintf(
        '%s:host=%s;port=%d;dbname=%s;charset=%s',
        $config['driver'],
        $config['host'],
        $config['port'],
        $config['dbname'],
        $config['charset'],
    );

    try {
        $pdo = new PDO($dsn, $config['username'], $config['password'], [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
            // اطمینان از اینکه خودِ اتصال MySQL هم روی UTC باشد، صرف‌نظر از
            // تنظیمات تایم‌زون سرور هاست.
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET time_zone = '+00:00'",
        ]);
    } catch (PDOException $e) {
        fail('اتصال به دیتابیس برقرار نشد.', 500);
    }

    return $pdo;
}

// ---------------------------------------------------------------------
// ورودی/خروجی JSON
// ---------------------------------------------------------------------
function json_input(): array
{
    $raw = file_get_contents('php://input');
    $body = [];
    if ($raw !== false && $raw !== '') {
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) {
            $body = $decoded;
        }
    }
    // اجازه بده پارامترها از GET/POST هم بیایند (مثلاً get-lobby-state با GET).
    return array_merge($_GET, $_POST, $body);
}

function respond(array $data, int $status = 200): void
{
    if (ob_get_level() > 0) {
        // هر خروجی ناخواسته‌ی احتمالی (warning/notice چاپ‌شده و غیره) که تا
        // این لحظه در بافر جمع شده را دور بریز تا پاسخ همیشه فقط JSON خالص
        // باشد.
        ob_clean();
    }
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(string $message, int $status = 400): void
{
    respond(['ok' => false, 'error' => $message], $status);
}

function require_fields(array $input, array $fields): void
{
    foreach ($fields as $field) {
        if (!isset($input[$field]) || $input[$field] === '') {
            fail("فیلد الزامی وجود ندارد: {$field}", 422);
        }
    }
}

function now_utc(): string
{
    return gmdate('Y-m-d H:i:s');
}

function utc_plus_seconds(int $seconds): string
{
    return gmdate('Y-m-d H:i:s', time() + $seconds);
}

/** فاصله‌ی زمانی (ثانیه، هرگز منفی) بین یک timestamp ذخیره‌شده به UTC و الان. */
function seconds_until(?string $utcDateTime): int
{
    if ($utcDateTime === null) {
        return STEP_SECONDS;
    }
    $target = strtotime($utcDateTime . ' UTC');
    if ($target === false) {
        return STEP_SECONDS;
    }
    return max(0, $target - time());
}

// ---------------------------------------------------------------------
// کد لابی
// ---------------------------------------------------------------------
function generate_lobby_code(PDO $pdo): string
{
    $chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // بدون کاراکترهای گیج‌کننده (O,0,I,1)
    for ($attempt = 0; $attempt < 20; $attempt++) {
        $code = '';
        for ($i = 0; $i < 8; $i++) {
            $code .= $chars[random_int(0, strlen($chars) - 1)];
        }
        $stmt = $pdo->prepare('SELECT id FROM lobbies WHERE code = :code LIMIT 1');
        $stmt->execute(['code' => $code]);
        if (!$stmt->fetch()) {
            return $code;
        }
    }
    fail('ساخت کد لابی یکتا ممکن نشد، دوباره تلاش کنید.', 500);
}

function find_lobby_by_code(PDO $pdo, string $code): ?array
{
    $stmt = $pdo->prepare('SELECT * FROM lobbies WHERE code = :code LIMIT 1');
    $stmt->execute(['code' => strtoupper(trim($code))]);
    $lobby = $stmt->fetch();
    return $lobby ?: null;
}

function find_lobby_by_code_or_fail(PDO $pdo, string $code): array
{
    $lobby = find_lobby_by_code($pdo, $code);
    if (!$lobby) {
        fail('لابی با این کد پیدا نشد.', 404);
    }
    return $lobby;
}

function find_participant(PDO $pdo, int $lobbyId, string $clientId): ?array
{
    $stmt = $pdo->prepare('SELECT * FROM participants WHERE lobby_id = :lobby_id AND client_id = :client_id LIMIT 1');
    $stmt->execute(['lobby_id' => $lobbyId, 'client_id' => $clientId]);
    $row = $stmt->fetch();
    return $row ?: null;
}

function get_participants(PDO $pdo, int $lobbyId): array
{
    $stmt = $pdo->prepare('SELECT * FROM participants WHERE lobby_id = :lobby_id ORDER BY joined_at ASC, id ASC');
    $stmt->execute(['lobby_id' => $lobbyId]);
    return $stmt->fetchAll();
}

function get_selections(PDO $pdo, int $lobbyId): array
{
    $stmt = $pdo->prepare('SELECT * FROM draft_selections WHERE lobby_id = :lobby_id ORDER BY step_index ASC');
    $stmt->execute(['lobby_id' => $lobbyId]);
    return $stmt->fetchAll();
}

/**
 * اگر تایمر نوبت فعلی تمام شده باشد، به‌صورت خودکار (auto-pick تصادفی از
 * بین هیروهای استفاده‌نشده) نوبت را می‌بندد و جلو می‌رود. این تابع در ابتدای
 * get-lobby-state و pick-ban صدا زده می‌شود تا حتی اگر هیچ کلاینتی به‌موقع
 * درخواست نفرستد، درفت روی سرور گیر نکند (منبع حقیقت زمان همیشه سرور است).
 */
function advance_if_expired(PDO $pdo, array $lobby): array
{
    if ($lobby['phase'] !== 'drafting') {
        return $lobby;
    }

    $sequence = draft_sequence();
    $total = total_steps();
    $guard = 0;

    while ($lobby['phase'] === 'drafting' && seconds_until($lobby['turn_ends_at']) <= 0 && $guard < $total + 1) {
        $guard++;
        $stepIndex = (int) $lobby['current_step'];
        if (!isset($sequence[$stepIndex])) {
            break;
        }
        [$team, $action] = $sequence[$stepIndex];

        $used = array_column(get_selections($pdo, (int) $lobby['id']), 'hero_id');
        $available = array_values(array_diff(hero_id_pool(), $used));
        if (empty($available)) {
            $available = hero_id_pool();
        }
        $heroId = $available[array_rand($available)];

        $stmt = $pdo->prepare(
            'INSERT INTO draft_selections (lobby_id, step_index, team, action, hero_id, participant_client_id, created_at)
             VALUES (:lobby_id, :step_index, :team, :action, :hero_id, NULL, :created_at)'
        );
        $stmt->execute([
            'lobby_id'   => $lobby['id'],
            'step_index' => $stepIndex,
            'team'       => $team,
            'action'     => $action,
            'hero_id'    => $heroId,
            'created_at' => now_utc(),
        ]);

        $nextStep = $stepIndex + 1;
        if ($nextStep >= $total) {
            $update = $pdo->prepare(
                "UPDATE lobbies SET phase = 'complete', current_step = :step, turn_ends_at = NULL, updated_at = :now WHERE id = :id"
            );
            $update->execute(['step' => $total, 'now' => now_utc(), 'id' => $lobby['id']]);
        } else {
            $update = $pdo->prepare(
                'UPDATE lobbies SET current_step = :step, turn_ends_at = :turn_ends_at, updated_at = :now WHERE id = :id'
            );
            $update->execute([
                'step'         => $nextStep,
                'turn_ends_at' => utc_plus_seconds(STEP_SECONDS),
                'now'          => now_utc(),
                'id'           => $lobby['id'],
            ]);
        }

        $lobby = find_lobby_by_code($pdo, $lobby['code']) ?? $lobby;
    }

    return $lobby;
}

/**
 * تبدیل رکوردهای خام دیتابیس (لابی + شرکت‌کنندگان + انتخاب‌ها) به همان
 * شکل DraftState ای که فرانت‌اند (src/lib/types.ts) انتظار دارد.
 */
function serialize_state(PDO $pdo, array $lobby): array
{
    $participants = array_map(static function (array $p): array {
        return [
            'id'      => $p['client_id'],
            'name'    => $p['display_name'],
            'team'    => $p['team'],
            'role'    => $p['role'],
            'slot'    => $p['slot'] !== null ? (int) $p['slot'] : null,
            'isReady' => (bool) $p['is_ready'],
            'isHost'  => (bool) $p['is_host'],
        ];
    }, get_participants($pdo, (int) $lobby['id']));

    $selections = array_map(static function (array $s): array {
        return [
            'stepIndex'     => (int) $s['step_index'],
            'team'          => $s['team'],
            'action'        => $s['action'],
            'heroId'        => (int) $s['hero_id'],
            'participantId' => $s['participant_client_id'],
        ];
    }, get_selections($pdo, (int) $lobby['id']));

    $timeLeft = $lobby['phase'] === 'drafting' ? seconds_until($lobby['turn_ends_at']) : STEP_SECONDS;

    return [
        'code'         => $lobby['code'],
        'phase'        => $lobby['phase'],
        'currentStep'  => (int) $lobby['current_step'],
        'timeLeft'     => $timeLeft,
        'totalSteps'   => total_steps(),
        'stepSeconds'  => STEP_SECONDS,
        'teamSize'     => TEAM_SIZE,
        'bansPerTeam'  => BANS_PER_TEAM,
        'hostClientId' => $lobby['host_client_id'],
        'selections'   => $selections,
        'participants' => $participants,
        'updatedAt'    => $lobby['updated_at'],
    ];
}
