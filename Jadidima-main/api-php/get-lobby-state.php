<?php
/**
 * get-lobby-state.php
 * دریافت وضعیت فعلی یک لابی (برای polling دوره‌ای از سمت فرانت‌اند).
 * قبل از سریالایز کردن، اگر تایمر نوبت فعلی تمام شده باشد، خودکار جلو
 * می‌رود (advance_if_expired) — یعنی سرور همیشه منبع حقیقتِ زمان است، حتی
 * اگر هیچ کلاینتی درخواست pick-ban نفرستد.
 *
 * ورودی (GET query یا POST JSON): { lobbyCode, clientId? }
 * خروجی: { ok: true, state: DraftState }
 */

require __DIR__ . '/bootstrap.php';

$input = json_input();
require_fields($input, ['lobbyCode']);

$lobbyCode = trim((string) $input['lobbyCode']);
if ($lobbyCode === '') {
    fail('lobbyCode نمی‌تواند خالی باشد.', 422);
}

$pdo = get_pdo();
$lobby = find_lobby_by_code_or_fail($pdo, $lobbyCode);
$lobby = advance_if_expired($pdo, $lobby);

// اگر clientId ارسال شده، last_seen_at او را به‌روزرسانی کن (برای شناسایی
// شرکت‌کنندگان آنلاین/آفلاین در آینده).
if (!empty($input['clientId'])) {
    $clientId = trim((string) $input['clientId']);
    $stmt = $pdo->prepare(
        'UPDATE participants SET last_seen_at = :now WHERE lobby_id = :lobby_id AND client_id = :client_id'
    );
    $stmt->execute(['now' => now_utc(), 'lobby_id' => $lobby['id'], 'client_id' => $clientId]);
}

respond([
    'ok'    => true,
    'state' => serialize_state($pdo, $lobby),
]);
