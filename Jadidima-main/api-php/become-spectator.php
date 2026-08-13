<?php
/**
 * become-spectator.php
 * تبدیل کاربر فعلی به تماشاچی (فقط قبل از شروع درفت مجاز است، دقیقاً
 * مطابق قانون سمت فرانت‌اند: canBecomeSpectator = phase === "waiting").
 * تیم/نقش کاپیتانی او (اگر داشت) پاک می‌شود.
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
    fail('بعد از شروع درفت نمی‌توان تماشاچی شد.', 409);
}

$participant = find_participant($pdo, (int) $lobby['id'], $clientId);
if (!$participant) {
    fail('شما عضو این لابی نیستید.', 404);
}

$stmt = $pdo->prepare(
    "UPDATE participants SET role = 'spectator', team = NULL, slot = NULL, last_seen_at = :now WHERE id = :id"
);
$stmt->execute(['now' => now_utc(), 'id' => $participant['id']]);

respond([
    'ok'    => true,
    'state' => serialize_state($pdo, $lobby),
]);
