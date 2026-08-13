<?php
/**
 * leave-spectator.php
 * برعکسِ become-spectator.php: خارج کردن کاربر فعلی از حالت تماشاچی و
 * بازگرداندن او به «بازیکن بدون تیم» (role=player, team=NULL) — دقیقاً
 * مطابق همان قانونی که become-spectator.php رعایت می‌کند:
 *   - فقط تا وقتی درفت شروع نشده (phase === "waiting") مجاز است.
 *   - بعد از شروع درفت (phase === "drafting" یا "complete")، خروج از حالت
 *     تماشاچی دیگر ممکن نیست (همان‌طور که در آن حالت نمی‌شود تماشاچی هم شد).
 *
 * ورودی (POST JSON): { clientId, lobbyCode }
 * خروجی: { ok: true, state: DraftState }
 */

require __DIR__ . '/bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    fail('این endpoint فقط با POST قابل استفاده است.', 405);
}

$input = json_input();
require_fields($input, ['clientId', 'lobbyCode']);

$clientId  = trim((string) $input['clientId']);
$lobbyCode = trim((string) $input['lobbyCode']);

$pdo = get_pdo();
$lobby = find_lobby_by_code_or_fail($pdo, $lobbyCode);
$lobby = advance_if_expired($pdo, $lobby);

if ($lobby['phase'] !== 'waiting') {
    fail('بعد از شروع درفت نمی‌توان از حالت تماشاچی خارج شد.', 409);
}

$participant = find_participant($pdo, (int) $lobby['id'], $clientId);
if (!$participant) {
    fail('شما عضو این لابی نیستید.', 404);
}

if ($participant['role'] !== 'spectator') {
    // از قبل تماشاچی نیست؛ همان وضعیت فعلی را برگردان (idempotent).
    respond([
        'ok'    => true,
        'state' => serialize_state($pdo, $lobby),
    ]);
}

$stmt = $pdo->prepare(
    "UPDATE participants SET role = 'player', team = NULL, slot = NULL, last_seen_at = :now WHERE id = :id"
);
$stmt->execute(['now' => now_utc(), 'id' => $participant['id']]);

respond([
    'ok'    => true,
    'state' => serialize_state($pdo, $lobby),
]);
