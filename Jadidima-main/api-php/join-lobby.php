<?php
/**
 * join-lobby.php
 * ورود یک کاربر (با کد لابی) به یک لابی موجود. اگر همین clientId قبلاً در
 * همین لابی عضو بوده (مثلاً کاربر صفحه را رفرش کرده)، فقط last_seen_at و
 * displayName او به‌روزرسانی می‌شود؛ در غیر این صورت به‌عنوان «بازیکن بدون
 * تیم» (role=player, team=NULL) اضافه می‌شود.
 *
 * ورودی (POST JSON): { clientId, lobbyCode, displayName }
 * خروجی: { ok: true, state: DraftState }
 */

require __DIR__ . '/bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    fail('این endpoint فقط با POST قابل استفاده است.', 405);
}

$input = json_input();
require_fields($input, ['clientId', 'lobbyCode', 'displayName']);

$clientId    = trim((string) $input['clientId']);
$lobbyCode   = trim((string) $input['lobbyCode']);
$displayName = mb_substr(trim((string) $input['displayName']), 0, 40);

if ($clientId === '' || $lobbyCode === '' || $displayName === '') {
    fail('clientId، lobbyCode و displayName نمی‌توانند خالی باشند.', 422);
}

$pdo = get_pdo();
$lobby = find_lobby_by_code_or_fail($pdo, $lobbyCode);
$lobby = advance_if_expired($pdo, $lobby);

$existing = find_participant($pdo, (int) $lobby['id'], $clientId);
$now = now_utc();

if ($existing) {
    $stmt = $pdo->prepare(
        'UPDATE participants SET display_name = :display_name, last_seen_at = :now WHERE id = :id'
    );
    $stmt->execute(['display_name' => $displayName, 'now' => $now, 'id' => $existing['id']]);
} else {
    $stmt = $pdo->prepare(
        "INSERT INTO participants (lobby_id, client_id, display_name, team, role, slot, is_host, is_ready, joined_at, last_seen_at)
         VALUES (:lobby_id, :client_id, :display_name, NULL, 'player', NULL, 0, 1, :now, :now)"
    );
    $stmt->execute([
        'lobby_id'     => $lobby['id'],
        'client_id'    => $clientId,
        'display_name' => $displayName,
        'now'          => $now,
    ]);
}

respond([
    'ok'    => true,
    'state' => serialize_state($pdo, $lobby),
]);
