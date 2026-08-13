"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DRAFT_SEQUENCE, STEP_SECONDS, TEAM_SIZE, TOTAL_STEPS } from "@/lib/draft-config";
import { HEROES } from "@/lib/heroes";
import type { DraftPhase, DraftSelection, Participant, TeamId } from "@/lib/types";
import { draftApi, type DraftStateResponse } from "@/lib/api-client";

/**
 * مغز سیستم درفت.
 *
 * این هوک به‌صورت «هیبرید» کار می‌کند:
 * - در ابتدا سعی می‌کند با بک‌اند واقعی PHP (api-php/) هماهنگ شود: کاربر
 *   فعلی را با join-lobby.php ثبت می‌کند و سپس هر ۲ ثانیه با
 *   get-lobby-state.php وضعیت لابی را می‌گیرد (polling). در این حالت،
 *   تمام اکشن‌ها (انتخاب لیدر، شروع، پیک/بن، ریست) از طریق endpoint های
 *   واقعی انجام می‌شوند و timeLeft مستقیماً از سرور (UTC) می‌آید — یعنی
 *   منبع حقیقتِ زمان همیشه سرور است.
 * - اگر بک‌اند در دسترس نباشد (مثلاً در پیش‌نمایش این پلتفرم که فقط
 *   فرانت‌اند استاتیک اجرا می‌شود)، بدون نمایش خطا به کاربر، به‌صورت کامل
 *   محلی/دمو (hotseat) ادامه می‌دهد — دقیقاً همان رفتار قبلی.
 */

export interface UseDraftArgs {
  code: string;
  currentUserName: string;
}

const uid = () => Math.random().toString(36).slice(2, 9);

function seedParticipants(currentUserId: string, currentUserName: string): Participant[] {
  return [
    {
      id: currentUserId,
      name: currentUserName || "میزبان",
      team: null,
      role: "player",
      slot: null,
      isReady: true,
      isHost: true,
    },
  ];
}

export function useDraft({ code, currentUserName }: UseDraftArgs) {
  // شناسه‌ی پایدار مرورگر کاربر فعلی (همان clientId ای که به بک‌اند فرستاده می‌شود).
  const currentUserId = useMemo(() => draftApi.clientId(), []);

  const [phase, setPhase] = useState<DraftPhase>("waiting");
  const [currentStep, setCurrentStep] = useState(0);
  const [timeLeft, setTimeLeft] = useState(STEP_SECONDS);
  const [selections, setSelections] = useState<DraftSelection[]>([]);
  const [participants, setParticipants] = useState<Participant[]>(() =>
    seedParticipants(currentUserId, currentUserName),
  );
  const [isServerSynced, setIsServerSynced] = useState(false);
  const serverSyncedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const applyServerState = useCallback((state: DraftStateResponse) => {
    setPhase(state.phase);
    setCurrentStep(state.currentStep);
    setTimeLeft(state.timeLeft);
    setSelections(state.selections);
    setParticipants(state.participants);
  }, []);

  // تلاش برای اتصال به بک‌اند واقعی: عضو شدن در لابی (idempotent — اگر قبلاً
  // با create-lobby ساخته شده باشد هم مشکلی ندارد) و شروع polling.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const state = await draftApi.joinLobby(code, currentUserName || "میزبان");
        if (cancelled) return;
        applyServerState(state);
        serverSyncedRef.current = true;
        setIsServerSynced(true);
      } catch {
        // بک‌اند در دسترس نیست یا لابی روی سرور وجود ندارد → حالت دمو محلی.
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  useEffect(() => {
    if (!isServerSynced) return;
    pollRef.current = setInterval(async () => {
      try {
        const state = await draftApi.getLobbyState(code);
        applyServerState(state);
      } catch {
        // خطای موقت شبکه؛ در poll بعدی دوباره تلاش می‌شود.
      }
    }, 1000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [isServerSynced, code, applyServerState]);

  const usedHeroIds = useMemo(() => new Set(selections.map((s) => s.heroId)), [selections]);

  const activeStep = DRAFT_SEQUENCE[currentStep];
  const activeTeam: TeamId | null = phase === "drafting" ? (activeStep?.team ?? null) : null;

  const picksByTeam = useCallback(
    (team: TeamId) => selections.filter((s) => s.team === team && s.action === "pick"),
    [selections],
  );
  const bansByTeam = useCallback(
    (team: TeamId) => selections.filter((s) => s.team === team && s.action === "ban"),
    [selections],
  );

  const advanceLocal = useCallback((from: number) => {
    const next = from + 1;
    if (next >= TOTAL_STEPS) {
      setPhase("complete");
      setCurrentStep(TOTAL_STEPS);
      return;
    }
    setCurrentStep(next);
    setTimeLeft(STEP_SECONDS);
  }, []);

  const commitSelectionLocal = useCallback(
    (heroId: number) => {
      setSelections((prev) => {
        if (prev.some((s) => s.heroId === heroId)) return prev;
        const step = DRAFT_SEQUENCE[currentStep];
        if (!step) return prev;
        return [...prev, { stepIndex: step.index, team: step.team, action: step.action, heroId }];
      });
      advanceLocal(currentStep);
    },
    [currentStep, advanceLocal],
  );

  const selectHero = useCallback(
    async (heroId: number) => {
      if (usedHeroIds.has(heroId)) return;
      if (phase !== "drafting") return;

      if (serverSyncedRef.current) {
        try {
          const state = await draftApi.pickBan(code, heroId);
          applyServerState(state);
        } catch {
          // مثلاً «نوبت شما نیست» یا هیرو قبلاً گرفته شده — عمداً fallback
          // محلی انجام نمی‌شود تا وضعیت از سرور خارج از سینک نشود؛ poll بعدی
          // وضعیت درست را برمی‌گرداند.
        }
        return;
      }

      commitSelectionLocal(heroId);
    },
    [usedHeroIds, phase, code, applyServerState, commitSelectionLocal],
  );

  const autoPick = useCallback(() => {
    // در حالت متصل به سرور، auto-pick هنگام اتمام تایمر کاملاً سمت سرور
    // (advance_if_expired در bootstrap.php) انجام می‌شود؛ کلاینت فقط منتظر
    // poll بعدی می‌ماند تا نتیجه را ببیند.
    if (serverSyncedRef.current) return;
    const available = HEROES.filter((h) => !usedHeroIds.has(h.id));
    if (available.length === 0) return;
    const random = available[Math.floor(Math.random() * available.length)];
    commitSelectionLocal(random.id);
  }, [usedHeroIds, commitSelectionLocal]);

  // تیک محلی هر ثانیه برای نمایش نرم تایمر بین دو poll؛ در حالت دمو محلی هم
  // خودش مسئول auto-pick است.
  useEffect(() => {
    if (phase !== "drafting") return;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (!serverSyncedRef.current) {
            autoPick();
          }
          return serverSyncedRef.current ? 0 : STEP_SECONDS;
        }
        return t - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase, currentStep, autoPick]);

  const start = useCallback(async () => {
    if (serverSyncedRef.current) {
      try {
        const state = await draftApi.startDraft(code);
        applyServerState(state);
        return;
      } catch {
        // اگر شروع سمت سرور رد شد (مثلاً هنوز هر دو کاپیتان انتخاب نشده‌اند)
        // چیزی محلی تغییر نمی‌دهیم؛ خطا در UI (در صورت نیاز) قابل نمایش است.
        return;
      }
    }
    setPhase("drafting");
    setCurrentStep(0);
    setTimeLeft(STEP_SECONDS);
    setSelections([]);
  }, [code, applyServerState]);

  const reset = useCallback(async () => {
    if (serverSyncedRef.current) {
      try {
        const state = await draftApi.resetDraft(code);
        applyServerState(state);
        return;
      } catch {
        return;
      }
    }
    setPhase("waiting");
    setCurrentStep(0);
    setTimeLeft(STEP_SECONDS);
    setSelections([]);
  }, [code, applyServerState]);

  /** انتخاب تیم رهبری توسط کاربر فعلی (اولین قدم بعد از ساخت/ورود به لابی). */
  const chooseLeader = useCallback(
    async (team: TeamId) => {
      if (serverSyncedRef.current) {
        try {
          const state = await draftApi.chooseLeader(code, team);
          applyServerState(state);
          return;
        } catch {
          return;
        }
      }

      const opponent: TeamId = team === "hidden-king" ? "arch-mother" : "hidden-king";
      setParticipants((prev) => {
        const updated = prev.map((p) =>
          p.id === currentUserId ? { ...p, team, role: "captain" as const, slot: 1 } : p,
        );
        const hasOpponentCaptain = updated.some((p) => p.team === opponent && p.role === "captain");
        if (hasOpponentCaptain) return updated;
        return [
          ...updated,
          {
            id: uid(),
            name: opponent === "hidden-king" ? "HiddenLeader" : "ArchLeader",
            team: opponent,
            role: "captain",
            slot: 1,
            isReady: true,
          },
        ];
      });
    },
    [code, applyServerState, currentUserId],
  );

  /** تبدیل کاربر فعلی به تماشاچی (فقط قبل از شروع درفت). */
  const becomeSpectator = useCallback(async () => {
    if (phase !== "waiting") return;
    if (serverSyncedRef.current) {
      try {
        const state = await draftApi.becomeSpectator(code);
        applyServerState(state);
        return;
      } catch {
        return;
      }
    }
    setParticipants((prev) =>
      prev.map((p) => (p.id === currentUserId ? { ...p, role: "spectator" as const, team: null, slot: null } : p)),
    );
  }, [code, applyServerState, currentUserId, phase]);

  /**
   * خروج از حالت تماشاچی (برعکسِ becomeSpectator). طبق قانون درخواستی:
   * - اگر درفت هنوز شروع نشده (phase === "waiting")، کاربر تماشاچی می‌تواند
   *   به حالت «بازیکن بدون تیم» برگردد (و دوباره لیدر تیم انتخاب کند).
   * - اگر درفت شروع شده (phase === "drafting" یا "complete")، این عمل مجاز
   *   نیست — نه در UI (دکمه مخفی/غیرفعال می‌شود) و نه سمت سرور
   *   (leave-spectator.php هم همین بررسی را انجام می‌دهد).
   */
  const leaveSpectator = useCallback(async () => {
    if (phase !== "waiting") return;
    if (serverSyncedRef.current) {
      try {
        const state = await draftApi.leaveSpectator(code);
        applyServerState(state);
        return;
      } catch {
        return;
      }
    }
    setParticipants((prev) =>
      prev.map((p) => (p.id === currentUserId ? { ...p, role: "player" as const, team: null, slot: null } : p)),
    );
  }, [code, applyServerState, currentUserId, phase]);

  const me = participants.find((p) => p.id === currentUserId);
  const needsLeaderChoice = phase === "waiting" && (!me || me.team === null) && me?.role !== "spectator";

  const isComplete = phase === "complete";
  const kingPicks = picksByTeam("hidden-king");
  const motherPicks = picksByTeam("arch-mother");

  return {
    code,
    phase,
    currentStep,
    timeLeft,
    selections,
    participants,
    setParticipants,
    activeStep,
    activeTeam,
    me,
    usedHeroIds,
    picksByTeam,
    bansByTeam,
    kingPicks,
    motherPicks,
    isComplete,
    needsLeaderChoice,
    currentUserId,
    teamSize: TEAM_SIZE,
    isServerSynced,
    selectHero,
    start,
    reset,
    chooseLeader,
    becomeSpectator,
    leaveSpectator,
  };
}

export type DraftController = ReturnType<typeof useDraft>;
