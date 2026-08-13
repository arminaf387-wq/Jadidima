<?php
/**
 * pick-ban.php
 * ثبت یک پیک یا بن توسط کاپیتانِ تیمی که نوبتش است. نوع عمل (pick/ban) و
 * تیمِ نوبت از روی توالی سرور (draft_sequence + current_step) تعیین
 * می‌شود، نه از ورودی کاربر — یعنی کلاینت فقط heroId می‌فرستد.
 *
 * ورودی (POST JSON): { clientId, lobbyCode, heroId }
 * خروجی: { ok: true, state: DraftState }
 */

require __DIR__ . '/bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    fail('این endpoint فقط با POST قابل استفاده است.', 405);
}

$input = json_input();
require_fields($input, ['clientId', 'lobbyCode', 'heroId']);

$clientId  = trim((string) $input['clientId']);
$lobbyCode = trim((string) $input['lobbyCode']);
$heroId    = (int) $input['heroId'];

if ($heroId <= 0) {
    fail('heroId نامعتبر است.', 422);
}

$pdo = get_pdo();
$lobby = find_lobby_by_code_or_fail($pdo, $lobbyCode);
$lobby = advance_if_expired($pdo, $lobby);

if ($lobby['phase'] !== 'drafting') {
    fail('درفت در حال حاضر فعال نیست.', 409);
}

$sequence = draft_sequence();
$stepIndex = (int) $lobby['current_step'];
if (!isset($sequence[$stepIndex])) {
    fail('نوبت فعلی نامعتبر است.', 409);
}
[$activeTeam, $activeAction] = $sequence[$stepIndex];

$participant = find_participant($pdo, (int) $lobby['id'], $clientId);
if (!$participant) {
    fail('شما عضو این لابی نیستید.', 404);
}
if ($participant['role'] !== 'captain' || $participant['team'] !== $activeTeam) {
    fail('نوبت شما نیست.', 403);
}

$usedHeroIds = array_column(get_selections($pdo, (int) $lobby['id']), 'hero_id');
if (in_array($heroId, array_map('intval', $usedHeroIds), true)) {
    fail('این هیرو قبلاً انتخاب شده است.', 409);
}

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare(
        'INSERT INTO draft_selections (lobby_id, step_index, team, action, hero_id, participant_client_id, created_at)
         VALUES (:lobby_id, :step_index, :team, :action, :hero_id, :client_id, :created_at)'
    );
    $stmt->execute([
        'lobby_id'   => $lobby['id'],
        'step_index' => $stepIndex,
        'team'       => $activeTeam,
        'action'     => $activeAction,
        'hero_id'    => $heroId,
        'client_id'  => $clientId,
        'created_at' => now_utc(),
    ]);

    $nextStep = $stepIndex + 1;
    $total = total_steps();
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

    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    // احتمالاً از uniq_selections_lobby_step (رقابت هم‌زمان دو درخواست روی
    // یک نوبت) — یعنی یکی دیگر زودتر همین نوبت را ثبت کرده.
    fail('ثبت انتخاب با خطا مواجه شد (شاید نوبت هم‌زمان توسط کلاینت دیگری ثبت شده).', 409);
}

$lobby = find_lobby_by_code_or_fail($pdo, $lobbyCode);

respond([
    'ok'    => true,
    'state' => serialize_state($pdo, $lobby),
]);
