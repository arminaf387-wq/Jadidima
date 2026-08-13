<?php
/**
 * reset-draft.php
 * ریست کردن روند پیک/بن یک لابی به حالت اولیه (فاز "waiting"، بدون
 * انتخاب‌ها، بدون نوبت فعال) تا بشود دوباره درفت کرد. تیم/کاپیتان‌های
 * انتخاب‌شده حفظ می‌شوند (فقط خودِ پیک/بن‌ها پاک می‌شوند) — اگر لازم شد
 * کاپیتان‌ها هم عوض شوند، همان choose-leader دوباره صدا زده می‌شود.
 * فقط میزبان لابی مجاز به ریست است.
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

if ($lobby['host_client_id'] !== $clientId) {
    fail('فقط میزبان لابی می‌تواند درفت را ریست کند.', 403);
}

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare('DELETE FROM draft_selections WHERE lobby_id = :lobby_id');
    $stmt->execute(['lobby_id' => $lobby['id']]);

    $update = $pdo->prepare(
        "UPDATE lobbies SET phase = 'waiting', current_step = 0, turn_ends_at = NULL, updated_at = :now WHERE id = :id"
    );
    $update->execute(['now' => now_utc(), 'id' => $lobby['id']]);

    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    fail('ریست درفت با خطا مواجه شد.', 500);
}

$lobby = find_lobby_by_code_or_fail($pdo, $lobbyCode);

respond([
    'ok'    => true,
    'state' => serialize_state($pdo, $lobby),
]);
