<?php
/**
 * start-draft.php
 * شروع درفت. فقط میزبان لابی (host_client_id) می‌تواند این کار را انجام
 * دهد و فقط وقتی که هر دو تیم کاپیتان مشخص دارند.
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

if ($lobby['host_client_id'] !== $clientId) {
    fail('فقط میزبان لابی می‌تواند درفت را شروع کند.', 403);
}

if ($lobby['phase'] !== 'waiting') {
    fail('درفت از قبل شروع شده یا تمام شده است.', 409);
}

$participants = get_participants($pdo, (int) $lobby['id']);
$captainTeams = [];
foreach ($participants as $p) {
    if ($p['role'] === 'captain' && $p['team'] !== null) {
        $captainTeams[$p['team']] = true;
    }
}

if (!isset($captainTeams[TEAM_HK]) || !isset($captainTeams[TEAM_AM])) {
    fail('برای شروع درفت، هر دو تیم باید کاپیتان داشته باشند.', 409);
}

$stmt = $pdo->prepare(
    "UPDATE lobbies SET phase = 'drafting', current_step = 0, turn_ends_at = :turn_ends_at, updated_at = :now WHERE id = :id"
);
$stmt->execute([
    'turn_ends_at' => utc_plus_seconds(STEP_SECONDS),
    'now'          => now_utc(),
    'id'           => $lobby['id'],
]);

$lobby = find_lobby_by_code_or_fail($pdo, $lobbyCode);

respond([
    'ok'    => true,
    'state' => serialize_state($pdo, $lobby),
]);
