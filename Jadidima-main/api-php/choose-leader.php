<?php
/**
 * choose-leader.php
 * انتخاب لیدر/کاپیتان یکی از دو تیم توسط کاربر فعلی. فقط در فاز "waiting"
 * مجاز است. اگر آن تیم از قبل کاپیتان دیگری (با clientId متفاوت) داشته
 * باشد، خطا برمی‌گردد.
 *
 * ورودی (POST JSON): { clientId, lobbyCode, team: "hidden-king" | "arch-mother" }
 * خروجی: { ok: true, state: DraftState }
 */

require __DIR__ . '/bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    fail('این endpoint فقط با POST قابل استفاده است.', 405);
}

$input = json_input();
require_fields($input, ['clientId', 'lobbyCode', 'team']);

$clientId  = trim((string) $input['clientId']);
$lobbyCode = trim((string) $input['lobbyCode']);
$team      = trim((string) $input['team']);

if (!in_array($team, [TEAM_HK, TEAM_AM], true)) {
    fail('تیم نامعتبر است.', 422);
}

$pdo = get_pdo();
$lobby = find_lobby_by_code_or_fail($pdo, $lobbyCode);
$lobby = advance_if_expired($pdo, $lobby);

if ($lobby['phase'] !== 'waiting') {
    fail('بعد از شروع درفت نمی‌توان لیدر تیم را تغییر داد.', 409);
}

$participant = find_participant($pdo, (int) $lobby['id'], $clientId);
if (!$participant) {
    fail('شما هنوز عضو این لابی نیستید (ابتدا join-lobby را صدا بزنید).', 404);
}

$participants = get_participants($pdo, (int) $lobby['id']);
foreach ($participants as $p) {
    if ($p['team'] === $team && $p['role'] === 'captain' && $p['client_id'] !== $clientId) {
        fail('این تیم از قبل یک کاپیتان دارد.', 409);
    }
}

$stmt = $pdo->prepare(
    "UPDATE participants SET team = :team, role = 'captain', slot = 1, last_seen_at = :now WHERE id = :id"
);
$stmt->execute(['team' => $team, 'now' => now_utc(), 'id' => $participant['id']]);

respond([
    'ok'    => true,
    'state' => serialize_state($pdo, $lobby),
]);
