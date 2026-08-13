<?php
/**
 * create-lobby.php
 * ساخت یک لابی جدید. اولین کاربر (میزبان) خودکار به‌عنوان participant با
 * is_host=1 ثبت می‌شود؛ تیم/نقش او تا زمانی که choose-leader صدا زده نشود
 * خالی (بدون تیم، role=player) می‌ماند — دقیقاً مطابق رفتار فرانت‌اند
 * (needsLeaderChoice) که بعد از ساخت لابی از کاربر می‌خواهد لیدر تیم را
 * انتخاب کند.
 *
 * ورودی (POST JSON): { clientId: string, displayName: string }
 * خروجی: { ok: true, lobbyCode, clientId, state: DraftState }
 */

require __DIR__ . '/bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    fail('این endpoint فقط با POST قابل استفاده است.', 405);
}

$input = json_input();
require_fields($input, ['clientId', 'displayName']);

$clientId    = trim((string) $input['clientId']);
$displayName = mb_substr(trim((string) $input['displayName']), 0, 40);

if ($clientId === '' || $displayName === '') {
    fail('clientId و displayName نمی‌توانند خالی باشند.', 422);
}

$pdo = get_pdo();

try {
    $pdo->beginTransaction();

    $code = generate_lobby_code($pdo);
    $now = now_utc();

    $stmt = $pdo->prepare(
        "INSERT INTO lobbies (code, phase, current_step, turn_ends_at, host_client_id, created_at, updated_at)
         VALUES (:code, 'waiting', 0, NULL, :host_client_id, :created_at, :updated_at)"
    );
    $stmt->execute([
        'code'           => $code,
        'host_client_id' => $clientId,
        'created_at'     => $now,
        'updated_at'     => $now,
    ]);
    $lobbyId = (int) $pdo->lastInsertId();

    $stmt = $pdo->prepare(
        "INSERT INTO participants (lobby_id, client_id, display_name, team, role, slot, is_host, is_ready, joined_at, last_seen_at)
         VALUES (:lobby_id, :client_id, :display_name, NULL, 'player', NULL, 1, 1, :now, :now)"
    );
    $stmt->execute([
        'lobby_id'     => $lobbyId,
        'client_id'    => $clientId,
        'display_name' => $displayName,
        'now'          => $now,
    ]);

    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    fail('ساخت لابی با خطا مواجه شد.', 500);
}

$lobby = find_lobby_by_code_or_fail($pdo, $code);

respond([
    'ok'        => true,
    'lobbyCode' => $lobby['code'],
    'clientId'  => $clientId,
    'state'     => serialize_state($pdo, $lobby),
]);
